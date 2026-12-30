import { createFileRoute, notFound } from "@tanstack/react-router";
import { getPublicStories } from "@/lib/public-stories.functions";
import { CategoryTabs, PublicShell, PublicStoryList } from "@/components/whisly/PublicStories";
import { useI18n } from "@/lib/i18n";
import { CATEGORIES, type StoryCategory } from "@/lib/stories";
import { breadcrumbJsonLd, INDEX_PUBLIC, NOINDEX_FOLLOW, SITE_URL } from "@/lib/seo";

export const CATEGORY_SEO: Record<StoryCategory, { name: string; blurb: string }> = {
  love: { name: "Love", blurb: "romance, heartbreak and the people we care about" },
  life: { name: "Life", blurb: "everyday moments, lessons and turning points" },
  friendship: { name: "Friendship", blurb: "friends, loyalty and the bonds that shape us" },
  negative: { name: "Hard Lessons", blurb: "struggles, loss and getting through difficult days" },
  freedom: { name: "Freedom", blurb: "independence, courage and new beginnings" },
  family: { name: "Family", blurb: "parents, children, home and family memories" },
  other: { name: "Other", blurb: "every kind of personal experience" },
};

const isCategory = (c: string): c is StoryCategory => (CATEGORIES as readonly string[]).includes(c);

export const Route = createFileRoute("/stories/$category")({
  loader: async ({ params }) => {
    if (!isCategory(params.category)) throw notFound();
    return { category: params.category, stories: await getPublicStories({ data: { category: params.category } }) };
  },
  head: ({ params, loaderData }) => {
    if (!loaderData) return { meta: [{ title: "Stories — Whisly" }, { name: "robots", content: "noindex" }] };
    const seo = CATEGORY_SEO[loaderData.category];
    const url = `${SITE_URL}/stories/${params.category}`;
    return {
      meta: [
        { name: "robots", content: loaderData.stories.length ? INDEX_PUBLIC : NOINDEX_FOLLOW },
        { title: `${seo.name} Audio Stories & Voice Notes — Whisly` },
        { name: "description", content: `Listen to 30-second previews of real-life ${seo.name.toLowerCase()} audio stories about ${seo.blurb}, shared by Whisly creators.` },
        { name: "keywords", content: `${seo.name.toLowerCase()} voice stories, real-life audio stories, voice notes about ${seo.blurb}, social audio community, Whisly` },
        { property: "og:title", content: `${seo.name} Audio Stories & Voice Notes — Whisly` },
        { property: "og:description", content: `Real-life audio stories about ${seo.blurb}.` },
        { property: "og:type", content: "website" },
        { property: "og:url", content: url },
        { name: "twitter:card", content: "summary" },
        { name: "twitter:title", content: `${seo.name} Audio Stories & Voice Notes — Whisly` },
        { name: "twitter:description", content: `Real-life audio stories about ${seo.blurb}.` },
      ],
      links: [{ rel: "canonical", href: url }],
      scripts: [{ type: "application/ld+json", children: JSON.stringify([
        { "@context": "https://schema.org", "@type": "CollectionPage", name: `${seo.name} Audio Stories & Voice Notes`, url, isPartOf: { "@type": "WebSite", name: "Whisly", url: `${SITE_URL}/` } },
        breadcrumbJsonLd([{ name: "Whisly", path: "/" }, { name: "Voice Stories", path: "/stories" }, { name: seo.name, path: `/stories/${params.category}` }]),
      ]) }],
    };
  },
  component: Page,
  errorComponent: () => <PublicShell><p className="py-10 text-center">Stories are unavailable right now.</p></PublicShell>,
  notFoundComponent: () => <PublicShell><p className="py-10 text-center">This category doesn't exist.</p></PublicShell>,
});

function Page() {
  const { category, stories } = Route.useLoaderData();
  const { t } = useI18n();
  return (
    <PublicShell>
      <h1 className="mt-6 text-3xl font-bold">{t(category)} · {t("psTitle")}</h1>
      <p className="mt-2 text-muted-foreground">{t("psIntro")}</p>
      <CategoryTabs active={category} />
      <PublicStoryList stories={stories} />
    </PublicShell>
  );
}
