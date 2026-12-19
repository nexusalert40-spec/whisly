import { expect, test } from "bun:test";

import { firstScreen, LEGAL_VERSION, parseAgreement } from "./launch";

const agreed = { version: LEGAL_VERSION, at: "2026-12-19T00:00:00.000Z" };

test("agreements come before sign-in, and sign-in before home", () => {
  expect(firstScreen(null, false)).toBe("/agreements");
  expect(firstScreen(null, true)).toBe("/agreements");
  expect(firstScreen(agreed, false)).toBe("/sign-in");
  expect(firstScreen(agreed, true)).toBe("/home");
});

test("an agreement to older terms is asked again", () => {
  expect(firstScreen({ version: "2020-01-01", at: agreed.at }, true)).toBe("/agreements");
});

test("an unreadable stored agreement counts as not agreed", () => {
  expect(parseAgreement(null)).toBeNull();
  expect(parseAgreement("{oops")).toBeNull();
  expect(parseAgreement(JSON.stringify({ version: 3 }))).toBeNull();
  expect(parseAgreement(JSON.stringify(agreed))).toEqual(agreed);
});
