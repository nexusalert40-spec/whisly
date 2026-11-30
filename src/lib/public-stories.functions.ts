import { createServerFn } from "@tanstack/react-start";
import { notFound } from "@tanstack/react-router";
import { z } from "zod";
import { CATEGORIES } from "./stories";
import { fetchPublicStories, previewUrlFor } from "./public-stories.server";

export const getPublicStories = createServerFn({ method: "GET" })
  .inputValidator((d) => z.object({ category: z.enum(CATEGORIES).nullable() }).parse(d))
  .handler(async ({ data }) => fetchPublicStories(data.category, 60));

export const getPublicStory = createServerFn({ method: "GET" })
  .inputValidator((d) => z.object({ id: z.string().uuid() }).parse(d))
  .handler(async ({ data }) => {
    const [story] = await fetchPublicStories(null, 1, data.id);
    if (!story) throw notFound();
    return story;
  });

export const getStoryPreviewUrl = createServerFn({ method: "GET" })
  .inputValidator((d) => z.object({ id: z.string().uuid() }).parse(d))
  .handler(async ({ data }) => ({ url: await previewUrlFor(data.id) }));
