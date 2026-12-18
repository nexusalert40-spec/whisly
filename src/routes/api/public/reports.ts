import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiError, apiHandlers, apiPost } from "@/lib/api-route";

export const Route = createFileRoute("/api/public/reports")({
  server: {
    handlers: apiHandlers(
      apiPost({
        name: "submitReport",
        input: z.object({
          kind: z.enum(["user", "problem"]),
          targetUserId: z.uuid().optional(),
          details: z.string().trim().min(1).max(1000),
        }),
        output: z.object({ id: z.uuid() }),
        handler: async ({ input, supabase, userId }) => {
          if ((input.kind === "user") !== !!input.targetUserId) throw apiError(400, "Choose who the report is about");
          const { data, error } = await supabase
            .from("reports")
            .insert({ reporter_id: userId, kind: input.kind, target_user_id: input.targetUserId ?? null, details: input.details })
            .select("id")
            .single();
          if (error) throw error;
          return { id: data.id };
        },
      }),
    ),
  },
});
