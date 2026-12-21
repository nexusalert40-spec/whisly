import type { SupabaseClient } from "@supabase/supabase-js";
import { z } from "zod/v4";

import type { Database } from "@/integrations/supabase/types";

import { namesFor } from "./people";

// The same lists as the stories_category_check and stories_language_values constraints.
export const STORY_CATEGORIES = ["love", "life", "friendship", "negative", "freedom", "family", "other"] as const;
export const STORY_LANGUAGES = ["en", "fr", "it", "ru", "ms", "ja", "ar", "es", "pt"] as const;

export const Story = z.object({
  id: z.uuid(),
  authorId: z.uuid(),
  authorName: z.string(),
  title: z.string(),
  description: z.string(),
  category: z.string(),
  language: z.string().nullable(),
  seconds: z.number(),
  likes: z.number(),
  plays: z.number(),
  comments: z.number(),
  liked: z.boolean(),
  saved: z.boolean(),
  mine: z.boolean(),
  shareUrl: z.url(),
  createdAt: z.iso.datetime({ offset: true }),
});

export const STORY_COLUMNS =
  "id, user_id, title, description, category, language, duration_seconds, likes_count, plays_count, is_public, created_at" as const;

export type StoryRow = Pick<
  Database["public"]["Tables"]["stories"]["Row"],
  "id" | "user_id" | "title" | "description" | "category" | "language" | "duration_seconds" | "likes_count" | "plays_count" | "is_public" | "created_at"
>;

export function siteUrl(request: Request) {
  return (process.env["LOVABLE_SITE_URL"] || new URL(request.url).origin).replace(/\/$/, "");
}

/** Story rows as the phone reads them: author names, comment counts and the caller's own likes and saves. */
export async function toStories(supabase: SupabaseClient<Database>, userId: string, rows: StoryRow[], site: string): Promise<z.input<typeof Story>[]> {
  if (!rows.length) return [];
  const ids = rows.map((r) => r.id);
  const [names, likes, saves, counts] = await Promise.all([
    namesFor(supabase, rows.map((r) => r.user_id)),
    supabase.from("likes").select("story_id").eq("user_id", userId).in("story_id", ids),
    supabase.from("saves").select("story_id").eq("user_id", userId).in("story_id", ids),
    supabase.rpc("story_comment_counts", { _ids: ids }),
  ]);
  if (likes.error) throw likes.error;
  if (saves.error) throw saves.error;
  const liked = new Set(likes.data.map((l) => l.story_id));
  const saved = new Set(saves.data.map((s) => s.story_id));
  const comments = new Map((counts.data ?? []).map((c) => [c.story_id, Number(c.comments)]));
  return rows.map((r) => ({
    id: r.id,
    authorId: r.user_id,
    authorName: names.get(r.user_id) ?? "Whisly member",
    title: r.title,
    description: r.description,
    category: r.category,
    language: r.language,
    seconds: r.duration_seconds,
    likes: r.likes_count,
    plays: r.plays_count,
    comments: comments.get(r.id) ?? 0,
    liked: liked.has(r.id),
    saved: saved.has(r.id),
    mine: r.user_id === userId,
    // Only stories their author opened to the web have a page of their own.
    shareUrl: r.is_public ? `${site}/story/${r.id}` : site,
    createdAt: new Date(r.created_at).toISOString(),
  }));
}
