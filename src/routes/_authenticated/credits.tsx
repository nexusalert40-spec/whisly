import { createFileRoute, Link } from "@tanstack/react-router";
import { HelpButton } from "@/components/whisly/HelpButton";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { ArrowLeft, Coins, Copy, ExternalLink } from "lucide-react";
import { toast } from "sonner";
import { Logo } from "@/components/whisly/Logo";
import { BinanceMark, CryptoWalletMark, PayoneerMark, PaymentMarksRow, StripeMark } from "@/components/whisly/PaymentMarks";
import { StripeCheckoutButton } from "@/components/whisly/StripeCheckoutButton";
import { Button } from "@/components/ui/button";
import { GradientButton } from "@/components/whisly/fields";
import { useProfile } from "@/hooks/use-profile";
import { useAppControls } from "@/hooks/use-app-controls";
import { supabase } from "@/integrations/supabase/client";
import { useI18n } from "@/lib/i18n";
import { createCreditsCheckout } from "@/lib/stripe.functions";
import { CREDIT_PACKS, CRYPTO_WALLETS, PAYONEER_URL, isValidTxHash, type CryptoNetwork, type PackId } from "@/lib/plans";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/credits")({
  head: () => ({
    meta: [
      { title: "Buy credits — Whisly" },
      { name: "description", content: "Buy Whisly credits with Stripe, Payoneer, or cryptocurrency." },
      { property: "og:title", content: "Buy credits — Whisly" },
      { property: "og:description", content: "Buy Whisly credits with Stripe, Payoneer, or cryptocurrency." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: Credits,
});

type Method = "stripe" | "payoneer" | "crypto";

function Credits() {
  const { t } = useI18n();
  const { data: profile } = useProfile();
  const [pack, setPack] = useState<PackId>("pack_550");
  const [method, setMethod] = useState<Method>("stripe");
  const createCheckout = useServerFn(createCreditsCheckout);
  const { data: controls } = useAppControls();
  const creditsEnabled = controls?.credits_enabled ?? true;

  return (
    <main className="mx-auto min-h-screen max-w-md px-5 pb-12 pt-5">
      <header className="flex items-center gap-4">
        <Link to="/profile" aria-label={t("back")} className="text-primary"><ArrowLeft className="size-7" /></Link>
        <Logo />
        <HelpButton topic="Pay" className="ms-auto" />
      </header>
      <h1 className="mt-6 text-3xl font-bold">{t("buyCreditsTitle")}</h1>
      <p className="mt-1 flex items-center gap-2 text-muted-foreground">
        <Coins className="size-4 text-primary" /> {t("credits")}: <b className="text-foreground">{profile?.credits ?? 0}</b>
      </p>

      {!creditsEnabled && <p role="status" className="mt-5 rounded-3xl bg-card p-5 text-center text-sm font-medium shadow-soft">{t("creditsDisabled")}</p>}
      {creditsEnabled && <>
      <div className="mt-5 grid grid-cols-3 gap-2">
        {(Object.keys(CREDIT_PACKS) as PackId[]).map((id) => (
          <button key={id} onClick={() => setPack(id)} className={cn("rounded-3xl border-2 bg-card p-3 text-center shadow-soft", pack === id ? "border-primary" : "border-transparent")}>
            <p className="text-xl font-bold">{CREDIT_PACKS[id].credits}</p>
            <p className="text-sm text-muted-foreground">${CREDIT_PACKS[id].price}</p>
          </button>
        ))}
      </div>

      <div className="mt-5 grid grid-cols-3 gap-1 rounded-3xl bg-secondary p-1.5" aria-label={t("payMethods")}>
        <Button variant="ghost" onClick={() => setMethod("stripe")} className={cn("h-14 [&_svg]:size-auto [&_svg]:h-6 [&_svg]:max-w-full overflow-hidden [&_svg]:w-auto rounded-2xl px-2", method === "stripe" ? "bg-card shadow-soft" : "text-muted-foreground")}><StripeMark className="h-7" /></Button>
        <Button variant="ghost" onClick={() => setMethod("payoneer")} className={cn("h-14 [&_svg]:size-auto [&_svg]:h-6 [&_svg]:max-w-full overflow-hidden [&_svg]:w-auto rounded-2xl px-1", method === "payoneer" ? "bg-card shadow-soft" : "text-muted-foreground")}><PayoneerMark className="h-7" /></Button>
        <Button variant="ghost" aria-label={`Binance / ${t("payCrypto")}`} onClick={() => setMethod("crypto")} className={cn("h-14 [&_svg]:size-auto [&_svg]:h-6 [&_svg]:max-w-full overflow-hidden [&_svg]:w-auto flex items-center justify-center rounded-2xl px-2", method === "crypto" ? "bg-card text-primary shadow-soft" : "text-muted-foreground")}><BinanceMark className="h-7 w-auto" /></Button>
      </div>

      <section className="mt-5">
        {method === "stripe" && (
          <div className="rounded-3xl bg-card p-4 shadow-soft">
            <StripeCheckoutButton checkout={() => createCheckout({ data: { packId: pack } })} />
            <p className="mt-3 text-center text-xs leading-5 text-muted-foreground">{t("stripeSecureNote")}</p>
          </div>
        )}
        {method === "payoneer" && <PayoneerFlow pack={pack} />}
        {method === "crypto" && <CryptoFlow pack={pack} />}
      </section>
      </>}

      <PaymentMarksRow className="mt-10" label={t("payMethods")} />
    </main>
  );
}

function PayoneerFlow({ pack }: { pack: PackId }) {
  const { t } = useI18n();
  const qc = useQueryClient();
  const { data: profile } = useProfile();
  const [reference, setReference] = useState("");
  const { data: history } = useQuery({
    queryKey: ["payoneer-payments", profile?.id],
    enabled: !!profile,
    queryFn: async () => (await supabase.from("payoneer_payments").select("*").eq("user_id", profile!.id).order("created_at", { ascending: false })).data ?? [],
  });
  const submit = useMutation({
    mutationFn: async () => {
      const clean = reference.trim();
      if (clean.length < 4 || clean.length > 120) throw new Error(t("payoneerReferenceInvalid"));
      const { error } = await supabase.from("payoneer_payments").insert({ user_id: profile!.id, pack_id: pack, reference: clean });
      if (error) throw new Error(error.code === "23505" ? t("payoneerDuplicate") : t("payoneerSubmitFailed"));
    },
    onSuccess: () => {
      setReference("");
      toast.success(t("payoneerSubmitted"));
      void qc.invalidateQueries({ queryKey: ["payoneer-payments"] });
    },
    onError: (error) => toast.error(error.message),
  });

  return (
    <div className="space-y-3 rounded-3xl bg-card p-4 shadow-soft">
      <p className="text-sm leading-6 text-muted-foreground">{t("payoneerInstructions")}</p>
      <p className="rounded-2xl bg-secondary p-3 text-center font-semibold">{CREDIT_PACKS[pack].credits} {t("credits")} · ${CREDIT_PACKS[pack].price} USD</p>
      <a href={PAYONEER_URL} target="_blank" rel="noreferrer" className="flex h-12 items-center justify-center gap-2 rounded-full bg-secondary font-semibold text-primary">
        <PayoneerMark className="h-7" /> {t("openPayoneer")} <ExternalLink className="size-4" />
      </a>
      <label className="block text-sm font-medium" htmlFor="payoneer-reference">{t("payoneerReference")}</label>
      <input id="payoneer-reference" value={reference} onChange={(event) => setReference(event.target.value)} maxLength={120} className="h-12 w-full rounded-full border bg-muted/60 px-4 text-sm outline-none focus:border-primary" />
      <GradientButton onClick={() => submit.mutate()} loading={submit.isPending}>{t("submitForReview")}</GradientButton>
      <p className="text-xs leading-5 text-muted-foreground">{t("payoneerManualNote")}</p>
      {!!history?.length && (
        <ul className="space-y-2 pt-2">
          {history.map((item) => (
            <li key={item.id} className="flex items-center justify-between gap-3 rounded-2xl bg-secondary px-4 py-2 text-sm">
              <span className="truncate">{item.reference}</span>
              <span className={cn("shrink-0 font-semibold capitalize", item.status === "approved" ? "text-primary" : item.status === "rejected" ? "text-destructive" : "text-muted-foreground")}>{item.status}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function CryptoFlow({ pack }: { pack: PackId }) {
  const { t } = useI18n();
  const qc = useQueryClient();
  const { data: profile } = useProfile();
  const [network, setNetwork] = useState<CryptoNetwork>("eth_arbitrum");
  const [hash, setHash] = useState("");
  const { data: history } = useQuery({
    queryKey: ["crypto-payments", profile?.id],
    enabled: !!profile,
    queryFn: async () => (await supabase.from("crypto_payments").select("*").eq("user_id", profile!.id).order("created_at", { ascending: false })).data ?? [],
  });
  const submit = useMutation({
    mutationFn: async () => {
      if (!isValidTxHash(network, hash)) throw new Error(t("cryptoHashInvalid"));
      const { error } = await supabase.from("crypto_payments").insert({ user_id: profile!.id, network, pack_id: pack, tx_hash: hash.trim() });
      if (error) throw new Error(error.code === "23505" ? t("crDup") : t("payoneerSubmitFailed"));
    },
    onSuccess: () => {
      setHash("");
      toast.success(t("crSubmitted"));
      void qc.invalidateQueries({ queryKey: ["crypto-payments"] });
    },
    onError: (error) => toast.error(error.message),
  });

  return (
    <div className="space-y-3">
      <p className="text-sm text-muted-foreground">{t("cryptoInstructions")} <b className="text-foreground">${CREDIT_PACKS[pack].price} USD</b></p>
      {(Object.keys(CRYPTO_WALLETS) as CryptoNetwork[]).map((item) => (
        <button key={item} onClick={() => setNetwork(item)} className={cn("w-full rounded-3xl border-2 bg-card p-4 text-start shadow-soft", network === item ? "border-primary" : "border-transparent")}>
          <CryptoWalletMark network={item} className="h-5" />
          <p className="mt-2 font-semibold">{CRYPTO_WALLETS[item].label}</p>
          <div className="mt-1 flex items-center gap-2">
            <code className="flex-1 break-all text-xs text-muted-foreground">{CRYPTO_WALLETS[item].address}</code>
            <span role="button" tabIndex={0} aria-label={t("crCopy")} onClick={(event) => { event.stopPropagation(); void navigator.clipboard.writeText(CRYPTO_WALLETS[item].address).then(() => toast.success(t("copied"))); }} className="rounded-full p-2 text-primary hover:bg-secondary"><Copy className="size-4" /></span>
          </div>
        </button>
      ))}
      <label className="block text-sm font-medium">{t("txHash")}</label>
      <input value={hash} onChange={(event) => setHash(event.target.value)} placeholder={network === "btc" ? "64-character hex" : "0x…"} className="h-12 w-full rounded-full border bg-muted/60 px-4 font-mono text-sm outline-none focus:border-primary" />
      <GradientButton onClick={() => submit.mutate()} loading={submit.isPending}>{t("submitTx")}</GradientButton>
      {!!history?.length && (
        <ul className="space-y-2 pt-2">
          {history.map((item) => (
            <li key={item.id} className="flex items-center justify-between rounded-2xl bg-secondary px-4 py-2 text-sm">
              <span className="truncate font-mono">{item.tx_hash.slice(0, 14)}…</span>
              <span className={cn("font-semibold capitalize", item.status === "approved" ? "text-primary" : item.status === "rejected" ? "text-destructive" : "text-muted-foreground")}>{item.status}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
