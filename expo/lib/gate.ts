import { router } from "expo-router";
import { useEffect } from "react";

import { useSession } from "./supabase-auth";

/** For screens that belong to a signed-in member: anyone else is sent to sign in. */
export function useMember() {
  const { session, loading } = useSession();
  useEffect(() => {
    if (!loading && !session) router.replace("/sign-in");
  }, [loading, session]);
  return { session, ready: !loading && Boolean(session) };
}
