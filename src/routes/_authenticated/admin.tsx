import { createFileRoute, Link } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, Check, X } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { CREDIT_PACKS, type PackId } from "@/lib/plans";

export const Route = createFileRoute("/_authenticated/admin")({
  head: () => ({
    meta: [
      { title: "Admin — Whisly" },
      { name: "description", content: "Verify manual credit payments." },
      { property: "og:title", content: "Admin — Whisly" },
      { property: "og:description", content: "Verify manual credit payments." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: Admin,
});

function Admin() {
  const qc = useQueryClient();
  const { data: crypto } = useQuery({
    queryKey: ["admin-crypto"],
    queryFn: async () => (await supabase.from("crypto_payments").select("*").eq("status", "pending").order("created_at")).data ?? [],
  });
  const { data: payoneer } = useQuery({
    queryKey: ["admin-payoneer"],
    queryFn: async () => (await supabase.from("payoneer_payments").select("*").eq("status", "pending").order("created_at")).data ?? [],
  });
  const review = useMutation({
    mutationFn: async ({ id, approve, provider }: { id: string; approve: boolean; provider: "crypto" | "payoneer" }) => {
      const { error } = await supabase.rpc(provider === "crypto" ? "review_crypto_payment" : "review_payoneer_payment", { _id: id, _approve: approve });
      if (error) throw error;
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["admin-crypto"] });
      void qc.invalidateQueries({ queryKey: ["admin-payoneer"] });
    },
    onError: (error) => toast.error(error.message),
  });

  return (
    <main className="mx-auto min-h-screen max-w-2xl px-4 py-5">
      <header className="flex items-center gap-3">
        <Link to="/profile" className="text-primary"><ArrowLeft className="size-7" /></Link>
        <h1 className="text-2xl font-bold">Manual payments to verify</h1>
      </header>

      <h2 className="mt-6 text-xl font-bold">Payoneer</h2>
      <p className="mt-1 text-sm text-muted-foreground">Confirm the reference and exact amount in the Payoneer account before approving.</p>
      <ul className="mt-3 space-y-2">
        {payoneer?.length === 0 && <li className="text-muted-foreground">Nothing pending.</li>}
        {payoneer?.map((payment) => (
          <li key={payment.id} className="rounded-3xl bg-card p-4 shadow-soft">
            <p className="font-semibold">{CREDIT_PACKS[payment.pack_id as PackId]?.credits} credits (${CREDIT_PACKS[payment.pack_id as PackId]?.price})</p>
            <p className="mt-1 break-all font-mono text-sm">{payment.reference}</p>
            <ReviewButtons disabled={review.isPending} onReview={(approve) => review.mutate({ id: payment.id, approve, provider: "payoneer" })} />
          </li>
        ))}
      </ul>

      <h2 className="mt-8 text-xl font-bold">Crypto</h2>
      <p className="mt-1 text-sm text-muted-foreground">Check each hash on Arbiscan or a BTC explorer before approving.</p>
      <ul className="mt-3 space-y-2">
        {crypto?.length === 0 && <li className="text-muted-foreground">Nothing pending (or you aren't an admin).</li>}
        {crypto?.map((payment) => (
          <li key={payment.id} className="rounded-3xl bg-card p-4 shadow-soft">
            <p className="font-semibold">{payment.network === "btc" ? "BTC" : "ETH · Arbitrum"} — {CREDIT_PACKS[payment.pack_id as PackId]?.credits} credits (${CREDIT_PACKS[payment.pack_id as PackId]?.price})</p>
            <a className="block break-all font-mono text-xs text-primary underline" target="_blank" rel="noreferrer" href={payment.network === "btc" ? `https://mempool.space/tx/${payment.tx_hash}` : `https://arbiscan.io/tx/${payment.tx_hash}`}>{payment.tx_hash}</a>
            <ReviewButtons disabled={review.isPending} onReview={(approve) => review.mutate({ id: payment.id, approve, provider: "crypto" })} />
          </li>
        ))}
      </ul>
    </main>
  );
}

function ReviewButtons({ onReview, disabled }: { onReview: (approve: boolean) => void; disabled: boolean }) {
  return (
    <div className="mt-3 flex gap-2">
      <button disabled={disabled} onClick={() => onReview(true)} className="flex items-center gap-1 rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground disabled:opacity-50"><Check className="size-4" /> Approve</button>
      <button disabled={disabled} onClick={() => onReview(false)} className="flex items-center gap-1 rounded-full bg-secondary px-4 py-2 text-sm font-semibold disabled:opacity-50"><X className="size-4" /> Reject</button>
    </div>
  );
}
