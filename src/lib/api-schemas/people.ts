import type { SupabaseClient } from "@supabase/supabase-js";

import type { Database } from "@/integrations/supabase/types";

/** Display names for member ids, as the caller is allowed to see them. */
export async function namesFor(supabase: SupabaseClient<Database>, ids: string[]) {
  const unique = [...new Set(ids)];
  if (!unique.length) return new Map<string, string>();
  const { data, error } = await supabase.rpc("get_display_names", { _ids: unique });
  if (error) throw error;
  return new Map((data ?? []).map((row) => [row.id, row.name || "Whisly member"]));
}
