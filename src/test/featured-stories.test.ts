import { describe, expect, it } from "vitest";
import { cleanComment, COMMENT_MAX } from "@/lib/featured-stories";

describe("homepage story comments", () => {
  it("rejects empty comments", () => {
    expect(cleanComment("   \n ")).toBeNull();
  });
  it("trims and keeps a normal comment", () => {
    expect(cleanComment("  Thank you for sharing  ")).toBe("Thank you for sharing");
  });
  it("rejects comments over 500 characters", () => {
    expect(COMMENT_MAX).toBe(500);
    expect(cleanComment("a".repeat(500))).toHaveLength(500);
    expect(cleanComment("a".repeat(501))).toBeNull();
  });
});
