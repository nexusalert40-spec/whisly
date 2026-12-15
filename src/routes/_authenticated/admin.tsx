import { createFileRoute, Link, redirect } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { ArrowLeft, Ban, Check, RotateCcw, X } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import type { Database } from "@/integrations/supabase/types";
import { CREDIT_PACKS, PLANS, type PackId, type PlanId } from "@/lib/plans";
import { setMemberBan } from "@/lib/admin.functions";
import { useAppControls } from "@/hooks/use-app-controls";
import { useI18n } from "@/lib/i18n";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";

export async function requireOwnerAccess() {
  const { data, error: authError } = await supabase.auth.getUser();
  if (authError || !data.user) throw redirect({ to: "/auth" });
  const { data: isOwner, error } = await supabase.rpc("has_role", { _user_id: data.user.id, _role: "admin" });
  if (error || isOwner !== true) throw redirect({ to: "/account" });
}

export const Route = createFileRoute("/_authenticated/admin")({
  beforeLoad: requireOwnerAccess,
  head: () => ({
    meta: [
      { title: "Owner controls — Whisly" },
      { name: "description", content: "Owner controls for crypto payments, gifts, withdrawals and member access." },
      { property: "og:title", content: "Owner controls — Whisly" },
      { property: "og:description", content: "Owner controls for crypto payments, gifts, withdrawals and member access." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: Admin,
});

type Withdrawal = Database["public"]["Tables"]["withdrawal_requests"]["Row"];

function Admin() {
  const { t } = useI18n();
  const qc = useQueryClient();
  const banMember = useServerFn(setMemberBan);
  const { data: controls } = useAppControls();
  const { data: crypto } = useQuery({
    queryKey: ["admin-crypto"],
    queryFn: async () => (await supabase.from("crypto_payments").select("*").eq("status", "pending").order("created_at")).data ?? [],
  });
  const { data: upgrades } = useQuery({
    queryKey: ["admin-crypto-upgrades"],
    queryFn: async () => (await supabase.from("crypto_upgrade_payments").select("*").eq("status", "pending").order("created_at")).data ?? [],
  });
  const { data: members } = useQuery({
    queryKey: ["admin-members"],
    queryFn: async () => (await supabase.from("profiles").select("id,name,username,email").order("created_at", { ascending: false }).limit(200)).data ?? [],
  });
  const { data: bans } = useQuery({
    queryKey: ["admin-bans"],
    queryFn: async () => (await supabase.from("member_bans").select("*")).data ?? [],
  });
  const { data: withdrawals } = useQuery({
    queryKey: ["admin-withdrawals"],
    queryFn: async () => (await supabase.from("withdrawal_requests").select("*").order("created_at", { ascending: false })).data ?? [],
  });

  const reviewCredits = useMutation({
    mutationFn: async ({ id, approve }: { id: string; approve: boolean }) => {
      const { error } = await supabase.rpc("review_crypto_payment", { _id: id, _approve: approve });
      if (error) throw error;
    },
    onSuccess: () => { void qc.invalidateQueries({ queryKey: ["admin-crypto"] }); },
    onError: (error) => toast.error(error.message),
  });
  const reviewUpgrade = useMutation({
    mutationFn: async ({ id, approve }: { id: string; approve: boolean }) => {
      const { error } = await supabase.rpc("review_crypto_upgrade_payment", { _id: id, _approve: approve });
      if (error) throw error;
    },
    onSuccess: () => { void qc.invalidateQueries({ queryKey: ["admin-crypto-upgrades"] }); },
    onError: (error) => toast.error(error.message),
  });
  const saveControls = useMutation({
    mutationFn: async (next: { upgrades_enabled: boolean; credits_enabled: boolean; gifts_enabled: boolean }) => {
      const { error } = await supabase.rpc("set_app_controls", { _upgrades: next.upgrades_enabled, _credits: next.credits_enabled, _gifts: next.gifts_enabled });
      if (error) throw error;
    },
    onSuccess: async () => { toast.success(t("controlsSaved")); await qc.invalidateQueries({ queryKey: ["app-controls"] }); },
    onError: (error) => toast.error(error.message),
  });
  const toggleBan = useMutation({
    mutationFn: async ({ userId, banned }: { userId: string; banned: boolean }) => {
      const reason = banned ? window.prompt(t("banReason"), "") : "";
      if (banned && reason === null) throw new Error(t("actionCancelled"));
      return banMember({ data: { userId, banned, reason: reason ?? "" } });
    },
    onSuccess: async () => {
      toast.success(t("memberAccessUpdated"));
      await Promise.all([qc.invalidateQueries({ queryKey: ["admin-bans"] }), qc.invalidateQueries({ queryKey: ["admin-members"] })]);
    },
    onError: (error) => toast.error(error.message),
  });

  const current = controls ?? { upgrades_enabled: true, credits_enabled: true, gifts_enabled: true };
  const bannedIds = new Set((bans ?? []).map((ban) => ban.user_id));

  return (
    <main className="mx-auto min-h-screen max-w-3xl px-4 py-5 pb-16">
      <header className="flex items-center gap-3">
        <Link to="/account" className="text-primary" aria-label={t("back")}><ArrowLeft className="size-7 rtl:rotate-180" /></Link>
        <h1 className="text-2xl font-bold">{t("ownerControls")}</h1>
      </header>

      <section className="mt-6 rounded-3xl bg-card p-5 shadow-soft" aria-labelledby="feature-controls-title">
        <h2 id="feature-controls-title" className="text-xl font-bold">{t("featureControls")}</h2>
        <p className="mt-1 text-sm text-muted-foreground">{t("featureControlsNote")}</p>
        <div className="mt-4 divide-y divide-border">
          <ControlRow label={t("allowUpgrades")} checked={current.upgrades_enabled} disabled={saveControls.isPending} onCheckedChange={(value) => saveControls.mutate({ ...current, upgrades_enabled: value })} />
          <ControlRow label={t("allowCreditSales")} checked={current.credits_enabled} disabled={saveControls.isPending} onCheckedChange={(value) => saveControls.mutate({ ...current, credits_enabled: value })} />
          <ControlRow label={t("allowGifts")} checked={current.gifts_enabled} disabled={saveControls.isPending} onCheckedChange={(value) => saveControls.mutate({ ...current, gifts_enabled: value })} />
        </div>
      </section>

      <section className="mt-8" aria-labelledby="withdrawal-review-title">
        <h2 id="withdrawal-review-title" className="text-xl font-bold">{t("withdrawalReview")}</h2>
        <p className="mt-1 text-sm leading-6 text-muted-foreground">{t("withdrawalReviewNote")}</p>
        <ul className="mt-3 space-y-3">
          {!withdrawals?.length && <li className="rounded-3xl bg-card p-5 text-muted-foreground shadow-soft">{t("noWithdrawals")}</li>}
          {withdrawals?.map((request) => <WithdrawalReview key={request.id} request={request} />)}
        </ul>
      </section>

      <section className="mt-8" aria-labelledby="member-access-title">
        <h2 id="member-access-title" className="text-xl font-bold">{t("memberAccess")}</h2>
        <ul className="mt-3 space-y-2">
          {members?.map((member) => {
            const banned = bannedIds.has(member.id);
            return <li key={member.id} className="flex items-center gap-3 rounded-3xl bg-card p-4 shadow-soft">
              <div className="min-w-0 flex-1"><p className="truncate font-semibold">{member.name || member.username || "Whisly user"}</p><p className="truncate text-xs text-muted-foreground">{member.email}</p></div>
              <Button size="sm" variant={banned ? "outline" : "destructive"} disabled={toggleBan.isPending} onClick={() => toggleBan.mutate({ userId: member.id, banned: !banned })}>{banned ? <RotateCcw className="size-4" /> : <Ban className="size-4" />}{banned ? t("unbanMember") : t("banMember")}</Button>
            </li>;
          })}
        </ul>
      </section>

      <h2 className="mt-10 text-xl font-bold">{t("adminCryptoUpgrades")}</h2>
      <p className="mt-1 text-sm text-muted-foreground">{t("adminVerifyOnChain")}</p>
      <ul className="mt-3 space-y-2">
        {upgrades?.length === 0 && <li className="text-muted-foreground">{t("nothingPending")}</li>}
        {upgrades?.map((payment) => {
          const plan = PLANS[payment.plan_id as PlanId];
          return (
            <li key={payment.id} className="rounded-3xl bg-card p-4 shadow-soft">
              <p className="font-semibold">{payment.network === "btc" ? "Trust Wallet · BTC" : "Binance · ETH · Arbitrum One"} — {plan?.label} (${plan?.price})</p>
              <a className="mt-2 block break-all font-mono text-xs text-primary underline" target="_blank" rel="noreferrer" href={payment.network === "btc" ? `https://mempool.space/tx/${payment.tx_hash}` : `https://arbiscan.io/tx/${payment.tx_hash}`}>{payment.tx_hash}</a>
              <ReviewButtons disabled={reviewUpgrade.isPending} onReview={(approve) => reviewUpgrade.mutate({ id: payment.id, approve })} />
            </li>
          );
        })}
      </ul>

      <h2 className="mt-8 text-xl font-bold">{t("adminCryptoCredits")}</h2>
      <p className="mt-1 text-sm text-muted-foreground">{t("adminVerifyOnChain")}</p>
      <ul className="mt-3 space-y-2">
        {crypto?.length === 0 && <li className="text-muted-foreground">{t("nothingPending")}</li>}
        {crypto?.map((payment) => (
          <li key={payment.id} className="rounded-3xl bg-card p-4 shadow-soft">
            <p className="font-semibold">{payment.network === "btc" ? "Trust Wallet · BTC" : "Binance · ETH · Arbitrum One"} — {CREDIT_PACKS[payment.pack_id as PackId]?.credits} credits (${CREDIT_PACKS[payment.pack_id as PackId]?.price})</p>
            <a className="mt-2 block break-all font-mono text-xs text-primary underline" target="_blank" rel="noreferrer" href={payment.network === "btc" ? `https://mempool.space/tx/${payment.tx_hash}` : `https://arbiscan.io/tx/${payment.tx_hash}`}>{payment.tx_hash}</a>
            <p className="mt-2 text-sm text-muted-foreground">{t("paymentSoonBody")}</p>
            <ReviewButtons disabled={reviewCredits.isPending} approveDisabled onReview={(approve) => reviewCredits.mutate({ id: payment.id, approve })} />
          </li>
        ))}
      </ul>
    </main>
  );
}

function ControlRow({ label, checked, disabled, onCheckedChange }: { label: string; checked: boolean; disabled: boolean; onCheckedChange: (checked: boolean) => void }) {
  return <label className="flex min-h-14 items-center justify-between gap-4"><span className="font-medium">{label}</span><Switch checked={checked} disabled={disabled} onCheckedChange={onCheckedChange} /></label>;
}

function WithdrawalReview({ request }: { request: Withdrawal }) {
  const { t } = useI18n();
  const qc = useQueryClient();
  const [fee, setFee] = useState("");
  const review = useMutation({
    mutationFn: async ({ approve }: { approve: boolean }) => {
      const amount = Number(fee);
      if (approve && (!Number.isFinite(amount) || amount < 0 || amount > Number(request.amount_usd))) throw new Error(t("invalidActualFee"));
      const { error } = await supabase.rpc("review_withdrawal", { _id: request.id, _approve: approve, _fee: approve ? amount : 0 });
      if (error) throw error;
    },
    onSuccess: async () => { await qc.invalidateQueries({ queryKey: ["admin-withdrawals"] }); },
    onError: (error) => toast.error(error.message),
  });
  const paid = useMutation({
    mutationFn: async () => {
      const { error } = await supabase.rpc("mark_withdrawal_paid", { _id: request.id });
      if (error) throw error;
    },
    onSuccess: async () => { await qc.invalidateQueries({ queryKey: ["admin-withdrawals"] }); },
    onError: (error) => toast.error(error.message),
  });
  return <li className="rounded-3xl bg-card p-5 shadow-soft">
    <div className="flex justify-between gap-3"><p className="font-bold">${Number(request.amount_usd).toFixed(2)} · {request.credits} Whisly</p><span className="text-xs font-semibold">{request.status}</span></div>
    <p className="mt-2 break-all rounded-2xl bg-secondary p-3 text-sm">{request.payout_details}</p>
    {request.fee_usd !== null && <p className="mt-2 text-sm">{t("actualFee")}: ${Number(request.fee_usd).toFixed(2)}</p>}
    {request.status === "pending" && <div className="mt-4"><label className="text-sm font-semibold" htmlFor={`fee-${request.id}`}>{t("actualFee")}</label><input id={`fee-${request.id}`} type="number" min="0" step="0.01" value={fee} onChange={(event) => setFee(event.target.value)} className="mt-2 h-11 w-full rounded-full border bg-muted/60 px-4 outline-none focus:border-primary" /><ReviewButtons disabled={review.isPending} onReview={(approve) => review.mutate({ approve })} /></div>}
    {request.status === "payout_pending" && <Button className="mt-4" disabled={paid.isPending} onClick={() => paid.mutate()}><Check className="size-4" />{t("markPaid")}</Button>}
  </li>;
}

function ReviewButtons({ onReview, disabled, approveDisabled = false }: { onReview: (approve: boolean) => void; disabled: boolean; approveDisabled?: boolean }) {
  return (
    <div className="mt-3 flex gap-2">
      <button disabled={disabled || approveDisabled} onClick={() => onReview(true)} className="flex items-center gap-1 rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground disabled:opacity-50"><Check className="size-4" /> Approve</button>
      <button disabled={disabled} onClick={() => onReview(false)} className="flex items-center gap-1 rounded-full bg-secondary px-4 py-2 text-sm font-semibold disabled:opacity-50"><X className="size-4" /> Reject</button>
    </div>
  );
}
