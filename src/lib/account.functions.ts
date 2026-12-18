import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

/**
 * Permanently deletes the caller's own account. Profile, stories (and their likes/saves),
 * audio, photos, messages and notifications are removed; payment records are kept
 * for legal/financial record-keeping.
 */
export const deleteMyAccount = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ confirm: z.literal("DELETE") }).parse(d))
  .handler(async ({ context }) => {
    const uid = context.userId;
    const { deleteAccountData } = await import("./account.server");
    await deleteAccountData(uid);
    return { ok: true };
  });
