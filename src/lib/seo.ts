export const SITE_URL = "https://whisly.online";

// Static public pages. Story/category URLs are added dynamically in sitemap[.]xml.ts.
// Never add member profiles, recordings, checkouts, or other session-specific URLs here.
export const PUBLIC_INDEXABLE_PATHS = ["/", "/signup", "/legal"] as const;

export const INDEX_PUBLIC = "index, follow, max-image-preview:large";

export const NOINDEX_FOLLOW = "noindex, follow";

export function absoluteSiteUrl(path: string) {
  return `${SITE_URL}${path === "/" ? "/" : path}`;
}
