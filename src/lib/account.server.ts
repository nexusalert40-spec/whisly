import { supabaseAdmin } from "@/integrations/supabase/client.server";

async function removeFolder(bucket: string, userId: string) {
  const { data } = await supabaseAdmin.storage.from(bucket).list(userId, { limit: 1000 });
  const paths = (data ?? []).map((f) => `${userId}/${f.name}`);
  if (paths.length) await supabaseAdmin.storage.from(bucket).remove(paths);
}

/** Removes one member's files, messages, notifications and sign-in; payment records stay for record-keeping. */
export async function deleteAccountData(uid: string) {
  await removeFolder("audio", uid);
  await removeFolder("avatars", uid);
  await supabaseAdmin.from("messages").delete().or(`sender_id.eq.${uid},recipient_id.eq.${uid}`);
  await supabaseAdmin.from("notifications").delete().eq("user_id", uid);
  await supabaseAdmin.from("likes").delete().eq("user_id", uid);
  await supabaseAdmin.from("saves").delete().eq("user_id", uid);
  const { error } = await supabaseAdmin.auth.admin.deleteUser(uid);
  if (error) throw new Error("Could not delete the account. Please contact support.");
}
