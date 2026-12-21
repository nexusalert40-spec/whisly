import { useEffect, useState } from "react";

import { getUnread } from "./api.gen";
import { useSession } from "./supabase-auth";

/** How many alerts and messages wait unread, asked again every half minute while the app is open. */
export function useUnread(): number {
  const { session } = useSession();
  const signedIn = Boolean(session);
  const [count, setCount] = useState(0);
  useEffect(() => {
    if (!signedIn) return;
    let live = true;
    const ask = () =>
      getUnread()
        .then((u) => live && setCount(u.messages + u.notifications))
        .catch(() => {});
    void ask();
    const timer = setInterval(ask, 30000);
    return () => {
      live = false;
      clearInterval(timer);
    };
  }, [signedIn]);
  return signedIn ? count : 0;
}
