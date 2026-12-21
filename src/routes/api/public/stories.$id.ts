import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiDelete, apiError, apiGet, apiHandlers, apiPost } from "@/lib/api-route";

const Id = z.object({ id: z.uuid() });

export const Route = createFileRoute("/api/public/stories/$id")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "getStoryAudio",
        input: Id,
        output: z.object({ url: z.url() }),
        handler: async ({ input, supabase }) => {
          // Row-level security decides whether the caller may hear this story.
          const { data, error } = await supabase.from("stories").select("audio_url").eq("id", input.id).maybeSingle();
          if (error) throw error;
          if (!data) throw apiError(404, "Story not found");
          const signed = await supabase.storage.from("audio").createSignedUrl(data.audio_url, 3600);
          if (signed.error || !signed.data) throw apiError(404, "This recording is not available");
          return { url: signed.data.signedUrl };
        },
      }),
      apiPost({
        name: "recordStoryPlay",
        input: Id,
        output: z.object({ ok: z.boolean() }),
        handler: async ({ input, supabase }) => {
          const { error } = await supabase.rpc("record_play", { _story_id: input.id });
          if (error) throw error;
          return { ok: true };
        },
      }),
      apiDelete({
        name: "deleteStory",
        input: Id,
        output: z.object({ deleted: z.boolean() }),
        handler: async ({ input, supabase, userId }) => {
          const { data, error } = await supabase.from("stories").delete().eq("id", input.id).eq("user_id", userId).select("audio_url");
          if (error) throw error;
          const path = data[0]?.audio_url;
          if (!path) throw apiError(404, "Story not found");
          await supabase.storage.from("audio").remove([path]);
          return { deleted: true };
        },
      }),
    ),
  },
});
