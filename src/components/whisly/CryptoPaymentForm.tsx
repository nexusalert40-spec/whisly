import { useId, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Check, Copy } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { GradientButton } from "@/components/whisly/fields";
import { CryptoWalletMark } from "@/components/whisly/PaymentMarks";
import { useProfile } from "@/hooks/use-profile";
import { supabase } from "@/integrations/supabase/client";
import { useI18n } from "@/lib/i18n";
import { CREDIT_PACKS, CRYPTO_WALLETS, PLANS, isValidTxHash, type CryptoNetwork, type PackId, type PlanId } from "@/lib/plans";
import { cn } from "@/lib/utils";

type Props = { kind: "credits"; packId: PackId } | { kind: "upgrade"; planId: PlanId };

/** Shared manual crypto checkout for credits and membership time. Approval is never automatic. */
export function CryptoPaymentForm(props: Props) {
  const { t } = useI18n();
  const qc = useQueryClient();
  const { data: profile } = useProfile();
  const [network, setNetwork] = useState<CryptoNetwork>("eth_arbitrum");
  const [hash, setHash] = useState("");
  const hashId = useId();
  const itemLabel = props.kind === "credits"
    ? `${CREDIT_PACKS[props.packId].credits} ${t("credits")} · $${CREDIT_PACKS[props.packId].price} USD`
    : `${PLANS[props.planId].label} · $${PLANS[props.planId].price} USD`;
  const queryKey = props.kind === "credits" ? "crypto-payments" : "crypto-upgrade-payments";

  const { data: history } = useQuery({
    queryKey: [queryKey, profile?.id],
    enabled: !!profile,
    queryFn: async () => {
      if (!profile) return [];
      const query = props.kind === "credits"
        ? supabase.from("crypto_payments").select("id,network,tx_hash,status,created_at").eq("user_id", profile.id).order("created_at", { ascending: false })
        : supabase.from("crypto_upgrade_payments").select("id,network,tx_hash,status,created_at").eq("user_id", profile.id).order("created_at", { ascending: false });
      const { data, error } = await query;
      if (error) throw error;
      return data ?? [];
    },
  });

  const submit = useMutation({
    mutationFn: async () => {
      if (!profile) throw new Error(t("signInRequired"));
      const clean = hash.trim();
      if (!isValidTxHash(network, clean)) throw new Error(t("cryptoHashInvalid"));
      const { error } = props.kind === "credits"
        ? await supabase.from("crypto_payments").insert({ user_id: profile.id, network, pack_id: props.packId, tx_hash: clean })
        : await supabase.from("crypto_upgrade_payments").insert({ user_id: profile.id, network, plan_id: props.planId, tx_hash: clean });
      if (error) throw new Error(error.code === "23505" ? t("crDup") : t("paymentSubmitFailed"));
    },
    onSuccess: () => {
      setHash("");
      toast.success(props.kind === "credits" ? t("crSubmitted") : t("upgradeSubmitted"));
      void qc.invalidateQueries({ queryKey: [queryKey] });
    },
    onError: (error) => toast.error(error.message),
  });

  async function copyAddress(address: string) {
    try {
      await navigator.clipboard.writeText(address);
      toast.success(t("copied"));
    } catch {
      toast.error(t("copyFailed"));
    }
  }

  return (
    <div className="space-y-4">
      <p className="text-sm leading-6 text-muted-foreground">{t("cryptoInstructions")}</p>
      <p className="rounded-2xl bg-secondary px-4 py-3 text-center text-sm font-semibold">{itemLabel}</p>
      <div className="space-y-3" aria-label={t("payMethods")}>
        {(Object.keys(CRYPTO_WALLETS) as CryptoNetwork[]).map((item) => {
          const wallet = CRYPTO_WALLETS[item];
          const selected = network === item;
          return (
            <div key={item} className={cn("rounded-3xl border-2 bg-card p-4 shadow-soft transition", selected ? "border-primary" : "border-transparent")}>
              <Button
                type="button"
                variant="ghost"
                aria-label={wallet.label}
                aria-pressed={selected}
                onClick={() => { setNetwork(item); setHash(""); }}
                className="h-auto w-full justify-between gap-3 whitespace-normal p-0 text-start hover:bg-transparent [&_svg[role=img]]:h-7 [&_svg[role=img]]:w-auto"
              >
                <span>
                  <CryptoWalletMark network={item} className="h-7" />
                  <span className="mt-2 block font-semibold">{wallet.label}</span>
                </span>
                <span className={cn("flex size-6 shrink-0 items-center justify-center rounded-full", selected ? "bg-primary text-primary-foreground" : "bg-secondary")}>{selected && <Check className="size-4" />}</span>
              </Button>
              <div className="mt-3 flex items-start gap-2 rounded-2xl bg-secondary p-3">
                <code dir="ltr" className="min-w-0 flex-1 break-all font-mono text-xs leading-5 text-muted-foreground">{wallet.address}</code>
                <Button type="button" variant="ghost" size="icon" aria-label={`${t("crCopy")}: ${wallet.label}`} onClick={() => void copyAddress(wallet.address)} className="size-9 shrink-0 rounded-full text-primary">
                  <Copy className="size-4" />
                </Button>
              </div>
            </div>
          );
        })}
      </div>
      <div>
        <label className="block text-sm font-medium" htmlFor={hashId}>{t("txHash")}</label>
        <input
          id={hashId}
          value={hash}
          onChange={(event) => setHash(event.target.value)}
          placeholder={network === "btc" ? "64-character transaction hash" : "0x…"}
          autoComplete="off"
          spellCheck={false}
          className="mt-2 h-12 w-full rounded-full border border-border bg-card px-4 font-mono text-sm outline-none focus:border-primary"
        />
      </div>
      <GradientButton onClick={() => submit.mutate()} loading={submit.isPending} disabled={!profile}>{t("submitTx")}</GradientButton>
      <p className="text-xs leading-5 text-muted-foreground">{t("cryptoManualNote")}</p>
      {!!history?.length && (
        <section aria-labelledby={`${hashId}-history`} className="pt-2">
          <h2 id={`${hashId}-history`} className="text-sm font-semibold">{t("paymentHistory")}</h2>
          <ul className="mt-2 space-y-2">
            {history.map((item) => (
              <li key={item.id} className="rounded-2xl bg-card px-4 py-3 shadow-soft">
                <div className="flex items-center justify-between gap-3">
                  <span className="text-xs font-medium text-muted-foreground">{item.network === "btc" ? "Trust Wallet · BTC" : "Binance · ETH"}</span>
                  <span className={cn("text-xs font-semibold", item.status === "approved" ? "text-primary" : item.status === "rejected" ? "text-destructive" : "text-muted-foreground")}>{t(item.status === "approved" ? "paymentStatus_approved" : item.status === "rejected" ? "paymentStatus_rejected" : "paymentStatus_pending")}</span>
                </div>
                <a className="mt-1 block truncate font-mono text-xs text-primary underline" target="_blank" rel="noreferrer" href={item.network === "btc" ? `https://mempool.space/tx/${item.tx_hash}` : `https://arbiscan.io/tx/${item.tx_hash}`}>{item.tx_hash}</a>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
