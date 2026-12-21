import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiHandlers, apiPost } from "@/lib/api-route";

export const Route = createFileRoute("/api/public/stories/$id/report")({
  server: {
    handlers: apiHandlers(
      apiPost({
        name: "reportStory",
        input: z.object({ id: z.uuid(), reason: z.string().trim().min(1).max(500) }),
        output: z.object({ ok: z.boolean() }),
        handler: async ({ input, supabase, userId }) => {
          const { error } = await supabase.from("story_reports").insert({ story_id: input.id, reporter_id: userId, reason: input.reason });
          // Reporting the same story twice is not an error for the person reporting.
          if (error && error.code !== "23505") throw error;
          return { ok: true };
        },
      }),
    ),
  },
});
