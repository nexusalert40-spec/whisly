import { describe, expect, it } from "vitest";
import { frequencyLevels, VOICE_BAR_COUNT } from "./use-voice-levels";

describe("voice levels", () => {
  it("creates seven bounded bars from live frequency data", () => {
    const levels = frequencyLevels(new Uint8Array(32).fill(255));
    expect(levels).toHaveLength(VOICE_BAR_COUNT);
    expect(levels.every((level) => level === 1)).toBe(true);
  });

  it("keeps silent audio visible without inventing full-scale activity", () => {
    const levels = frequencyLevels(new Uint8Array(32));
    expect(levels.every((level) => level > 0 && level < 0.2)).toBe(true);
  });
});
