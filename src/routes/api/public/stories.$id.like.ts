import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiDelete, apiHandlers, apiPost } from "@/lib/api-route";

const Id = z.object({ id: z.uuid() });
const Out = z.object({ on: z.boolean() });

export const Route = createFileRoute("/api/public/stories/$id/like")({
  server: {
    handlers: apiHandlers(
      apiPost({
        name: "likeStory",
        input: Id,
        output: Out,
        handler: async ({ input, supabase, userId }) => {
          const { error } = await supabase.from("likes").insert({ user_id: userId, story_id: input.id });
          if (error && error.code !== "23505") throw error;
          return { on: true };
        },
      }),
      apiDelete({
        name: "unlikeStory",
        input: Id,
        output: Out,
        handler: async ({ input, supabase, userId }) => {
          const { error } = await supabase.from("likes").delete().eq("user_id", userId).eq("story_id", input.id);
          if (error) throw error;
          return { on: false };
        },
      }),
    ),
  },
});
