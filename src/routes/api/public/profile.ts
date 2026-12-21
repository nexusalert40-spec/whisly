import type { SupabaseClient } from "@supabase/supabase-js";
import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiError, apiGet, apiHandlers, apiPatch, withoutUndefined } from "@/lib/api-route";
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
});

async function readProfile(supabase: SupabaseClient<Database>, userId: string) {
  const [profile, stories, followers, following] = await Promise.all([
    supabase.from("profiles").select("id, name, username, bio, country, preferred_language").eq("id", userId).maybeSingle(),
    supabase.from("stories").select("id", { count: "exact", head: true }).eq("user_id", userId),
    supabase.from("follows").select("followed_id", { count: "exact", head: true }).eq("followed_id", userId),
    supabase.from("follows").select("follower_id", { count: "exact", head: true }).eq("follower_id", userId),
  ]);
  if (profile.error) throw profile.error;
  if (!profile.data) throw apiError(404, "Profile not found");
  const p = profile.data;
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
        }),
        output: Profile,
        handler: async ({ input, supabase, userId }) => {
          if (input.country && !isCountryCode(input.country)) throw apiError(400, "Choose a country from the list");
          const changes = withoutUndefined(input);
          if (Object.keys(changes).length) {
            const { error } = await supabase.from("profiles").update(changes).eq("id", userId);
            if (error) throw error;
          }
          return readProfile(supabase, userId);
        },
      }),
    ),
  },
});
