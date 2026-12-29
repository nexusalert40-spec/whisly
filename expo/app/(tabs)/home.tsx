import { router } from "expo-router";
import { useEffect } from "react";

import { WebsiteHome } from "@/components/whisly/WebsiteHome";
import { getMyProfile } from "@/lib/api.gen";
import { useLoad } from "@/lib/load";
import { useSession } from "@/lib/supabase-auth";

/** Home is the Whisly website's homepage, open to everyone; the other tabs still ask for sign-in. */
export default function HomeScreen() {
  const { session, loading } = useSession();
  const ready = !loading && Boolean(session);
  const profile = useLoad(getMyProfile, ready);
  const needsCountry = profile.data ? !profile.data.country : false;
  useEffect(() => {
    // Stories are filed by country, so a new account chooses one before anything else.
    if (needsCountry) router.push("/country");
  }, [needsCountry]);

  return <WebsiteHome />;
}
