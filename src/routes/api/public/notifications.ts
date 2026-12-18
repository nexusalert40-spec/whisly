import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { namesFor } from "@/lib/api-schemas/people";
import { apiGet, apiHandlers, apiPost } from "@/lib/api-route";

const Notification = z.object({
  id: z.uuid(),
  kind: z.string(),
  actorId: z.uuid().nullable(),
  actorName: z.string().nullable(),
  amount: z.number().nullable(),
  read: z.boolean(),
  createdAt: z.iso.datetime({ offset: true }),
});

export const Route = createFileRoute("/api/public/notifications")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "listNotifications",
        output: z.object({ notifications: z.array(Notification) }),
        handler: async ({ supabase, userId }) => {
          const { data, error } = await supabase
            .from("notifications")
            .select("id, kind, actor_id, amount, read, created_at")
            .eq("user_id", userId)
            .order("created_at", { ascending: false })
            .order("id")
            .limit(100);
          if (error) throw error;
          const names = await namesFor(supabase, data.flatMap((n) => (n.actor_id ? [n.actor_id] : [])));
          return {
            notifications: data.map((n) => ({
              id: n.id,
              kind: n.kind,
              actorId: n.actor_id,
              actorName: n.actor_id ? (names.get(n.actor_id) ?? null) : null,
              amount: n.amount,
              read: n.read,
              createdAt: new Date(n.created_at).toISOString(),
            })),
          };
        },
      }),
      apiPost({
        name: "markNotificationsRead",
        input: z.object({ ids: z.array(z.uuid()).min(1).max(100) }),
        output: z.object({ ok: z.boolean() }),
        handler: async ({ input, supabase, userId }) => {
          const { error } = await supabase.from("notifications").update({ read: true }).eq("user_id", userId).eq("read", false).in("id", input.ids);
          if (error) throw error;
          return { ok: true };
        },
      }),
    ),
  },
});
