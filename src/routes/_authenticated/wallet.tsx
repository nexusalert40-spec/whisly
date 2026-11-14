import { createFileRoute, Link } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { ArrowDownToLine, ArrowLeft, ArrowUpRight, Coins, Gift, Send, WalletCards } from "lucide-react";
import { toast } from "sonner";
import { Logo } from "@/components/whisly/Logo";
import { HelpButton } from "@/components/whisly/HelpButton";
import { GradientButton } from "@/components/whisly/fields";
import { Button } from "@/components/ui/button";
import { useProfile } from "@/hooks/use-profile";
import { useAppControls } from "@/hooks/use-app-controls";
import { supabase } from "@/integrations/supabase/client";
import { displayNames } from "@/lib/social";
import { useI18n } from "@/lib/i18n";
import { CREDIT_USD_VALUE, WITHDRAWAL_MINIMUM_CREDITS, withdrawalUsd } from "@/lib/plans";

const WITHDRAWAL_STATUS_KEYS = {
  pending: "withdrawalStatus_pending",
  approved: "withdrawalStatus_approved",
  payout_pending: "withdrawalStatus_payout_pending",
  paid: "withdrawalStatus_paid",
  rejected: "withdrawalStatus_rejected",
} as const;

export const Route = createFileRoute("/_authenticated/wallet")({
  head: () => ({
    meta: [
      { title: "My Whisly Wallet — Whisly" },
      { name: "description", content: "Send Whisly credits, review gift earnings and request a manual withdrawal." },
      { property: "og:title", content: "My Whisly Wallet — Whisly" },
      { property: "og:description", content: "Send Whisly credits, review gift earnings and request a manual withdrawal." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: WalletPage,
});

function WalletPage() {
  const { t } = useI18n();
  const qc = useQueryClient();
  const { data: profile } = useProfile();
  const { data: controls } = useAppControls();
  const [username, setUsername] = useState("");
  const [sendAmount, setSendAmount] = useState("1");
  const [withdrawAmount, setWithdrawAmount] = useState("100");
  const [payoutDetails, setPayoutDetails] = useState("");
  const credits = profile?.credits ?? 0;
  const withdrawable = profile?.withdrawable_credits ?? 0;

  const { data: transfers } = useQuery({
    queryKey: ["wallet-transfers", profile?.id],
    enabled: !!profile,
    queryFn: async () => {
      const me = profile!.id;
      const { data, error } = await supabase.from("credit_transfers").select("*").or(`sender_id.eq.${me},recipient_id.eq.${me}`).order("created_at", { ascending: false }).limit(50);
      if (error) throw error;
      const names = await displayNames(data.map((row) => row.sender_id === me ? row.recipient_id : row.sender_id));
      return data.map((row) => ({ ...row, peerName: names.get(row.sender_id === me ? row.recipient_id : row.sender_id) || "Whisly user" }));
    },
  });
  const { data: withdrawals } = useQuery({
    queryKey: ["wallet-withdrawals", profile?.id],
    enabled: !!profile,
    queryFn: async () => {
      const { data, error } = await supabase.from("withdrawal_requests").select("*").eq("user_id", profile!.id).order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  const refresh = async () => {
    await Promise.all([
      qc.invalidateQueries({ queryKey: ["profile"] }),
      qc.invalidateQueries({ queryKey: ["wallet-transfers"] }),
      qc.invalidateQueries({ queryKey: ["wallet-withdrawals"] }),
    ]);
  };
  const transfer = useMutation({
    mutationFn: async () => {
      const amount = Number(sendAmount);
      if (!Number.isInteger(amount) || amount < 1 || amount > credits) throw new Error(t("notEnoughCredits"));
      const { error } = await supabase.rpc("transfer_credits_by_username", { _username: username, _amount: amount });
      if (error) throw new Error(error.message);
      return amount;
    },
    onSuccess: async (amount) => {
      toast.success(t("transferSent").replace("{amount}", String(amount)));
      setUsername(""); setSendAmount("1");
      await refresh();
    },
    onError: (error) => toast.error(error.message),
  });
  const withdraw = useMutation({
    mutationFn: async () => {
      const amount = Number(withdrawAmount);
      if (withdrawalUsd(amount) === null || amount > withdrawable) throw new Error(t("withdrawalMinimum"));
      const { error } = await supabase.rpc("request_withdrawal", { _amount: amount, _payout_details: payoutDetails });
      if (error) throw new Error(error.message);
    },
    onSuccess: async () => {
      toast.success(t("withdrawalSubmitted"));
      setPayoutDetails("");
      await refresh();
    },
    onError: (error) => toast.error(error.message),
  });
  const quote = useMutation({
    mutationFn: async ({ id, accept }: { id: string; accept: boolean }) => {
      const { error } = await supabase.rpc("accept_withdrawal_quote", { _id: id, _accept: accept });
      if (error) throw new Error(error.message);
    },
    onSuccess: async (_value, variables) => {
      toast.success(t(variables.accept ? "withdrawalAccepted" : "withdrawalDeclined"));
      await refresh();
    },
    onError: (error) => toast.error(error.message),
  });

  return (
    <main className="mx-auto min-h-screen max-w-2xl px-4 pb-12 pt-5 sm:px-6">
      <header className="flex items-center gap-3">
        <Link to="/account" aria-label={t("back")} className="rounded-full p-2 text-primary hover:bg-secondary"><ArrowLeft className="size-6 rtl:rotate-180" /></Link>
        <Logo />
        <HelpButton topic="Pay" className="ms-auto" />
      </header>
      <h1 className="mt-6 text-3xl font-bold">{t("acWallet")}</h1>
      <p className="mt-1 text-muted-foreground">{t("walletRate")}</p>

      <section className="mt-5 grid grid-cols-2 gap-3" aria-label={t("walletBalances")}>
        <div className="rounded-3xl bg-card p-4 shadow-soft"><Coins className="size-5 text-primary" /><p className="mt-3 text-3xl font-bold">{credits}</p><p className="mt-1 text-sm text-muted-foreground">{t("totalCredits")}</p><p className="mt-1 text-xs">${(credits * CREDIT_USD_VALUE).toFixed(2)}</p></div>
        <div className="rounded-3xl bg-card p-4 shadow-soft"><Gift className="size-5 text-primary" /><p className="mt-3 text-3xl font-bold">{withdrawable}</p><p className="mt-1 text-sm text-muted-foreground">{t("giftBalance")}</p><p className="mt-1 text-xs">${withdrawable.toFixed(2)}</p></div>
      </section>
      <p className="mt-3 rounded-2xl bg-secondary p-3 text-xs leading-5 text-muted-foreground">{t("withdrawableExplanation")}</p>
      <Link to="/credits" className="mt-3 inline-flex text-sm font-semibold text-primary">{t("buyCreditsTitle")} <ArrowUpRight className="size-4" /></Link>

      <section className="mt-8 rounded-3xl bg-card p-5 shadow-soft" aria-labelledby="send-credits-title">
        <h2 id="send-credits-title" className="flex items-center gap-2 text-xl font-bold"><Send className="size-5 text-primary" />{t("sendCredits")}</h2>
        <p className="mt-1 text-sm text-muted-foreground">{t("sendCreditsNote")}</p>
        {controls && !controls.gifts_enabled ? <p className="mt-4 rounded-2xl bg-secondary p-4 text-sm">{t("giftsDisabled")}</p> : <>
          <label htmlFor="recipient-username" className="mt-4 block text-sm font-semibold">{t("recipientUsername")}</label>
          <input id="recipient-username" dir="ltr" value={username} onChange={(event) => setUsername(event.target.value)} placeholder="@username" className="mt-2 h-12 w-full rounded-full border bg-muted/60 px-4 outline-none focus:border-primary" />
          <label htmlFor="transfer-amount" className="mt-4 block text-sm font-semibold">{t("creditAmount")}</label>
          <input id="transfer-amount" type="number" min="1" max={credits} step="1" value={sendAmount} onChange={(event) => setSendAmount(event.target.value)} className="mt-2 h-12 w-full rounded-full border bg-muted/60 px-4 outline-none focus:border-primary" />
          <p className="mt-2 text-xs text-muted-foreground">1 Whisly = $1 USD</p>
          <GradientButton className="mt-4" loading={transfer.isPending} disabled={!username.trim()} onClick={() => transfer.mutate()}>{t("sendCredits")}</GradientButton>
        </>}
      </section>

      <section className="mt-8 rounded-3xl bg-card p-5 shadow-soft" aria-labelledby="withdraw-title">
        <h2 id="withdraw-title" className="flex items-center gap-2 text-xl font-bold"><ArrowDownToLine className="size-5 text-primary" />{t("requestWithdrawal")}</h2>
        <p className="mt-1 text-sm leading-6 text-muted-foreground">{t("withdrawalManualNote")}</p>
        <label htmlFor="withdraw-amount" className="mt-4 block text-sm font-semibold">{t("withdrawalGiftCredits")}</label>
        <input id="withdraw-amount" type="number" min={WITHDRAWAL_MINIMUM_CREDITS} max={withdrawable} step="1" value={withdrawAmount} onChange={(event) => setWithdrawAmount(event.target.value)} className="mt-2 h-12 w-full rounded-full border bg-muted/60 px-4 outline-none focus:border-primary" />
        <p className="mt-2 text-sm font-semibold">${withdrawalUsd(Number(withdrawAmount)) ?? 0} USD · {t("minimumWithdrawal")}: $100</p>
        <label htmlFor="payout-details" className="mt-4 block text-sm font-semibold">{t("payoutDetails")}</label>
        <textarea id="payout-details" value={payoutDetails} onChange={(event) => setPayoutDetails(event.target.value)} maxLength={500} placeholder={t("payoutDetailsPlaceholder")} className="mt-2 min-h-24 w-full rounded-3xl border bg-muted/60 p-4 outline-none focus:border-primary" />
        <p className="mt-2 text-xs leading-5 text-muted-foreground">{t("withdrawalFeeNote")}</p>
        <GradientButton className="mt-4" loading={withdraw.isPending} disabled={withdrawable < WITHDRAWAL_MINIMUM_CREDITS || payoutDetails.trim().length < 5} onClick={() => withdraw.mutate()}>{t("requestWithdrawal")}</GradientButton>
      </section>

      <section className="mt-8" aria-labelledby="withdrawals-title">
        <h2 id="withdrawals-title" className="text-xl font-bold">{t("acWithdrawals")}</h2>
        <ul className="mt-3 space-y-3">
          {!withdrawals?.length && <li className="rounded-3xl bg-card p-5 text-sm text-muted-foreground shadow-soft">{t("noWithdrawals")}</li>}
          {withdrawals?.map((request) => <li key={request.id} className="rounded-3xl bg-card p-5 shadow-soft">
            <div className="flex items-center justify-between gap-3"><span className="font-bold">${Number(request.amount_usd).toFixed(2)} USD</span><span className="rounded-full bg-secondary px-3 py-1 text-xs font-semibold">{t(WITHDRAWAL_STATUS_KEYS[request.status as keyof typeof WITHDRAWAL_STATUS_KEYS] ?? "withdrawalStatus_pending")}</span></div>
            <p className="mt-2 text-xs text-muted-foreground">{new Date(request.created_at).toLocaleString()}</p>
            {request.fee_usd !== null && <p className="mt-3 text-sm">{t("actualFee")}: ${Number(request.fee_usd).toFixed(2)} · {t("netPayout")}: ${(Number(request.amount_usd) - Number(request.fee_usd)).toFixed(2)}</p>}
            {request.status === "approved" && <div className="mt-4"><p className="text-sm leading-6 text-muted-foreground">{t("confirmFeeQuote")}</p><div className="mt-3 flex gap-2"><Button onClick={() => quote.mutate({ id: request.id, accept: true })} disabled={quote.isPending}>{t("acceptFee")}</Button><Button variant="outline" onClick={() => quote.mutate({ id: request.id, accept: false })} disabled={quote.isPending}>{t("declineFee")}</Button></div></div>}
          </li>)}
        </ul>
      </section>

      <section className="mt-8" aria-labelledby="wallet-history-title">
        <h2 id="wallet-history-title" className="flex items-center gap-2 text-xl font-bold"><WalletCards className="size-5 text-primary" />{t("walletHistory")}</h2>
        <ul className="mt-3 space-y-2">
          {!transfers?.length && <li className="rounded-3xl bg-card p-5 text-sm text-muted-foreground shadow-soft">{t("noTransfers")}</li>}
          {transfers?.map((row) => {
            const incoming = row.recipient_id === profile?.id;
            return <li key={row.id} className="flex items-center gap-3 rounded-2xl bg-card p-4 shadow-soft"><span className="flex size-9 items-center justify-center rounded-full bg-secondary text-primary">{incoming ? <ArrowDownToLine className="size-4" /> : <ArrowUpRight className="size-4" />}</span><div className="min-w-0 flex-1"><p className="truncate text-sm font-semibold">{incoming ? t("receivedFrom") : t("sentTo")} {row.peerName}</p><p className="text-xs text-muted-foreground">{new Date(row.created_at).toLocaleDateString()}</p></div><span className="font-bold">{incoming ? "+" : "−"}{row.amount}</span></li>;
          })}
        </ul>
      </section>
    </main>
  );
}
