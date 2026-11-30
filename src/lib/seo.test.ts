import { describe, expect, it } from "vitest";
import { NOINDEX_FOLLOW, PUBLIC_INDEXABLE_PATHS } from "./seo";

describe("search indexing rules", () => {
  it("limits the sitemap to the homepage, registration and legal information", () => {
    expect(PUBLIC_INDEXABLE_PATHS).toEqual(["/", "/signup", "/legal"]);
  });

  it("excludes login, password reset, payment returns and member pages", () => {
    for (const path of ["/login", "/auth", "/reset-password", "/upgrade", "/credits", "/feed", "/profile", "/record"]) {
      expect(PUBLIC_INDEXABLE_PATHS).not.toContain(path);
    }
  });

  it("keeps sensitive public screens out of search results while allowing their links to be followed", () => {
    expect(NOINDEX_FOLLOW).toBe("noindex, follow");
  });
});
