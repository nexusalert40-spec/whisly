import { useEffect } from "react";
import { useNavigate } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";

/** Public sign-in pages: send an already signed-in visitor (or one just back from Google) to the feed. */
export function useRedirectIfSignedIn() {
  const navigate = useNavigate();
  useEffect(() => {
    let done = false;
    const go = () => { if (!done) { done = true; navigate({ to: "/feed", replace: true }); } };
    supabase.auth.getSession().then(({ data }) => { if (data.session) go(); });
    const { data } = supabase.auth.onAuthStateChange((e, s) => { if (e === "SIGNED_IN" && s) go(); });
    return () => data.subscription.unsubscribe();
  }, [navigate]);
}
