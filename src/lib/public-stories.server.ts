import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";

export type PublicStory = {
  id: string; title: string; category: string; description: string;
  duration_seconds: number; created_at: string; author_name: string;
};

function anonClient() {
  return createClient<Database>(process.env["SUPABASE_URL"] ?? process.env["VITE_SUPABASE_URL"]!,
    process.env["SUPABASE_PUBLISHABLE_KEY"] ?? process.env["VITE_SUPABASE_PUBLISHABLE_KEY"]!,
    { auth: { persistSession: false, autoRefreshToken: false } });
}

export async function fetchPublicStories(category: string | null, limit = 50, id: string | null = null) {
  const { data, error } = await anonClient().rpc("public_stories", {
    _limit: limit, ...(category ? { _category: category } : {}), ...(id ? { _id: id } : {}),
  });
  if (error) { console.error("public_stories failed", error.message); throw new Error("Stories are unavailable right now"); }
  return (data ?? []) as PublicStory[];
}

/** Short-lived signed URL, only for a story whose creator made it public. */
export async function previewUrlFor(storyId: string) {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data } = await supabaseAdmin.from("stories").select("audio_url, is_public").eq("id", storyId).maybeSingle();
  if (!data?.is_public) return null;
  const signed = await supabaseAdmin.storage.from("audio").createSignedUrl(data.audio_url, 600);
  return signed.data?.signedUrl ?? null;
}
