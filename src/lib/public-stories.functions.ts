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

import { publicMembers } from './public-stories.server';
export const getCommunity = createServerFn({ method: 'GET' })
  .inputValidator(d => z.string().regex(/^[a-z0-9_.]{0,30}$/).parse(d))
  .handler(async ({ data }) => {
    const rows = await publicMembers(undefined, data, 25);
    return { members: rows.slice(0, 24), next: rows.length > 24 ? rows[23]?.handle ?? null : null };
  });

export const getWebProfile = createServerFn({method:'GET'})
  .inputValidator(d=>z.string().regex(/^[a-z0-9_.]{3,30}$/).parse(d))
  .handler(async({data})=>{
    const [member] = await publicMembers(data);
    if(!member) throw notFound();
    const stories = member.storyIds.length ? (await fetchPublicStories(null,5000)).filter(s=>member.storyIds.includes(s.id)) : [];
    return {member,stories};
  });
