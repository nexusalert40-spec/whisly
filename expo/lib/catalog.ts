/** Story categories, the same seven the website and the database accept. */
export const CATEGORIES = [
  { id: "life", label: "Life" },
  { id: "love", label: "Love" },
  { id: "family", label: "Family" },
  { id: "friendship", label: "Friendship" },
  { id: "freedom", label: "Freedom" },
  { id: "negative", label: "Hard lessons" },
  { id: "other", label: "Other" },
] as const;
export type CategoryId = (typeof CATEGORIES)[number]["id"];

/** The nine languages Whisly supports, each named in itself. */
export const LANGUAGES = [
  { id: "en", label: "English" },
  { id: "fr", label: "Français" },
  { id: "es", label: "Español" },
  { id: "pt", label: "Português" },
  { id: "it", label: "Italiano" },
  { id: "ar", label: "العربية" },
  { id: "ru", label: "Русский" },
  { id: "ja", label: "日本語" },
  { id: "ms", label: "Bahasa Melayu" },
] as const;
export type LanguageId = (typeof LANGUAGES)[number]["id"];

export function categoryLabel(id: string): string {
  return CATEGORIES.find((c) => c.id === id)?.label ?? "Other";
}

export function languageLabel(id: string | null): string | null {
  return id ? (LANGUAGES.find((l) => l.id === id)?.label ?? id.toUpperCase()) : null;
}
