import { describe, expect, it } from "vitest";
import { nextHeroSlide } from "./hero-rotation";

describe("homepage photo rotation", () => {
  it("chooses a photograph on the first visit", () => {
    expect(nextHeroSlide(null, 4, () => 0.75)).toBe(3);
  });

  it("never repeats the previous visit's opening photograph", () => {
    expect(nextHeroSlide(3, 4, () => 0)).toBe(0);
    expect(nextHeroSlide(1, 4, () => 0.999)).toBe(0);
  });

  it("recovers safely from an invalid saved photograph", () => {
    expect(nextHeroSlide(99, 4, () => 0.25)).toBe(1);
    expect(nextHeroSlide(0, 1, () => 0.9)).toBe(0);
  });
});
