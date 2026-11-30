import { describe, expect, it } from "vitest";
import { recordingSeconds } from "./recording-clock";

describe("Recording elapsed time", () => {
  it("counts actual elapsed time even when timer callbacks are delayed", () => {
    expect(recordingSeconds(1000, 66000)).toBe(65);
  });
  it("stops counting at exactly three minutes", () => {
    expect(recordingSeconds(1000, 181000)).toBe(180);
    expect(recordingSeconds(1000, 240000)).toBe(180);
  });
});