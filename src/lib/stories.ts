import { supabase } from "@/integrations/supabase/client";
import type { FeedStory } from "@/components/whisly/StoryCard";
import { displayNames } from "@/lib/social";

export const CATEGORIES = ["love", "life", "friendship", "negative", "freedom", "family", "other"] as const;
export type StoryCategory = (typeof CATEGORIES)[number];
export type Category = "all" | StoryCategory;

/** Load stories (by country or by author) with signed audio URLs and the viewer's likes/saves. */
export async function loadStories(opts: { country?: string; userId?: string; category: Category; viewerId: string; search?: string }) {
  let q = supabase
    .from("stories")
    .select("id, user_id, title, audio_url, category, duration_seconds, likes_count, plays_count, support_amount, created_at")
    .order("created_at", { ascending: false })
    .limit(50);
  if (opts.country) q = q.eq("country", opts.country);
  if (opts.userId) q = q.eq("user_id", opts.userId);
  if (opts.category !== "all") q = q.eq("category", opts.category);
  const search = opts.search?.trim();
  if (search) q = q.ilike("title", `%${search.replace(/[\\%_]/g, "\\$&")}%`);
  const { data, error } = await q;
  if (error) throw error;
  if (!data.length) return [] as FeedStory[];

  const ids = data.map((s) => s.id);
  const [signed, likes, saves, counts] = await Promise.all([
    supabase.storage.from("audio").createSignedUrls(data.map((s) => s.audio_url), 3600),
    supabase.from("likes").select("story_id").eq("user_id", opts.viewerId).in("story_id", ids),
    supabase.from("saves").select("story_id").eq("user_id", opts.viewerId).in("story_id", ids),
    supabase.rpc("story_comment_counts", { _ids: ids }),
  ]);
  const commentCount = new Map((counts.data ?? []).map((c) => [c.story_id, Number(c.comments)]));
  const urlByPath = new Map((signed.data ?? []).map((s) => [s.path, s.signedUrl]));
  const liked = new Set((likes.data ?? []).map((l) => l.story_id));
  const saved = new Set((saves.data ?? []).map((l) => l.story_id));
  return data.map((s) => ({
    ...s,
    support_amount: Number(s.support_amount),
    signedUrl: urlByPath.get(s.audio_url) ?? undefined,
    liked: liked.has(s.id),
    saved: saved.has(s.id),
    comments_count: commentCount.get(s.id) ?? 0,
  })) as FeedStory[];
}

export async function toggleLike(s: FeedStory, viewerId: string) {
  const r = s.liked
    ? await supabase.from("likes").delete().eq("user_id", viewerId).eq("story_id", s.id)
    : await supabase.from("likes").insert({ user_id: viewerId, story_id: s.id });
  if (r.error) throw r.error;
}

export async function toggleSave(s: FeedStory, viewerId: string) {
  const r = s.saved
    ? await supabase.from("saves").delete().eq("user_id", viewerId).eq("story_id", s.id)
    : await supabase.from("saves").insert({ user_id: viewerId, story_id: s.id });
  if (r.error) throw r.error;
}

export async function deleteStory(id: string) {
  const { data, error } = await supabase.from("stories").delete().eq("id", id).select("audio_url");
  if (error) throw error;
  const path = data?.[0]?.audio_url;
  if (path) await supabase.storage.from("audio").remove([path]);
}

/** Count a play (server checks the viewer may see the story). */
export async function recordPlay(id: string) {
  await supabase.rpc("record_play", { _story_id: id });
}

export async function reportStory(storyId: string, reporterId: string, reason: string) {
  const { error } = await supabase.from("story_reports").insert({ story_id: storyId, reporter_id: reporterId, reason });
  if (error && error.code !== "23505") throw error;
}

/** Most engaged stories first (a like weighs three plays); stories nobody engaged with are left out. */
export function trendingStories<T extends { likes_count: number; plays_count: number; comments_count: number; created_at: string }>(stories: T[], limit = 5) {
  const score = (s: T) => s.likes_count * 3 + s.comments_count * 2 + s.plays_count;
  return stories
    .filter((s) => score(s) > 0)
    .sort((a, b) => score(b) - score(a) || b.created_at.localeCompare(a.created_at))
    .slice(0, limit);
}

export async function loadComments(storyId: string, viewerId: string | undefined) {
  const { data, error } = await supabase
    .from("story_comments")
    .select("id, user_id, body, created_at")
    .eq("story_id", storyId)
    .order("created_at", { ascending: false })
    .order("id")
    .limit(100);
  if (error) throw error;
  const names = await displayNames(data.map((c) => c.user_id));
  return data.map((c) => ({ id: c.id, body: c.body, author: names.get(c.user_id) || "", removable: c.user_id === viewerId }));
}

export async function addComment(storyId: string, viewerId: string, body: string) {
  const { error } = await supabase.from("story_comments").insert({ story_id: storyId, user_id: viewerId, body });
  if (error) throw error;
}

export async function deleteComment(id: string) {
  const { error } = await supabase.from("story_comments").delete().eq("id", id);
  if (error) throw error;
}
