import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiGet, apiHandlers } from "@/lib/api-route";

const Member = z.object({
  id: z.uuid(),
  name: z.string(),
  username: z.string().nullable(),
  storyTitle: z.string().nullable(),
  following: z.boolean(),
});

export const Route = createFileRoute("/api/public/members")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "discoverMembers",
        // With a search the answer is matching members; without one, creators suggested for the caller's country.
        input: z.object({ search: z.string().trim().max(60).optional() }),
        output: z.object({ members: z.array(Member) }),
        handler: async ({ input, supabase, userId }) => {
          let found: { id: string; name: string; username: string | null; storyTitle: string | null }[];
          if (input.search && input.search.length >= 2) {
            const { data, error } = await supabase.rpc("search_members", { _q: input.search });
            if (error) throw error;
            found = (data ?? []).map((m) => ({ id: m.id, name: m.display_name || (m.username ? `@${m.username}` : "Whisly member"), username: m.username, storyTitle: null }));
          } else {
            const { data, error } = await supabase.rpc("suggested_creators", { _category: "all" });
            if (error) throw error;
            found = (data ?? []).map((m) => ({ id: m.creator_id, name: m.display_name || (m.username ? `@${m.username}` : "Whisly member"), username: m.username, storyTitle: m.story_title }));
          }
          if (!found.length) return { members: [] };
          const follows = await supabase.from("follows").select("followed_id").eq("follower_id", userId).in("followed_id", found.map((m) => m.id));
          if (follows.error) throw follows.error;
          const following = new Set(follows.data.map((f) => f.followed_id));
          return { members: found.map((m) => ({ ...m, following: following.has(m.id) })) };
        },
      }),
    ),
  },
});
