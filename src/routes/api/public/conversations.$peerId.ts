import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { namesFor } from "@/lib/api-schemas/people";
import { apiError, apiGet, apiHandlers, apiPost } from "@/lib/api-route";

const Message = z.object({
  id: z.uuid(),
  fromMe: z.boolean(),
  body: z.string(),
  createdAt: z.iso.datetime({ offset: true }),
});

type Row = { id: string; sender_id: string; body: string; created_at: string };
const toMessage = (row: Row, me: string) => ({
  id: row.id,
  fromMe: row.sender_id === me,
  body: row.body,
  createdAt: new Date(row.created_at).toISOString(),
});

export const Route = createFileRoute("/api/public/conversations/$peerId")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "listMessages",
        input: z.object({ peerId: z.uuid() }),
        output: z.object({ peerName: z.string(), blocked: z.boolean(), messages: z.array(Message) }),
        handler: async ({ input, supabase, userId }) => {
          const peer = input.peerId;
          const [messages, block, names] = await Promise.all([
            supabase
              .from("messages")
              .select("id, sender_id, body, created_at")
              .or(`and(sender_id.eq.${userId},recipient_id.eq.${peer}),and(sender_id.eq.${peer},recipient_id.eq.${userId})`)
              .order("created_at", { ascending: false })
              .order("id")
              .limit(200),
            supabase.from("user_blocks").select("blocked_id").eq("blocker_id", userId).eq("blocked_id", peer).maybeSingle(),
            namesFor(supabase, [peer]),
          ]);
          if (messages.error) throw messages.error;
          if (block.error) throw block.error;
          return {
            peerName: names.get(peer) ?? "Whisly member",
            blocked: !!block.data,
            messages: messages.data.reverse().map((m) => toMessage(m, userId)),
          };
        },
      }),
      apiPost({
        name: "sendMessage",
        input: z.object({ peerId: z.uuid(), body: z.string().trim().min(1).max(2000) }),
        output: Message,
        handler: async ({ input, supabase, userId }) => {
          if (input.peerId === userId) throw apiError(400, "You can't message yourself");
          const { data, error } = await supabase
            .from("messages")
            .insert({ sender_id: userId, recipient_id: input.peerId, body: input.body })
            .select("id, sender_id, body, created_at")
            .single();
          if (error) throw error;
          return toMessage(data, userId);
        },
      }),
    ),
  },
});
