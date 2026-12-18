import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiGet, apiHandlers } from "@/lib/api-route";

export const Route = createFileRoute("/api/public/unread")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "getUnread",
        output: z.object({ notifications: z.number(), messages: z.number() }),
        handler: async ({ supabase, userId }) => {
          const [n, m] = await Promise.all([
            supabase.from("notifications").select("id", { count: "exact", head: true }).eq("user_id", userId).eq("read", false).neq("kind", "message"),
            supabase.from("messages").select("id", { count: "exact", head: true }).eq("recipient_id", userId).is("read_at", null),
          ]);
          if (n.error) throw n.error;
          if (m.error) throw m.error;
          return { notifications: n.count ?? 0, messages: m.count ?? 0 };
        },
      }),
    ),
  },
});
