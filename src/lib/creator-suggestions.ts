import { supabase } from "@/integrations/supabase/client";
import type { Category } from "@/lib/stories";
import creator01 from "@/assets/lifestyle/portrait-01.webp.asset.json";
import creator02 from "@/assets/lifestyle/portrait-02.webp.asset.json";
import creator03 from "@/assets/lifestyle/portrait-03.webp.asset.json";
import creator04 from "@/assets/lifestyle/portrait-04.webp.asset.json";
import creator05 from "@/assets/lifestyle/portrait-05.webp.asset.json";
import creator06 from "@/assets/lifestyle/portrait-06.webp.asset.json";
import creator07 from "@/assets/lifestyle/portrait-07.webp.asset.json";
import creator08 from "@/assets/lifestyle/portrait-08.webp.asset.json";
import creator09 from "@/assets/lifestyle/portrait-09.webp.asset.json";
import creator10 from "@/assets/lifestyle/portrait-10.webp.asset.json";

export type SampleTitleKey =
  | "sampleStory1" | "sampleStory2" | "sampleStory3" | "sampleStory4" | "sampleStory5"
  | "sampleStory6" | "sampleStory7" | "sampleStory8" | "sampleStory9" | "sampleStory10";

export type SampleCreator = {
  key: string;
  name: string;
  image: string;
  titleKey: SampleTitleKey;
  category: Exclude<Category, "all">;
  countries: readonly string[];
};

export type RealCreator = {
  kind: "real";
  id: string;
  name: string;
  username: string | null;
  avatarUrl: string | null;
  storyId: string;
  title: string;
  category: Exclude<Category, "all">;
  likes: number;
  plays: number;
};

export type CreatorSuggestion = RealCreator | (SampleCreator & { kind: "sample" });

const NORTH_AMERICA = ["US", "CA"];
const EUROPE = ["GB", "FR", "BE", "CH", "DE", "IT", "ES", "PT", "NL", "IE"];
const MENA = ["DZ", "MA", "TN", "EG", "SA", "AE", "QA", "KW", "JO", "LB", "OM", "BH", "IQ", "LY", "YE", "PS"];
const LATAM = ["MX", "AR", "BR", "CL", "CO", "PE", "UY", "EC", "VE"];
const ASIA = ["JP", "MY", "SG", "ID", "IN", "KR", "TH", "PH"];

/** Editorial examples, always labelled as samples. They never carry invented engagement. */
export const SAMPLE_CREATORS: readonly SampleCreator[] = [
  { key: "amelia", name: "Amelia Brooks", image: creator01.url, titleKey: "sampleStory1", category: "life", countries: [...NORTH_AMERICA, "GB", "AU", "NZ"] },
  { key: "malik", name: "Malik Thompson", image: creator02.url, titleKey: "sampleStory2", category: "friendship", countries: [...NORTH_AMERICA, ...EUROPE, ...MENA] },
  { key: "hana", name: "Hannah Clarke", image: creator03.url, titleKey: "sampleStory3", category: "other", countries: ["JP", ...ASIA] },
  { key: "arjun", name: "Adrian Novak", image: creator04.url, titleKey: "sampleStory4", category: "freedom", countries: ["IN", ...ASIA, "GB", "US"] },
  { key: "sofia", name: "Sofia Martinez", image: creator05.url, titleKey: "sampleStory5", category: "love", countries: ["ES", ...LATAM, "US", "FR", "IT", "PT"] },
  { key: "aisha", name: "Aisha Coleman", image: creator06.url, titleKey: "sampleStory6", category: "family", countries: [...MENA, ...NORTH_AMERICA, "GB", "FR"] },
  { key: "ren", name: "Ryan Walsh", image: creator07.url, titleKey: "sampleStory7", category: "negative", countries: ["JP", ...ASIA] },
  { key: "lucas", name: "Lucas Bernard", image: creator08.url, titleKey: "sampleStory8", category: "life", countries: ["FR", "BE", "CH", "CA", ...EUROPE] },
  { key: "layla", name: "Lena Hoffman", image: creator09.url, titleKey: "sampleStory9", category: "family", countries: MENA },
  { key: "mei", name: "Marcus Bell", image: creator10.url, titleKey: "sampleStory10", category: "freedom", countries: ["MY", "SG", "ID", ...ASIA] },
] as const;

function stableScore(text: string) {
  let value = 0;
  for (const char of text) value = (value * 31 + char.charCodeAt(0)) >>> 0;
  return value % 100;
}

export function rankSampleCreators(country: string, category: Category) {
  const code = country.toUpperCase();
  return [...SAMPLE_CREATORS].sort((a, b) => {
    const score = (creator: SampleCreator) =>
      (creator.countries.includes(code) ? 200 : 0) +
      (category === "all" ? 20 : creator.category === category ? 300 : 0) +
      stableScore(`${code}:${category}:${creator.key}`);
    return score(b) - score(a);
  });
}

/** Real qualified creators come first; clearly labelled editorial samples fill the remaining slots. */
export function mergeCreatorSuggestions(real: RealCreator[], country: string, category: Category): CreatorSuggestion[] {
  const samples = rankSampleCreators(country, category).map((creator) => ({ ...creator, kind: "sample" as const }));
  return [...real.slice(0, 10), ...samples].slice(0, 10);
}

export async function loadSuggestedCreators(category: Category): Promise<RealCreator[]> {
  const { data, error } = await supabase.rpc("suggested_creators", { _category: category });
  if (error) throw error;
  return (data ?? []).map((creator) => ({
    kind: "real",
    id: creator.creator_id,
    name: creator.display_name || (creator.username ? `@${creator.username}` : "Whisly creator"),
    username: creator.username,
    avatarUrl: creator.avatar_url,
    storyId: creator.story_id,
    title: creator.story_title,
    category: creator.story_category as Exclude<Category, "all">,
    likes: Number(creator.total_likes),
    plays: Number(creator.total_plays),
  }));
}
