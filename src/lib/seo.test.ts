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

describe("sitemapOrigin", () => {
  it("lists URLs on the published host the sitemap was requested from", async () => {
    const { sitemapOrigin } = await import("./seo");
    expect(sitemapOrigin("https://whisly.lovable.app/sitemap.xml")).toBe("https://whisly.lovable.app");
    expect(sitemapOrigin("https://whisly.online/sitemap.xml")).toBe("https://whisly.online");
  });
  it("falls back to the main domain for any other host", async () => {
    const { sitemapOrigin } = await import("./seo");
    expect(sitemapOrigin("http://localhost:8080/sitemap.xml")).toBe("https://whisly.online");
    expect(sitemapOrigin("https://evil.example/sitemap.xml")).toBe("https://whisly.online");
  });
});
