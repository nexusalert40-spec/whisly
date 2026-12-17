import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

/** Only a server-verified admin can ban members; admins cannot ban other admins. */
export const setMemberBan = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ userId: z.string().uuid(), banned: z.boolean(), reason: z.string().trim().max(500).default("") }).parse(d))
  .handler(async ({ data, context }) => {
    const { data: isAdmin } = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" });
    if (!isAdmin) throw new Error("Admin only");
    if (data.userId === context.userId) throw new Error("The owner account cannot ban itself");
    const { data: targetIsAdmin } = await context.supabase.rpc("has_role", { _user_id: data.userId, _role: "admin" });
    if (targetIsAdmin) throw new Error("Admin accounts cannot be banned");
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin.auth.admin.updateUserById(data.userId, { ban_duration: data.banned ? "876000h" : "none" });
    if (error) throw new Error("Could not update member access");
    if (data.banned) {
      const saved = await supabaseAdmin.from("member_bans").upsert({ user_id: data.userId, reason: data.reason, banned_by: context.userId });
      if (saved.error) throw new Error("Could not save the ban record");
    } else {
      const removed = await supabaseAdmin.from("member_bans").delete().eq("user_id", data.userId);
      if (removed.error) throw new Error("Could not remove the ban record");
    }
    return { ok: true };
  });
