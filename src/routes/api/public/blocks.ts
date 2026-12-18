import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { namesFor } from "@/lib/api-schemas/people";
import { apiDelete, apiError, apiGet, apiHandlers, apiPost } from "@/lib/api-route";

const Target = z.object({ userId: z.uuid() });

export const Route = createFileRoute("/api/public/blocks")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "listBlockedUsers",
        output: z.object({ blocked: z.array(z.object({ userId: z.uuid(), name: z.string() })) }),
        handler: async ({ supabase, userId }) => {
          const { data, error } = await supabase
            .from("user_blocks")
            .select("blocked_id, created_at")
            .eq("blocker_id", userId)
            .order("created_at", { ascending: false })
            .order("blocked_id")
            .limit(500);
          if (error) throw error;
          const names = await namesFor(supabase, data.map((b) => b.blocked_id));
          return { blocked: data.map((b) => ({ userId: b.blocked_id, name: names.get(b.blocked_id) ?? "Whisly member" })) };
        },
      }),
      apiPost({
        name: "blockUser",
        input: Target,
        output: z.object({ blocked: z.boolean() }),
        handler: async ({ input, supabase, userId }) => {
          if (input.userId === userId) throw apiError(400, "You can't block yourself");
          const { error } = await supabase.from("user_blocks").upsert({ blocker_id: userId, blocked_id: input.userId }, { ignoreDuplicates: true });
          if (error) throw error;
          return { blocked: true };
        },
      }),
      apiDelete({
        name: "unblockUser",
        input: Target,
        output: z.object({ blocked: z.boolean() }),
        handler: async ({ input, supabase, userId }) => {
          const { error } = await supabase.from("user_blocks").delete().eq("blocker_id", userId).eq("blocked_id", input.userId);
          if (error) throw error;
          return { blocked: false };
        },
      }),
    ),
  },
});
