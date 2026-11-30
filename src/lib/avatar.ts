import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import a1 from "@/assets/avatars/a1.jpg";
import a2 from "@/assets/avatars/a2.jpg";
import a3 from "@/assets/avatars/a3.jpg";
import a4 from "@/assets/avatars/a4.jpg";
import a5 from "@/assets/avatars/a5.jpg";
import a6 from "@/assets/avatars/a6.jpg";
import a7 from "@/assets/avatars/a7.jpg";
import a8 from "@/assets/avatars/a8.jpg";

/** Ready-made avatars, stored on the profile as `preset:<id>` instead of an uploaded file. */
export const PRESET_AVATARS: Record<string, string> = { a1, a2, a3, a4, a5, a6, a7, a8 };
export const isPresetAvatar = (path: string | null | undefined) => !!path && path.startsWith("preset:");
export const presetAvatarUrl = (path: string) => PRESET_AVATARS[path.slice(7)] ?? null;

/** Signed URL for a private avatar path (`<user_id>/…`). */
export function useAvatarUrl(path: string | null | undefined) {
  const preset = isPresetAvatar(path);
  const { data } = useQuery({
    queryKey: ["avatar-url", path],
    enabled: !!path && !preset,
    staleTime: 50 * 60 * 1000,
    queryFn: async () => {
      const { data } = await supabase.storage.from("avatars").createSignedUrl(path!, 3600);
      return data?.signedUrl ?? null;
    },
  });
  if (preset) return presetAvatarUrl(path!);
  return data ?? null;
}

export async function uploadAvatar(userId: string, file: File) {
  if (!file.type.startsWith("image/")) throw new Error("Choose an image file");
  if (file.size > 5 * 1024 * 1024) throw new Error("Image must be under 5 MB");
  const ext = (file.name.split(".").pop() || "jpg").toLowerCase().replace(/[^a-z0-9]/g, "");
  const path = `${userId}/avatar-${Date.now()}.${ext}`;
  const { error } = await supabase.storage.from("avatars").upload(path, file, { contentType: file.type });
  if (error) throw error;
  return path;
}

/** Real presence: which user ids are currently signed in and viewing the app in this country. */
export function useOnlineUsers(country: string | null | undefined, userId: string | undefined) {
  const [online, setOnline] = useState<Set<string>>(new Set());
  useEffect(() => {
    if (!country || !userId) return;
    const ch = supabase.channel(`online:${country}`, { config: { presence: { key: userId } } });
    ch.on("presence", { event: "sync" }, () => setOnline(new Set(Object.keys(ch.presenceState()))))
      .subscribe((s) => {
        if (s === "SUBSCRIBED") void ch.track({ at: Date.now() });
      });
    return () => {
      void supabase.removeChannel(ch);
    };
  }, [country, userId]);
  return online;
}
