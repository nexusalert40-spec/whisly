import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { siteUrl, Story, STORY_CATEGORIES, STORY_COLUMNS, STORY_LANGUAGES, toStories } from "@/lib/api-schemas/stories";
import { apiError, apiGet, apiHandlers, apiPost } from "@/lib/api-route";

const MAX_SECONDS = 180;
const EXTENSIONS: Record<string, string> = { "audio/mp4": "m4a", "audio/webm": "webm", "audio/ogg": "ogg" };

export const Route = createFileRoute("/api/public/stories")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "listStories",
        input: z.object({
          sort: z.enum(["new", "trending"]).optional(),
          category: z.enum(STORY_CATEGORIES).optional(),
          language: z.enum(STORY_LANGUAGES).optional(),
          search: z.string().trim().max(80).optional(),
          authorId: z.uuid().optional(),
          saved: z.boolean().optional(),
          before: z.iso.datetime({ offset: true }).optional(),
          limit: z.number().int().min(1).max(30).optional(),
        }),
        output: z.object({ stories: z.array(Story), nextBefore: z.iso.datetime({ offset: true }).nullable() }),
        handler: async ({ input, supabase, userId, request }) => {
          const limit = input.limit ?? 20;
          const trending = input.sort === "trending";
          let q = supabase.from("stories").select(STORY_COLUMNS);
          if (input.category) q = q.eq("category", input.category);
          if (input.language) q = q.eq("language", input.language);
          if (input.authorId) q = q.eq("user_id", input.authorId);
          if (input.search) q = q.ilike("title", `%${input.search.replace(/[\\%_]/g, "\\$&")}%`);
          if (input.before) q = q.lt("created_at", input.before);
          if (input.saved) {
            const saves = await supabase.from("saves").select("story_id").eq("user_id", userId).order("created_at", { ascending: false }).limit(100);
            if (saves.error) throw saves.error;
            if (!saves.data.length) return { stories: [], nextBefore: null };
            q = q.in("id", saves.data.map((s) => s.story_id));
          }
          if (!input.authorId) {
            // Stories from people the caller blocked stay out of every list.
            const blocks = await supabase.from("user_blocks").select("blocked_id").eq("blocker_id", userId);
            if (blocks.error) throw blocks.error;
            if (blocks.data.length) q = q.not("user_id", "in", `(${blocks.data.map((b) => b.blocked_id).join(",")})`);
          }
          if (trending) q = q.or("likes_count.gt.0,plays_count.gt.0").order("likes_count", { ascending: false }).order("plays_count", { ascending: false });
          const { data, error } = await q.order("created_at", { ascending: false }).order("id").limit(limit);
          if (error) throw error;
          const last = data[data.length - 1];
          return {
            stories: await toStories(supabase, userId, data, siteUrl(request)),
            nextBefore: !trending && last && data.length === limit ? new Date(last.created_at).toISOString() : null,
          };
        },
      }),
      apiPost({
        name: "publishStory",
        input: z.object({
          title: z.string().trim().min(1).max(120),
          description: z.string().trim().max(500).optional(),
          category: z.enum(STORY_CATEGORIES),
          language: z.enum(STORY_LANGUAGES).optional(),
          seconds: z.number().min(1),
          mime: z.string().max(60),
          // The recording itself, base64: three minutes of voice is about 2 MB.
          audioBase64: z.string().min(100).max(12_000_000),
        }),
        output: Story,
        handler: async ({ input, supabase, userId, request }) => {
          const type = input.mime.split(";")[0]?.trim().toLowerCase() ?? "";
          const ext = EXTENSIONS[type];
          if (!ext) throw apiError(400, "This recording format can't be published");
          let bytes: Uint8Array;
          try {
            bytes = Uint8Array.from(atob(input.audioBase64), (c) => c.charCodeAt(0));
          } catch {
            throw apiError(400, "The recording could not be read");
          }
          const path = `${userId}/${crypto.randomUUID()}.${ext}`;
          const uploaded = await supabase.storage.from("audio").upload(path, bytes, { contentType: type });
          if (uploaded.error) throw apiError(502, "The recording could not be uploaded");
          const { data, error } = await supabase
            .from("stories")
            .insert({
              user_id: userId,
              title: input.title,
              audio_url: path,
              category: input.category,
              language: input.language ?? null,
              description: input.description ?? "",
              duration_seconds: Math.min(Math.round(input.seconds), MAX_SECONDS),
            })
            .select(STORY_COLUMNS)
            .single();
          if (error) {
            await supabase.storage.from("audio").remove([path]);
            if (error.message.includes("Set your country")) throw apiError(409, "Choose your country in Settings before publishing");
            throw error;
          }
          const [story] = await toStories(supabase, userId, [data], siteUrl(request));
          if (!story) throw apiError(500, "Story not found");
          return story;
        },
      }),
    ),
  },
});
