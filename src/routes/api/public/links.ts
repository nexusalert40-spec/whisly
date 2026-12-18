import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiGet, apiHandlers } from "@/lib/api-route";
import { SITE_URL } from "@/lib/seo";

export const Route = createFileRoute("/api/public/links")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "getLinks",
        public: true,
        output: z.object({ site: z.url(), legal: z.url(), signup: z.url() }),
        handler: async () => {
          const site = (process.env["LOVABLE_SITE_URL"] || SITE_URL).replace(/\/$/, "");
          return { site, legal: `${site}/legal`, signup: `${site}/signup` };
        },
      }),
    ),
  },
});
