import { createFileRoute } from "@tanstack/react-router";
import { PUBLIC_INDEXABLE_PATHS, sitemapOrigin } from "@/lib/seo";
import { CATEGORIES } from "@/lib/stories";

export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const origin = sitemapOrigin(request.url);
        const { fetchPublicStories, webProfiles } = await import("@/lib/public-stories.server");
        const stories = await fetchPublicStories(null, 5000);
        const paths = [...PUBLIC_INDEXABLE_PATHS, "/stories", ...CATEGORIES.filter((c) => stories.some((s) => s.category === c)).map((c) => `/stories/${c}`)];
        let after = "";
        while (paths.length + stories.length < 50000) {
          const batch = await webProfiles(undefined, after, Math.min(500, 50000 - paths.length - stories.length));
          for (const row of batch) paths.push(`/members/${row.handle}`);
          if (batch.length < 500) break;
          after = batch[batch.length - 1]!.handle;
        }
        const urls = paths.map((p) => `<url><loc>${origin}${p}</loc></url>`).join("")
          + stories.map((s) => `<url><loc>${origin}/story/${s.id}</loc><lastmod>${String(s.created_at).slice(0, 10)}</lastmod></url>`).join("");
        return new Response(
          `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls}</urlset>`,
          { headers: { "Content-Type": "application/xml", "Cache-Control": "no-store" } },
        );
      },
    },
  },
});
