import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { namesFor } from "@/lib/api-schemas/people";
import { apiError, apiGet, apiHandlers } from "@/lib/api-route";

export const Route = createFileRoute("/api/public/members/$id")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "getMember",
        input: z.object({ id: z.uuid() }),
        output: z.object({
          id: z.uuid(),
          name: z.string(),
          isMe: z.boolean(),
          following: z.boolean(),
          canFollow: z.boolean(),
          blocked: z.boolean(),
        }),
        handler: async ({ input, supabase, userId }) => {
          const [names, follow, block, allowed] = await Promise.all([
            namesFor(supabase, [input.id]),
            supabase.from("follows").select("followed_id").eq("follower_id", userId).eq("followed_id", input.id).maybeSingle(),
            supabase.from("user_blocks").select("blocked_id").eq("blocker_id", userId).eq("blocked_id", input.id).maybeSingle(),
            supabase.rpc("can_follow", { _target: input.id }),
          ]);
          const name = names.get(input.id);
          if (!name) throw apiError(404, "Member not found");
          if (follow.error) throw follow.error;
          if (block.error) throw block.error;
          return { id: input.id, name, isMe: input.id === userId, following: !!follow.data, canFollow: allowed.data === true, blocked: !!block.data };
        },
      }),
    ),
  },
});
