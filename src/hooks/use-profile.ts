import { queryOptions, useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

async function loadProfile(id: string) {
  const { data, error } = await supabase.from("profiles").select("*").eq("id", id).maybeSingle();
  if (error) throw error;
  return data;
}

export const profileQuery = queryOptions({
  queryKey: ["profile"],
  queryFn: async () => {
    const { data: auth } = await supabase.auth.getUser();
    if (!auth.user) return null;
    const existing = await loadProfile(auth.user.id);
    if (existing) return existing;
    // Some accounts lost their profile row; recreate it so account pages work.
    const { error } = await supabase.rpc("ensure_profile");
    if (error) throw error;
    return loadProfile(auth.user.id);
  },
});

export function useProfile() {
  return useQuery(profileQuery);
}

/** Whether the signed-in user's email is confirmed (Google sign-ins are confirmed). */
export function useEmailVerified() {
  const { data } = useQuery({
    queryKey: ["auth-user-verified"],
    queryFn: async () => {
      const { data } = await supabase.auth.getUser();
      return !!data.user?.email_confirmed_at;
    },
  });
  return !!data;
}
