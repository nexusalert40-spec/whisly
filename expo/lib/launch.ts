/** The version of the terms a person agrees to; the website's legal page carries the same date. */
export const LEGAL_VERSION = "2026-11-08";

export type Agreement = { version: string; at: string };
export type FirstScreen = "/agreements" | "/sign-in" | "/home";

/** Where the app goes after its opening screen: agreements first, then sign-in, then home. */
export function firstScreen(agreement: Agreement | null, signedIn: boolean): FirstScreen {
  if (!agreement || agreement.version !== LEGAL_VERSION) return "/agreements";
  return signedIn ? "/home" : "/sign-in";
}

/** Reads a stored agreement; anything unreadable counts as not agreed. */
export function parseAgreement(raw: string | null): Agreement | null {
  if (!raw) return null;
  try {
    const value: unknown = JSON.parse(raw);
    if (typeof value !== "object" || value === null) return null;
    const { version, at } = value as { version?: unknown; at?: unknown };
    return typeof version === "string" && typeof at === "string" ? { version, at } : null;
  } catch {
    return null;
  }
}
