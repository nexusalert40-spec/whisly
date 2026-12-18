import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiDelete, apiError, apiGet, apiHandlers, apiPatch } from "@/lib/api-route";

const Me = z.object({
  id: z.uuid(),
  name: z.string(),
  username: z.string().nullable(),
  email: z.string().nullable(),
  country: z.string().nullable(),
  credits: z.number(),
  giftCredits: z.number(),
  accountLevel: z.string(),
  preferredLanguage: z.string().nullable(),
});

const COLUMNS = "id, name, username, email, country, credits, withdrawable_credits, account_level, preferred_language";

export const Route = createFileRoute("/api/public/me")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "getMe",
        output: Me,
        handler: async ({ supabase, userId }) => {
          let { data, error } = await supabase.from("profiles").select(COLUMNS).eq("id", userId).maybeSingle();
          if (error) throw error;
          if (!data) {
            // A sign-in without a profile row gets one, as on the website.
            const made = await supabase.rpc("ensure_profile");
            if (made.error) throw made.error;
            ({ data, error } = await supabase.from("profiles").select(COLUMNS).eq("id", userId).maybeSingle());
            if (error) throw error;
          }
          if (!data) throw apiError(404, "Profile not found");
          return {
            id: data.id,
            name: data.name,
            username: data.username,
            email: data.email,
            country: data.country,
            credits: data.credits,
            giftCredits: data.withdrawable_credits,
            accountLevel: data.account_level,
            preferredLanguage: data.preferred_language,
          };
        },
      }),
      apiPatch({
        name: "updateMyLanguage",
        input: z.object({ preferredLanguage: z.string().regex(/^[a-z]{2}$/) }),
        output: z.object({ preferredLanguage: z.string() }),
        handler: async ({ input, supabase, userId }) => {
          const { error } = await supabase.from("profiles").update({ preferred_language: input.preferredLanguage }).eq("id", userId);
          if (error) throw error;
          return { preferredLanguage: input.preferredLanguage };
        },
      }),
      apiDelete({
        name: "deleteMyAccount",
        input: z.object({ confirm: z.literal("DELETE") }),
        output: z.object({ deleted: z.boolean() }),
        handler: async ({ userId }) => {
          const { deleteAccountData } = await import("@/lib/account.server");
          await deleteAccountData(userId);
          return { deleted: true };
        },
      }),
    ),
  },
});
