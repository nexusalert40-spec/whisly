import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { namesFor } from "@/lib/api-schemas/people";
import { apiDelete, apiGet, apiHandlers, apiPost } from "@/lib/api-route";

const Comment = z.object({
  id: z.uuid(),
  authorId: z.uuid(),
  authorName: z.string(),
  body: z.string(),
  mine: z.boolean(),
  createdAt: z.iso.datetime({ offset: true }),
});

export const Route = createFileRoute("/api/public/stories/$id/comments")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "listStoryComments",
        input: z.object({ id: z.uuid() }),
        output: z.object({ comments: z.array(Comment) }),
        handler: async ({ input, supabase, userId }) => {
          const { data, error } = await supabase
            .from("story_comments")
            .select("id, user_id, body, created_at")
            .eq("story_id", input.id)
            .order("created_at", { ascending: true })
            .order("id")
            .limit(200);
          if (error) throw error;
          const names = await namesFor(supabase, data.map((c) => c.user_id));
          return {
            comments: data.map((c) => ({
              id: c.id,
              authorId: c.user_id,
              authorName: names.get(c.user_id) ?? "Whisly member",
              body: c.body,
              mine: c.user_id === userId,
              createdAt: new Date(c.created_at).toISOString(),
            })),
          };
        },
      }),
      apiPost({
        name: "addStoryComment",
        input: z.object({ id: z.uuid(), body: z.string().trim().min(1).max(500) }),
        output: Comment,
        handler: async ({ input, supabase, userId }) => {
          const { data, error } = await supabase
            .from("story_comments")
            .insert({ story_id: input.id, user_id: userId, body: input.body })
            .select("id, user_id, body, created_at")
            .single();
          if (error) throw error;
          const names = await namesFor(supabase, [userId]);
          return { id: data.id, authorId: userId, authorName: names.get(userId) ?? "You", body: data.body, mine: true, createdAt: new Date(data.created_at).toISOString() };
        },
      }),
      apiDelete({
        name: "deleteStoryComment",
        input: z.object({ id: z.uuid(), commentId: z.uuid() }),
        output: z.object({ deleted: z.boolean() }),
        handler: async ({ input, supabase }) => {
          const { error } = await supabase.from("story_comments").delete().eq("id", input.commentId).eq("story_id", input.id);
          if (error) throw error;
          return { deleted: true };
        },
      }),
    ),
  },
});
