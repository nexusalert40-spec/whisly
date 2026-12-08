import { createFileRoute } from "@tanstack/react-router";
import { getPublicStories } from "@/lib/public-stories.functions";
import { CategoryTabs, PublicShell, PublicStoryList } from "@/components/whisly/PublicStories";
import { useI18n } from "@/lib/i18n";
import { breadcrumbJsonLd, INDEX_PUBLIC, SITE_URL } from "@/lib/seo";

export const Route = createFileRoute("/stories/")({
  loader: () => getPublicStories({ data: { category: null } }),
  head: () => ({
    meta: [
      { name: "robots", content: INDEX_PUBLIC },
      { title: "Real-Life Voice Stories & Audio Previews — Whisly" },
      { name: "description", content: "Listen to 30-second previews of real-life audio stories shared by creators in Whisly's voice storytelling and social audio community." },
      { name: "keywords", content: "real-life audio stories, public voice stories, voice storytelling platform, listen to voice notes, social audio community" },
      { property: "og:title", content: "Real-Life Voice Stories & Audio Previews — Whisly" },
      { property: "og:description", content: "Listen to 30-second previews of real-life audio stories shared by Whisly creators." },
      { property: "og:type", content: "website" },
      { property: "og:url", content: `${SITE_URL}/stories` },
      { name: "twitter:card", content: "summary" },
      { name: "twitter:title", content: "Real-Life Voice Stories & Audio Previews — Whisly" },
      { name: "twitter:description", content: "Listen to 30-second previews of real-life audio stories shared by Whisly creators." },
    ],
    links: [{ rel: "canonical", href: `${SITE_URL}/stories` }],
    scripts: [{ type: "application/ld+json", children: JSON.stringify([
      { "@context": "https://schema.org", "@type": "CollectionPage", name: "Real-Life Voice Stories & Audio Previews", url: `${SITE_URL}/stories`, isPartOf: { "@type": "WebSite", name: "Whisly", url: `${SITE_URL}/` } },
      breadcrumbJsonLd([{ name: "Whisly", path: "/" }, { name: "Voice Stories", path: "/stories" }]),
    ]) }],
  }),
  component: Page,
  errorComponent: () => <PublicShell><p className="py-10 text-center">Stories are unavailable right now.</p></PublicShell>,
  notFoundComponent: () => <PublicShell><p className="py-10 text-center">Not found.</p></PublicShell>,
});

function Page() {
  const stories = Route.useLoaderData();
  const { t } = useI18n();
  return (
    <PublicShell>
      <h1 className="mt-6 text-3xl font-bold">{t("psTitle")}</h1>
      <p className="mt-2 text-muted-foreground">{t("psIntro")}</p>
      <CategoryTabs active={null} />
      <PublicStoryList stories={stories} />
    </PublicShell>
  );
}
