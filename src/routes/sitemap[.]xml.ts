import { createFileRoute } from "@tanstack/react-router";
import { PUBLIC_INDEXABLE_PATHS, sitemapOrigin } from "@/lib/seo";
import { CATEGORIES } from "@/lib/stories";

export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const origin = sitemapOrigin(request.url);
        const { fetchPublicStories } = await import("@/lib/public-stories.server");
        const stories = await fetchPublicStories(null, 5000);
        const paths = [...PUBLIC_INDEXABLE_PATHS, "/stories", ...CATEGORIES.map((c) => `/stories/${c}`)];
        const urls = paths.map((p) => `<url><loc>${origin}${p}</loc></url>`).join("")
          + stories.map((s) => `<url><loc>${origin}/story/${s.id}</loc></url>`).join("");
        return new Response(
          `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls}</urlset>`,
          { headers: { "Content-Type": "application/xml", "Cache-Control": "public, max-age=3600" } },
        );
      },
    },
  },
});
