// Facebook-style profile completion: each step is worth the same share of 100%.
export type CompletionProfile = {
  name?: string | null; avatar_url?: string | null; first_name?: string | null; last_name?: string | null; username?: string | null;
  country?: string | null; birth_date?: string | null; city?: string | null; bio?: string | null; phone?: string | null;
};
export const COMPLETION_STEPS = ["pcPhoto", "pcFirst", "pcLast", "pcUsername", "pcCountry", "pcBirth", "pcCity", "pcBio", "pcPhone", "pcEmail"] as const;
export type CompletionStep = (typeof COMPLETION_STEPS)[number];

const filled = (v: string | null | undefined) => !!v && v.trim().length > 0;

export function profileCompletion(p: CompletionProfile, emailVerified: boolean) {
  const done: Record<CompletionStep, boolean> = {
    pcPhoto: filled(p.avatar_url), pcFirst: filled(p.first_name) || filled(p.name?.split(" ")[0]), pcLast: filled(p.last_name) || filled(p.name?.split(" ").slice(1).join(" ")), pcUsername: filled(p.username),
    pcCountry: filled(p.country), pcBirth: filled(p.birth_date), pcCity: filled(p.city), pcBio: filled(p.bio),
    pcPhone: filled(p.phone), pcEmail: emailVerified,
  };
  const missing = COMPLETION_STEPS.filter((s) => !done[s]);
  const percent = Math.round(((COMPLETION_STEPS.length - missing.length) / COMPLETION_STEPS.length) * 100);
  return { percent, missing, done };
}

/** Whole years between a YYYY-MM-DD birth date and `today`. */
export function ageFrom(birth: string | null | undefined, today = new Date()) {
  if (!birth) return null;
  const [y, m, d] = birth.split("-").map(Number);
  if (!y || !m || !d) return null;
  let age = today.getFullYear() - y;
  if (today.getMonth() + 1 < m || (today.getMonth() + 1 === m && today.getDate() < d)) age--;
  return age >= 0 ? age : null;
}

const slug = (s: string) => s.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]/g, "");

/** Username ideas from the member's names; falls back to "whisly" for non-Latin names. Always 3–30 chars of [a-z0-9_.]. */
export function suggestUsernames(first: string, last: string, seed: number) {
  const f = slug(first), l = slug(last);
  const n2 = String(10 + (seed % 90)), n4 = String(1000 + (seed % 9000));
  const raw = f || l
    ? [f && l ? `${f}.${l}` : "", f && l ? `${f}${l}` : "", `${f || l}_${n2}`, f && l ? `${f[0]}${l}${n2}` : `${f || l}${n4}`]
    : [`whisly${n4}`, `whisly_${n2}`, `voice${n4}`];
  return [...new Set(raw.filter(Boolean).map((u) => (u.length < 3 ? `${u}_${n2}` : u).slice(0, 30)))];
}

export const PHONE_RE = /^\+?[0-9 ()-]{6,20}$/;
