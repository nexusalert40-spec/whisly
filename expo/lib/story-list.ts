import { useCallback, useEffect, useRef, useState } from "react";

import { listStories, type ListStoriesInput, type ListStoriesOutput } from "./api.gen";
import { useLoad } from "./load";

export type Story = ListStoriesOutput["stories"][number];

/** A list of stories that reloads when its screen returns, loads further pages, and takes changes made on a card. */
export function useStoryList(input: ListStoriesInput, enabled = true) {
  const key = JSON.stringify(input);
  const first = useLoad(() => listStories(input), enabled);
  const [more, setMore] = useState<{ key: string; stories: Story[]; next: string | null } | null>(null);
  const [loadingMore, setLoadingMore] = useState(false);
  const extra = more?.key === key ? more : null;
  const next = extra ? extra.next : (first.data?.nextBefore ?? null);
  const stories = first.data ? [...first.data.stories, ...(extra?.stories ?? [])] : null;

  const loadMore = useCallback(async () => {
    if (!next || loadingMore) return;
    setLoadingMore(true);
    try {
      const page = await listStories({ ...input, before: next });
      setMore((m) => ({ key, stories: [...(m?.key === key ? m.stories : []), ...page.stories], next: page.nextBefore }));
    } catch {
      // The next scroll to the end tries again.
    } finally {
      setLoadingMore(false);
    }
    // `key` stands for `input`.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, next, loadingMore]);

  const { setData, reload: reloadFirst } = first;
  const change = useCallback(
    (story: Story) => {
      const swap = (list: Story[]) => list.map((s) => (s.id === story.id ? story : s));
      setData((d) => ({ ...d, stories: swap(d.stories) }));
      setMore((m) => (m ? { ...m, stories: swap(m.stories) } : m));
    },
    [setData],
  );
  const remove = useCallback(
    (id: string) => {
      setData((d) => ({ ...d, stories: d.stories.filter((s) => s.id !== id) }));
      setMore((m) => (m ? { ...m, stories: m.stories.filter((s) => s.id !== id) } : m));
    },
    [setData],
  );
  // A change of filters asks again; the first load belongs to the screen coming into view.
  const asked = useRef(key);
  useEffect(() => {
    if (asked.current === key) return;
    asked.current = key;
    if (enabled) void reloadFirst();
  }, [key, enabled, reloadFirst]);

  const reload = useCallback(() => {
    setMore(null);
    return reloadFirst();
  }, [reloadFirst]);

  return { stories, failed: first.failed, loading: first.loading, loadingMore, loadMore, change, remove, reload };
}
