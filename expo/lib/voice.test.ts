import { expect, test } from "bun:test";

import { clock, stripPosition, voiceStrip } from "./voice";

test("clock shows minutes and two-digit seconds", () => {
  expect(clock(146.4)).toBe("2:26");
  expect(clock(5)).toBe("0:05");
  expect(clock(-3)).toBe("0:00");
});

test("a tap on the strip stays inside the story", () => {
  expect(stripPosition(50, 200)).toBe(0.25);
  expect(stripPosition(-10, 200)).toBe(0);
  expect(stripPosition(500, 200)).toBe(1);
  expect(stripPosition(10, 0)).toBe(0);
});

test("a story keeps the same strip", () => {
  expect(voiceStrip("betrayal", 40)).toEqual(voiceStrip("betrayal", 40));
  for (const h of voiceStrip("army", 40)) expect(h >= 0.25 && h <= 1).toBe(true);
});
