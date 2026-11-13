import { describe, expect, it } from "vitest";
import { ageFrom, PHONE_RE, profileCompletion, suggestUsernames } from "./profile-completion";

describe("profile completion", () => {
  it("empty profile without verified email is 0%", () => {
    expect(profileCompletion({}, false).percent).toBe(0);
  });
  it("each of the 10 steps adds 10%", () => {
    expect(profileCompletion({ first_name: "Sara", country: "DZ" }, true).percent).toBe(30);
  });
  it("a full sign-up name counts for first and last name", () => {
    expect(profileCompletion({ name: "Sara Ali" }, false).percent).toBe(20);
  });
  it("phone is optional to save but counts toward 100%", () => {
    const p = { avatar_url: "preset:a1", first_name: "A", last_name: "B", username: "ab", country: "DZ", birth_date: "2000-01-01", city: "Oran", bio: "hi" };
    expect(profileCompletion(p, true).percent).toBe(90);
    expect(profileCompletion({ ...p, phone: "+213 555 12 34" }, true).percent).toBe(100);
  });
});

describe("helpers", () => {
  it("computes age in whole years", () => {
    expect(ageFrom("2000-06-15", new Date(2026, 5, 14))).toBe(25);
    expect(ageFrom("2000-06-15", new Date(2026, 5, 15))).toBe(26);
  });
  it("suggests valid usernames, including for non-Latin names", () => {
    for (const u of [...suggestUsernames("Élodie", "Durand", 7), ...suggestUsernames("سيد", "أحمد", 7)]) expect(u).toMatch(/^[a-z0-9_.]{3,30}$/);
    expect(suggestUsernames("Élodie", "Durand", 7)[0]).toBe("elodie.durand");
  });
  it("accepts international phone formats only", () => {
    expect(PHONE_RE.test("+213 555-12-34")).toBe(true);
    expect(PHONE_RE.test("call me")).toBe(false);
  });
});
