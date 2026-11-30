import { describe, expect, it } from "vitest";
import { mergeCreatorSuggestions, rankSampleCreators, SAMPLE_CREATORS, type RealCreator } from "./creator-suggestions";

const real: RealCreator = {
  kind: "real", id: "real-1", name: "Real Creator", username: "real", avatarUrl: null,
  storyId: "story-1", title: "A real story", category: "family", likes: 8, plays: 30,
};

describe("creator suggestions", () => {
  it("always provides exactly ten cards, with real qualified creators first", () => {
    const cards = mergeCreatorSuggestions([real], "DZ", "family");
    expect(cards).toHaveLength(10);
    expect(cards[0]).toEqual(real);
    expect(cards.slice(1).every((card) => card.kind === "sample")).toBe(true);
  });

  it("uses the selected country and interest to rank temporary samples", () => {
    const cards = rankSampleCreators("DZ", "family");
    expect(cards[0]?.countries).toContain("DZ");
    expect(cards[0]?.category).toBe("family");
  });

  it("prioritizes the chosen interest even when no matching sample has the same country", () => {
    const cards = rankSampleCreators("DZ", "love");
    expect(cards[0]?.category).toBe("love");
    expect(cards[0]?.key).toBe("sofia");
  });

  it("keeps all ten sample identities distinct and never adds engagement numbers", () => {
    expect(new Set(SAMPLE_CREATORS.map((creator) => creator.key)).size).toBe(10);
    for (const creator of SAMPLE_CREATORS) {
      expect(creator).not.toHaveProperty("likes");
      expect(creator).not.toHaveProperty("plays");
    }
  });
});
