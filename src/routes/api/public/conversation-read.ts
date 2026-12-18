import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiHandlers, apiPost } from "@/lib/api-route";

export const Route = createFileRoute("/api/public/conversation-read")({
  server: {
    handlers: apiHandlers(
      apiPost({
        name: "markConversationRead",
        input: z.object({ peerId: z.uuid() }),
        output: z.object({ ok: z.boolean() }),
        handler: async ({ input, supabase, userId }) => {
          const messages = await supabase
            .from("messages")
            .update({ read_at: new Date().toISOString() })
            .eq("recipient_id", userId)
            .eq("sender_id", input.peerId)
            .is("read_at", null);
          if (messages.error) throw messages.error;
          const notifications = await supabase
            .from("notifications")
            .update({ read: true })
            .eq("user_id", userId)
            .eq("kind", "message")
            .eq("actor_id", input.peerId)
            .eq("read", false);
          if (notifications.error) throw notifications.error;
          return { ok: true };
        },
      }),
    ),
  },
});
