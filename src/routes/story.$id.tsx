import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { getPublicStories, getPublicStory } from "@/lib/public-stories.functions";
import { PreviewPlayer, PublicShell } from "@/components/whisly/PublicStories";
import { useI18n } from "@/lib/i18n";
import { CATEGORIES, type StoryCategory } from "@/lib/stories";
import { breadcrumbJsonLd, INDEX_PUBLIC, SITE_URL } from "@/lib/seo";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export const Route = createFileRoute("/story/$id")({
  loader: async ({ params }) => {
    if (!UUID.test(params.id)) throw notFound();
    const story = await getPublicStory({ data: { id: params.id } });
    const category = CATEGORIES.find((c) => c === story.category);
    // Internal links to other public stories in the same category; the page still works if this fails.
    const others = category ? await getPublicStories({ data: { category } }).catch(() => []) : [];
    return { ...story, related: others.filter((o) => o.id !== story.id).slice(0, 5).map((o) => ({ id: o.id, title: o.title, author_name: o.author_name })) };
  },
  head: ({ params, loaderData }) => {
    if (!loaderData) return { meta: [{ title: "Story not found — Whisly" }, { name: "robots", content: "noindex" }] };
    const url = `${SITE_URL}/story/${params.id}`;
    const desc = (loaderData.description || `A ${loaderData.category} voice story by ${loaderData.author_name}. Listen to a free 30-second preview on Whisly.`).slice(0, 160);
    return {
      meta: [
        { name: "robots", content: INDEX_PUBLIC },
        { title: `${loaderData.title} — Voice Story by ${loaderData.author_name} | Whisly` },
        { name: "description", content: desc },
        { property: "og:title", content: `${loaderData.title} — Whisly` },
        { property: "og:description", content: desc },
        { property: "og:type", content: "article" },
        { property: "og:url", content: url },
        { name: "keywords", content: `${loaderData.category} voice story, real-life audio story, voice note by ${loaderData.author_name}, Whisly audio sharing` },
        { name: "twitter:card", content: "summary" },
        { name: "twitter:title", content: `${loaderData.title} — Whisly` },
        { name: "twitter:description", content: desc },
      ],
      links: [{ rel: "canonical", href: url }],
      scripts: [{ type: "application/ld+json", children: JSON.stringify([
        {
          "@context": "https://schema.org", "@type": "AudioObject", name: loaderData.title,
          description: desc, url, uploadDate: loaderData.created_at, genre: loaderData.category,
          author: { "@type": "Person", name: loaderData.author_name },
        },
        breadcrumbJsonLd([
          { name: "Whisly", path: "/" },
          { name: "Voice Stories", path: "/stories" },
          { name: loaderData.category, path: `/stories/${loaderData.category}` },
          { name: loaderData.title, path: `/story/${params.id}` },
        ]),
      ]) }],
    };
  },
  component: Page,
  errorComponent: () => <PublicShell><p className="py-10 text-center">This story is unavailable right now.</p></PublicShell>,
  notFoundComponent: () => <PublicShell><p className="py-10 text-center">This story is private or no longer exists.</p></PublicShell>,
});

function Page() {
  const s = Route.useLoaderData();
  const { t } = useI18n();
  return (
    <PublicShell>
      <article className="mt-6 rounded-2xl border border-border bg-card p-5">
        <Link to="/stories/$category" params={{ category: s.category }} className="text-sm font-medium text-primary">{t(s.category as StoryCategory)}</Link>
        <h1 className="mt-1 text-2xl font-bold leading-snug">{s.title}</h1>
        <p className="text-sm text-muted-foreground">{t("psBy")} {s.author_name}</p>
        {s.description && <p className="mt-4 whitespace-pre-line text-[15px]">{s.description}</p>}
        <div className="mt-5"><PreviewPlayer storyId={s.id} /></div>
        <div className="mt-5 flex flex-wrap gap-2">
          <Link to="/auth" className="rounded-full bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground">{t("psFull")}</Link>
          <Link to="/stories" className="rounded-full bg-secondary px-5 py-2.5 text-sm font-medium">{t("psBrowse")}</Link>
        </div>
      </article>
      {s.related.length > 0 && (
        <nav aria-label={t("psMore")} className="mt-8">
          <h2 className="text-lg font-semibold">{t("psMore")}</h2>
          <ul className="mt-3 space-y-2">
            {s.related.map((r) => (
              <li key={r.id}>
                <Link to="/story/$id" params={{ id: r.id }} className="block rounded-2xl border border-border bg-card px-4 py-3">
                  <span className="block font-medium leading-snug">{r.title}</span>
                  <span className="text-sm text-muted-foreground">{t("psBy")} {r.author_name}</span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </PublicShell>
  );
}
