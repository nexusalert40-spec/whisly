export const SITE_URL = "https://whisly.online";

// Static public pages. Story/category URLs are added dynamically in sitemap[.]xml.ts.
// Never add member profiles, recordings, checkouts, or other session-specific URLs here.
export const PUBLIC_INDEXABLE_PATHS = ["/", "/signup", "/legal"] as const;

// Hosts the app is published on. The sitemap lists URLs on the host it was requested from,
// because search consoles reject a sitemap whose entries sit on another hostname.
const PUBLISHED_ORIGINS = [SITE_URL, "https://www.whisly.online", "https://whisly.lovable.app"];

export function sitemapOrigin(requestUrl: string) {
  try {
    const origin = `https://${new URL(requestUrl).host}`;
    return PUBLISHED_ORIGINS.includes(origin) ? origin : SITE_URL;
  } catch {
    return SITE_URL;
  }
}

export const INDEX_PUBLIC = "index, follow, max-image-preview:large";

export const NOINDEX_FOLLOW = "noindex, follow";

export function absoluteSiteUrl(path: string) {
  return `${SITE_URL}${path === "/" ? "/" : path}`;
}

/** BreadcrumbList JSON-LD for public pages; `trail` is ordered from the homepage down. */
export function breadcrumbJsonLd(trail: readonly { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: trail.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.name,
      item: absoluteSiteUrl(item.path),
    })),
  };
}
