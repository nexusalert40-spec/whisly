export const SITE_URL = "https://www.whisly.online";

// Public acquisition and informational pages only. Never add account, auth-return,
// member-profile, recording, payment-return, or other session-specific URLs here.
export const PUBLIC_INDEXABLE_PATHS = ["/", "/signup", "/legal"] as const;

export const NOINDEX_FOLLOW = "noindex, follow";

export function absoluteSiteUrl(path: string) {
  return `${SITE_URL}${path === "/" ? "/" : path}`;
}
