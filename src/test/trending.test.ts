import { describe, expect, it } from "vitest";
import { trendingStories } from "@/lib/stories";

const story = (id: string, likes_count: number, plays_count: number, comments_count = 0, created_at = "2026-01-01") => ({ id, likes_count, plays_count, comments_count, created_at });

describe("trendingStories", () => {
  it("ranks by engagement and leaves out stories nobody engaged with", () => {
    const ranked = trendingStories([story("quiet", 0, 0), story("played", 0, 5), story("liked", 4, 0), story("talked", 0, 1, 3)]);
    expect(ranked.map((s) => s.id)).toEqual(["liked", "talked", "played"]);
  });
  it("keeps at most the requested number, newest first on ties", () => {
    const ranked = trendingStories([story("old", 1, 0, 0, "2026-01-01"), story("new", 1, 0, 0, "2026-02-01"), story("top", 9, 0)], 2);
    expect(ranked.map((s) => s.id)).toEqual(["top", "new"]);
  });
});
