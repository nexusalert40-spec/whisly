import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { namesFor } from "@/lib/api-schemas/people";
import { apiError, apiGet, apiHandlers } from "@/lib/api-route";

export const Route = createFileRoute("/api/public/wallet")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "getWallet",
        output: z.object({
          credits: z.number(),
          giftCredits: z.number(),
          accountLevel: z.string(),
          memberUntil: z.iso.datetime({ offset: true }).nullable(),
          history: z.array(
            z.object({
              id: z.uuid(),
              received: z.boolean(),
              amount: z.number(),
              otherName: z.string(),
              createdAt: z.iso.datetime({ offset: true }),
            }),
          ),
        }),
        handler: async ({ supabase, userId }) => {
          const [profile, transfers] = await Promise.all([
            supabase.from("profiles").select("credits, withdrawable_credits, account_level, subscription_expiry_date").eq("id", userId).maybeSingle(),
            supabase
              .from("credit_transfers")
              .select("id, sender_id, recipient_id, amount, created_at")
              .or(`sender_id.eq.${userId},recipient_id.eq.${userId}`)
              .order("created_at", { ascending: false })
              .order("id")
              .limit(50),
          ]);
          if (profile.error) throw profile.error;
          if (!profile.data) throw apiError(404, "Profile not found");
          if (transfers.error) throw transfers.error;
          const names = await namesFor(supabase, transfers.data.map((t) => (t.sender_id === userId ? t.recipient_id : t.sender_id)));
          const until = profile.data.subscription_expiry_date;
          return {
            credits: profile.data.credits,
            giftCredits: profile.data.withdrawable_credits,
            accountLevel: profile.data.account_level,
            memberUntil: until ? new Date(until).toISOString() : null,
            history: transfers.data.map((t) => {
              const received = t.recipient_id === userId;
              return {
                id: t.id,
                received,
                amount: t.amount,
                otherName: names.get(received ? t.sender_id : t.recipient_id) ?? "Whisly member",
                createdAt: new Date(t.created_at).toISOString(),
              };
            }),
          };
        },
      }),
    ),
  },
});
