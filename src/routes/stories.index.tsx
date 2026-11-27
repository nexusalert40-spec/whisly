import { createFileRoute } from "@tanstack/react-router";
import { getPublicStories } from "@/lib/public-stories.functions";
import { CategoryTabs, PublicShell, PublicStoryList } from "@/components/whisly/PublicStories";
import { useI18n } from "@/lib/i18n";
import { SITE_URL } from "@/lib/seo";

export const Route = createFileRoute("/stories/")({
  loader: () => getPublicStories({ data: { category: null } }),
  head: () => ({
    meta: [
      { title: "Public Voice Stories — Listen Free on Whisly" },
      { name: "description", content: "Listen to free 30-second previews of real voice stories that Whisly creators chose to share publicly about love, life, family, friendship and freedom." },
      { property: "og:title", content: "Public Voice Stories — Whisly" },
      { property: "og:description", content: "Free previews of real voice stories shared publicly on Whisly." },
      { property: "og:url", content: `${SITE_URL}/stories` },
    ],
    links: [{ rel: "canonical", href: `${SITE_URL}/stories` }],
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
