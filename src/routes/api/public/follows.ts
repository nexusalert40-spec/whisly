import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { namesFor } from "@/lib/api-schemas/people";
import { apiDelete, apiError, apiGet, apiHandlers, apiPost } from "@/lib/api-route";

const Target = z.object({ memberId: z.uuid() });
const Out = z.object({ following: z.boolean() });

export const Route = createFileRoute("/api/public/follows")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "listFollows",
        input: z.object({ kind: z.enum(["followers", "following"]) }),
        output: z.object({ members: z.array(z.object({ id: z.uuid(), name: z.string() })) }),
        handler: async ({ input, supabase, userId }) => {
          const mine = input.kind === "followers" ? "followed_id" : "follower_id";
          const { data, error } = await supabase.from("follows").select("follower_id, followed_id").eq(mine, userId).order("created_at", { ascending: false }).limit(200);
          if (error) throw error;
          const ids = data.map((r) => (input.kind === "followers" ? r.follower_id : r.followed_id));
          const names = await namesFor(supabase, ids);
          return { members: ids.map((id) => ({ id, name: names.get(id) ?? "Whisly member" })) };
        },
      }),
      apiPost({
        name: "followMember",
        input: Target,
        output: Out,
        handler: async ({ input, supabase, userId }) => {
          const { error } = await supabase.from("follows").insert({ follower_id: userId, followed_id: input.memberId });
          if (error && error.code === "42501") throw apiError(403, "This member can't be followed");
          if (error && error.code !== "23505") throw error;
          return { following: true };
        },
      }),
      apiDelete({
        name: "unfollowMember",
        input: Target,
        output: Out,
        handler: async ({ input, supabase, userId }) => {
          const { error } = await supabase.from("follows").delete().eq("follower_id", userId).eq("followed_id", input.memberId);
          if (error) throw error;
          return { following: false };
        },
      }),
    ),
  },
});
