import { supabase } from "@/integrations/supabase/client";

/** Keys must match the story_key checks on featured_story_likes/comments and featured_story_stats(). */
export const FEATURED_STORY_KEYS = ["the-lie-i-still-carry", "betrayal", "greed", "army", "uber-driver", "sandy-inheritance", "night-alone", "hiroo-onoda", "eighty-years-love", "brian-miller"] as const;
export type FeaturedStoryKey = (typeof FEATURED_STORY_KEYS)[number];
export const COMMENT_MAX = 500;

/** Trimmed comment text, or null when it is empty or longer than the limit. */
export function cleanComment(text: string) {
  const body = text.trim();
  return body.length >= 1 && body.length <= COMMENT_MAX ? body : null;
}

export async function signedInUserId() {
  const { data } = await supabase.auth.getSession();
  return data.session?.user.id ?? null;
}

export async function loadFeaturedStats() {
  const { data, error } = await supabase.rpc("featured_story_stats");
  if (error) throw error;
  return data ?? [];
}

export async function loadFeaturedComments(key: FeaturedStoryKey) {
  const { data, error } = await supabase.rpc("featured_story_comment_list", { _key: key });
  if (error) throw error;
  return data ?? [];
}

export async function setFeaturedLike(key: FeaturedStoryKey, userId: string, liked: boolean) {
  const table = supabase.from("featured_story_likes");
  const { error } = liked
    ? await table.upsert({ story_key: key, user_id: userId }, { onConflict: "story_key,user_id", ignoreDuplicates: true })
    : await table.delete().eq("story_key", key).eq("user_id", userId);
  if (error) throw error;
}

export async function addFeaturedComment(key: FeaturedStoryKey, userId: string, body: string) {
  const { error } = await supabase.from("featured_story_comments").insert({ story_key: key, user_id: userId, body });
  if (error) throw error;
}

export async function deleteFeaturedComment(id: string) {
  const { error } = await supabase.from("featured_story_comments").delete().eq("id", id);
  if (error) throw error;
}
