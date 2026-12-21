import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiGet, apiHandlers } from "@/lib/api-route";
import { countryOptions } from "@/lib/countries";

export const Route = createFileRoute("/api/public/countries")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "listCountries",
        public: true,
        output: z.object({ countries: z.array(z.object({ code: z.string(), name: z.string() })) }),
        handler: async () => ({ countries: countryOptions() }),
      }),
    ),
  },
});
