import { useFocusEffect } from "expo-router";
import { useCallback, useEffect, useRef, useState } from "react";

type Loaded<T> = { data: T | null; failed: boolean; loading: boolean };

/** Loads when the screen opens and again each time it comes back into view; keeps the last answer while reloading. */
export function useLoad<T>(load: () => Promise<T>, enabled = true) {
  const [state, setState] = useState<Loaded<T>>({ data: null, failed: false, loading: true });
  const latest = useRef(load);
  useEffect(() => {
    latest.current = load;
  });

  const reload = useCallback(async () => {
    setState((s) => (s.failed ? { ...s, failed: false, loading: true } : s));
    try {
      const data = await latest.current();
      setState({ data, failed: false, loading: false });
    } catch {
      setState((s) => ({ data: s.data, failed: s.data === null, loading: false }));
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      if (enabled) void reload();
    }, [enabled, reload]),
  );

  const setData = useCallback((next: (data: T) => T) => {
    setState((s) => (s.data === null ? s : { ...s, data: next(s.data) }));
  }, []);

  return { ...state, reload, setData };
}
