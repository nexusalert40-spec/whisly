import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

async function removeFolder(admin: any, bucket: string, userId: string) {
  const { data } = await admin.storage.from(bucket).list(userId, { limit: 1000 });
  const paths = (data ?? []).map((f: { name: string }) => `${userId}/${f.name}`);
  if (paths.length) await admin.storage.from(bucket).remove(paths);
}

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
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    await removeFolder(supabaseAdmin, "audio", uid);
    await removeFolder(supabaseAdmin, "avatars", uid);
    await supabaseAdmin.from("messages").delete().or(`sender_id.eq.${uid},recipient_id.eq.${uid}`);
    await supabaseAdmin.from("notifications").delete().eq("user_id", uid);
    await supabaseAdmin.from("likes").delete().eq("user_id", uid);
    await supabaseAdmin.from("saves").delete().eq("user_id", uid);
    const { error } = await supabaseAdmin.auth.admin.deleteUser(uid);
    if (error) throw new Error("Could not delete the account. Please contact support.");
    return { ok: true };
  });
