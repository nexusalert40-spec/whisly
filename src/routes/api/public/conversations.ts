import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { namesFor } from "@/lib/api-schemas/people";
import { apiGet, apiHandlers } from "@/lib/api-route";

const Conversation = z.object({
  peerId: z.uuid(),
  name: z.string(),
  lastBody: z.string(),
  lastAt: z.iso.datetime({ offset: true }),
  lastFromMe: z.boolean(),
  unread: z.number(),
});

export const Route = createFileRoute("/api/public/conversations")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "listConversations",
        output: z.object({ conversations: z.array(Conversation) }),
        handler: async ({ supabase, userId }) => {
          const [messages, blocks] = await Promise.all([
            supabase
              .from("messages")
              .select("id, sender_id, recipient_id, body, read_at, created_at")
              .or(`sender_id.eq.${userId},recipient_id.eq.${userId}`)
              .order("created_at", { ascending: false })
              .order("id")
              .limit(500),
            supabase.from("user_blocks").select("blocked_id").eq("blocker_id", userId),
          ]);
          if (messages.error) throw messages.error;
          if (blocks.error) throw blocks.error;
          const hidden = new Set(blocks.data.map((b) => b.blocked_id));
          const byPeer = new Map<string, z.input<typeof Conversation>>();
          for (const m of messages.data) {
            const peer = m.sender_id === userId ? m.recipient_id : m.sender_id;
            if (hidden.has(peer)) continue;
            const row = byPeer.get(peer) ?? {
              peerId: peer,
              name: "",
              lastBody: m.body,
              lastAt: new Date(m.created_at).toISOString(),
              lastFromMe: m.sender_id === userId,
              unread: 0,
            };
            if (m.recipient_id === userId && !m.read_at) row.unread++;
            byPeer.set(peer, row);
          }
          const rows = [...byPeer.values()];
          const names = await namesFor(supabase, rows.map((r) => r.peerId));
          return { conversations: rows.map((r) => ({ ...r, name: names.get(r.peerId) ?? "Whisly member" })) };
        },
      }),
    ),
  },
});
