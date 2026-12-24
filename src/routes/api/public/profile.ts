import type { SupabaseClient } from "@supabase/supabase-js";
import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiError, apiGet, apiHandlers, apiPatch, apiPost } from "@/lib/api-route";
import type { Database } from "@/integrations/supabase/types";
import { countryName, isCountryCode } from "@/lib/countries";

const Profile = z.object({
  id: z.uuid(),
  name: z.string(),
  username: z.string().nullable(),
  bio: z.string(),
  country: z.string().nullable(),
  countryName: z.string(),
  preferredLanguage: z.string().nullable(),
  stories: z.number(),
  followers: z.number(),
  following: z.number(),
  firstName: z.string(),
  lastName: z.string(),
  city: z.string().nullable(),
  gender: z.string().nullable(),
  birthDate: z.string().nullable(),
  showGender: z.boolean(),
  showBirthDate: z.boolean(),
  /** One of the ready-made pictures (a1 to a8), or null. */
  avatarPreset: z.string().nullable(),
  /** A short-lived link to the member's own uploaded photo, or null. */
  avatarUrl: z.string().nullable(),
});

const PHOTO_TYPES: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };

/** Points the profile at a new picture and removes the uploaded file it replaces, as the website does. */
async function setAvatar(supabase: SupabaseClient<Database>, userId: string, next: string | null) {
  const before = await supabase.from("profiles").select("avatar_url").eq("id", userId).maybeSingle();
  if (before.error) throw before.error;
  const { error } = await supabase.from("profiles").update({ avatar_url: next }).eq("id", userId);
  if (error) throw error;
  const old = before.data?.avatar_url;
  if (old && !old.startsWith("preset:") && old !== next) await supabase.storage.from("avatars").remove([old]);
}

async function readProfile(supabase: SupabaseClient<Database>, userId: string) {
  const [profile, stories, followers, following] = await Promise.all([
    supabase.from("profiles").select("id, name, username, bio, country, preferred_language, first_name, last_name, city, gender, birth_date, show_gender, show_birth_date, avatar_url").eq("id", userId).maybeSingle(),
    supabase.from("stories").select("id", { count: "exact", head: true }).eq("user_id", userId),
    supabase.from("follows").select("followed_id", { count: "exact", head: true }).eq("followed_id", userId),
    supabase.from("follows").select("follower_id", { count: "exact", head: true }).eq("follower_id", userId),
  ]);
  if (profile.error) throw profile.error;
  if (!profile.data) throw apiError(404, "Profile not found");
  const p = profile.data;
  const preset = p.avatar_url?.startsWith("preset:") ? p.avatar_url.slice(7) : null;
  let avatarUrl: string | null = null;
  if (p.avatar_url && !preset) {
    const signed = await supabase.storage.from("avatars").createSignedUrl(p.avatar_url, 3600);
    avatarUrl = signed.data?.signedUrl ?? null;
  }
  return {
    id: p.id,
    name: p.name,
    username: p.username,
    bio: p.bio,
    country: p.country,
    countryName: countryName(p.country),
    preferredLanguage: p.preferred_language,
    stories: stories.count ?? 0,
    followers: followers.count ?? 0,
    following: following.count ?? 0,
    firstName: p.first_name || p.name.split(" ")[0] || "",
    lastName: p.last_name || p.name.split(" ").slice(1).join(" "),
    city: p.city,
    gender: p.gender,
    birthDate: p.birth_date,
    showGender: p.show_gender,
    showBirthDate: p.show_birth_date,
    avatarPreset: preset,
    avatarUrl,
  };
}

export const Route = createFileRoute("/api/public/profile")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "getMyProfile",
        output: Profile,
        handler: async ({ supabase, userId }) => {
          const made = await supabase.rpc("ensure_profile");
          if (made.error) throw made.error;
          return readProfile(supabase, userId);
        },
      }),
      apiPatch({
        name: "updateMyProfile",
        input: z.object({
          name: z.string().trim().min(1).max(100).optional(),
          bio: z.string().trim().max(300).optional(),
          country: z.string().length(2).optional(),
          firstName: z.string().trim().min(1).max(50).optional(),
          lastName: z.string().trim().max(50).optional(),
          city: z.string().trim().max(80).nullable().optional(),
          gender: z.enum(["female", "male", "other", "prefer_not"]).nullable().optional(),
          birthDate: z.iso.date().nullable().optional(),
          showGender: z.boolean().optional(),
          showBirthDate: z.boolean().optional(),
          avatarPreset: z.string().regex(/^a[1-8]$/).nullable().optional(),
        }),
        output: Profile,
        handler: async ({ input, supabase, userId }) => {
          if (input.country && !isCountryCode(input.country)) throw apiError(400, "Choose a country from the list");
          const changes: Database["public"]["Tables"]["profiles"]["Update"] = {};
          if (input.name !== undefined) changes.name = input.name;
          if (input.bio !== undefined) changes.bio = input.bio;
          if (input.country !== undefined) changes.country = input.country;
          if (input.firstName !== undefined) changes.first_name = input.firstName;
          if (input.lastName !== undefined) changes.last_name = input.lastName;
          if (input.firstName !== undefined) changes.name = [input.firstName, input.lastName ?? ""].filter(Boolean).join(" ");
          if (input.city !== undefined) changes.city = input.city || null;
          if (input.gender !== undefined) changes.gender = input.gender;
          if (input.birthDate !== undefined) changes.birth_date = input.birthDate;
          if (input.showGender !== undefined) changes.show_gender = input.showGender;
          if (input.showBirthDate !== undefined) changes.show_birth_date = input.showBirthDate;
          if (Object.keys(changes).length) {
            const { error } = await supabase.from("profiles").update(changes).eq("id", userId);
            if (error) {
              if (error.message.includes("13 years")) throw apiError(400, "You must be at least 13 years old");
              throw error;
            }
          }
          if (input.avatarPreset !== undefined) await setAvatar(supabase, userId, input.avatarPreset ? `preset:${input.avatarPreset}` : null);
          return readProfile(supabase, userId);
        },
      }),
      apiPost({
        name: "uploadMyAvatar",
        input: z.object({
          mime: z.string().max(60),
          // The chosen photo, base64: the phone crops and compresses it first.
          imageBase64: z.string().min(100).max(7_000_000),
        }),
        output: Profile,
        handler: async ({ input, supabase, userId }) => {
          const type = input.mime.split(";")[0]?.trim().toLowerCase() ?? "";
          const ext = PHOTO_TYPES[type];
          if (!ext) throw apiError(400, "Choose a JPEG, PNG or WebP photo");
          let bytes: Uint8Array;
          try {
            bytes = Uint8Array.from(atob(input.imageBase64), (c) => c.charCodeAt(0));
          } catch {
            throw apiError(400, "The photo could not be read");
          }
          const path = `${userId}/avatar-${Date.now()}.${ext}`;
          const uploaded = await supabase.storage.from("avatars").upload(path, bytes, { contentType: type });
          if (uploaded.error) throw apiError(502, "The photo could not be uploaded");
          await setAvatar(supabase, userId, path);
          return readProfile(supabase, userId);
        },
      }),
    ),
  },
});
