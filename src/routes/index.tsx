import { useInfiniteQuery } from "@tanstack/react-query";
import { getCommunity } from "@/lib/public-stories.functions";
import { presetAvatarUrl } from "@/lib/avatar";
import { FeaturedStoryActions } from "@/components/whisly/FeaturedStoryActions";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowUpRight, Bookmark, Gift, Globe, Headphones, Heart, Lock, Mail, MessageCircle, Mic, MoreHorizontal, Pause, Send } from "lucide-react";
import { Logo } from "@/components/whisly/Logo";
import { LanguageSwitcher } from "@/components/whisly/LanguageSwitcher";
import { DownloadApp } from "@/components/whisly/DownloadApp";
import { PrivacyFAQ } from "@/components/whisly/PrivacyFAQ";
import { FIRST_HERO_IMAGE, FIRST_HERO_SRCSET, HeroSlides } from "@/components/whisly/HeroSlides";
import { StoryReel } from "@/components/whisly/StoryReel";
import { OFFICIAL_SOCIAL_LINKS, SocialLinks } from "@/components/whisly/SocialLinks";
import { ProjectSupport } from "@/components/whisly/ProjectSupport";
import { useI18n } from "@/lib/i18n";
import { CreatorSuggestions } from "@/components/whisly/CreatorSuggestions";
import { mergeCreatorSuggestions } from "@/lib/creator-suggestions";
import listeningAsset from "@/assets/lifestyle/sunlit-walk.webp.asset.json";
import shareAsset from "@/assets/lifestyle/shared-friends.webp.asset.json";
import featuredAudio from "@/assets/the-lie-i-still-carry.mp3.asset.json";
import betrayalAudio from "@/assets/betrayal.mp3.asset.json";
import joelAvatar from "@/assets/avatars/joel-humbersson.webp.asset.json";
import greedAudio from "@/assets/greed-leads-to-fraud-in-my-wallet.mp3.asset.json";
import armyAudio from "@/assets/a-tragedy-in-the-army.mp3.asset.json";
import uberAudio from "@/assets/the-uber-driver-and-greed.mp3.asset.json";
import sandyAudio from "@/assets/sandy-and-the-inheritance-injustice.mp3.asset.json";
import nightAudio from "@/assets/the-night-i-slept-home-alone.mp3.asset.json";
import introductionVideo from "@/assets/whisly-story-introduction.mp4.asset.json";
import introductionPoster from "@/assets/whisly-story-introduction-poster.jpg.asset.json";
import { INDEX_PUBLIC, SITE_URL } from "@/lib/seo";
const listeningImg = listeningAsset.url;
import cafeAsset from "@/assets/lifestyle/cafe-moment.webp.asset.json";
const cafeImg = cafeAsset.url;
import grassFriendsAsset from "@/assets/lifestyle/grass-friends-960.webp.asset.json";
import lakesideAsset from "@/assets/lifestyle/lakeside-calm-960.webp.asset.json";

const TITLE = "Whisly — Every Voice Has a Story | Voice Storytelling";
const OG_IMAGE = `${SITE_URL}${shareAsset.url}`;
const DESC =
  "Whisly is a social audio network where real people record and share real-life voice stories in under 3 minutes. Listen to real voice notes — then tell yours.";

export const Route = createFileRoute("/")({
  loader: () => getCommunity({ data: "" }).catch(() => null),
  notFoundComponent: LandingFallback,
  errorComponent: LandingFallback,
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESC },
      { name: "robots", content: INDEX_PUBLIC },
      { name: "keywords", content: "Whisly, voice storytelling platform, share audio stories, real-life voice notes, social audio community, podcasting, voice sharing" },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESC },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "https://whisly.online/" },
      { property: "og:image", content: OG_IMAGE },
      { property: "og:image:width", content: "1200" },
      { property: "og:image:height", content: "630" },
      { property: "og:image:alt", content: "Friends enjoying a relaxed conversation outdoors — Whisly" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: TITLE },
      { name: "twitter:description", content: DESC },
      { name: "twitter:image", content: OG_IMAGE },
    ],
    links: [
      { rel: "canonical", href: "https://whisly.online/" },
      { rel: "preload", as: "image", href: FIRST_HERO_IMAGE, imageSrcSet: FIRST_HERO_SRCSET, imageSizes: "100vw", fetchPriority: "high" },
    ],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify([
          { "@context": "https://schema.org", "@type": "WebSite", name: "Whisly", url: "https://whisly.online/" },
          {
            "@context": "https://schema.org",
            "@type": "Organization",
            name: "Whisly",
            url: "https://whisly.online/",
            logo: "https://whisly.online/logo.png",
            email: "nexusalert40@gmail.com",
            sameAs: OFFICIAL_SOCIAL_LINKS.map((link) => link.href),
          },
          {
            "@context": "https://schema.org",
            "@type": "SoftwareApplication",
            name: "Whisly",
            url: "https://whisly.online/",
            description: DESC,
            applicationCategory: "SocialNetworkingApplication",
            applicationSubCategory: "Audio sharing and storytelling",
            operatingSystem: "Web",
          },
        ]),
      },
    ],
  }),
  component: Landing,
});

const STEPS = [
  { icon: Mic, title: "lpS1T", body: "lpS1B" },
  { icon: Send, title: "lpS2T", body: "lpS2B" },
  { icon: Headphones, title: "lpS3T", body: "lpS3B" },
] as const;

const CATEGORIES = ["love", "life", "friendship", "family", "freedom", "negative", "other"] as const;

const btnPrimary = "inline-flex h-12 items-center justify-center rounded-full bg-gradient-cta px-7 font-medium text-primary-foreground shadow-glow transition hover:brightness-105";
const btnGhost = "inline-flex h-12 items-center justify-center rounded-full border border-border bg-card px-7 font-medium text-foreground transition hover:bg-secondary";

function LandingFallback() {
  const { t } = useI18n();
  return <main className="grid min-h-dvh place-content-center gap-4 p-6">
    <Logo size="lg" />
    <Link to="/signup" className={btnPrimary}>{t("lpJoinWhisly")}</Link>
    <Link to="/stories" className={btnGhost}>{t("lpExplore")}</Link>
  </main>;
}

function Community() {
  const { t } = useI18n();
  const first = Route.useLoaderData();
  const directory = useInfiniteQuery({
    queryKey: ["public-members"],
    initialPageParam: "",
    queryFn: ({ pageParam }) => getCommunity({ data: pageParam }),
    getNextPageParam: page => page.next,
    ...(first ? { initialData: { pages: [first], pageParams: [""] } } : {}),
    staleTime: 30_000,
    refetchInterval: 300_000,
  });
  const members = directory.data?.pages.flatMap(page => page.members) ?? [];
  return (
    <section aria-labelledby="community-heading" className="mt-9 rounded-3xl border bg-card p-5 shadow-soft sm:p-8">
      <h2 id="community-heading" className="text-2xl font-semibold">{t("webMembers")}</h2>
      {members.length > 0 && <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {members.map(({ handle, image, about }) => {
          const src = image?.startsWith("preset:") ? presetAvatarUrl(image) : image;
          return <Link key={handle} to="/members/$handle" params={{ handle }} className="flex min-w-0 flex-col items-center gap-2 rounded-2xl border p-3 text-center transition hover:bg-secondary">
            {src ? <img src={src} loading="lazy" width={64} height={64} alt="" className="size-16 rounded-full object-cover" /> :
              <span className="grid size-16 place-items-center rounded-full bg-gradient-plus text-xl font-semibold uppercase text-primary-foreground">{handle[0]}</span>}
            <strong dir="ltr" className="max-w-full truncate text-sm">@{handle}</strong>
            {about && <p dir="auto" className="line-clamp-2 text-xs wrap-anywhere text-muted-foreground">{about}</p>}
          </Link>;
        })}
      </div>}
      {directory.isError ? <p role="alert">{t("communityError")} <button className="text-primary" onClick={() => directory.refetch()}>{t("retry")}</button></p> :
        directory.isSuccess && !members.length && <p className="mt-2 text-sm text-muted-foreground">{t("communityEmpty")}</p>}
      {directory.hasNextPage && <button className="mt-4 font-medium text-primary" disabled={directory.isFetching} onClick={() => directory.fetchNextPage()}>{t("communityMore")}</button>}
      <p className="mt-5 max-w-2xl leading-relaxed">{t("communityInvite")}</p>
      <div className="mt-4 flex items-center gap-3 rounded-2xl bg-secondary p-4 text-sm"><Gift className="size-5 shrink-0 text-primary" />{t("communityGifts")}</div>
      <div className="mt-5 flex flex-col gap-3 sm:flex-row">
        <Link className={btnPrimary} to="/signup">{t("lpJoinWhisly")}</Link>
        <Link className={btnGhost} to="/stories">{t("lpExplore")}</Link>
      </div>
    </section>
  );
}

function Landing() {
  const { t } = useI18n();
  return (
    <div className="min-h-dvh bg-background pt-[env(safe-area-inset-top)]">
      <header className="sticky top-0 z-30 border-b border-border bg-card/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-3">
          <Link to="/" aria-label="Whisly home"><Logo size="sm" /></Link>
          <nav className="flex items-center gap-1 text-sm">
            <LanguageSwitcher />
            <Link to="/stories" className="hidden rounded-full px-4 sm:block py-2 font-medium text-foreground hover:bg-secondary">{t("psBrowse")}</Link>
            <Link to="/auth" className="rounded-full px-4 py-2 font-medium text-foreground hover:bg-secondary">{t("lpLogin")}</Link>
            <Link to="/signup" className="rounded-full bg-foreground px-4 py-2 font-medium text-background">{t("lpJoin")}</Link>
          </nav>
        </div>
      </header>

      <main>
        {/* Panoramic hero */}
        <section className="relative h-[62vh] min-h-[420px]">
          <HeroSlides />
          <div className="absolute inset-0 bg-gradient-to-t from-foreground/80 via-foreground/25 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 mx-auto max-w-6xl px-5 pb-10 text-background">
            <p className="text-sm font-medium tracking-[0.2em] uppercase opacity-80">{t("lpKicker")}</p>
            <h1 className="mt-3 max-w-2xl text-4xl font-light leading-[1.1] sm:text-6xl">{t("lpH1")}</h1>
            <p className="mt-4 max-w-xl text-base leading-relaxed opacity-90 sm:text-lg">
              {t("lpLead")}
            </p>
            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <Link to="/signup" className={btnPrimary}>{t("lpJoinWhisly")}</Link>
              <Link to="/stories" className="inline-flex h-12 items-center justify-center rounded-full border border-background/40 bg-background/10 px-7 font-medium backdrop-blur transition hover:bg-background/20">{t("lpExplore")}</Link>
            </div>
          </div>
        </section>

        <StoryReel />

        <div className="mx-auto max-w-6xl px-5 py-10">
          <FeaturedVideo />
          <FeaturedAudio />
          <CreatorSuggestions suggestions={mergeCreatorSuggestions([], "", "life")} />
          <Community />
        </div>

        {/* Community */}
        <section className="mx-auto grid max-w-6xl items-center gap-10 px-5 py-20 md:grid-cols-2">
          <div className="grid grid-cols-2 gap-3">
            <img src={grassFriendsAsset.url} alt={t("photoGrassAlt")} loading="lazy" decoding="async" width={640} height={800} className="aspect-[4/5] w-full rounded-2xl object-cover brightness-110 saturate-110" />
            <img src={lakesideAsset.url} alt={t("photoLakeAlt")} loading="lazy" decoding="async" width={640} height={800} className="mt-10 aspect-[4/5] w-full rounded-2xl object-cover brightness-110 saturate-110" />
          </div>
          <div>
            <p className="text-sm font-medium text-primary">{t("lpRealPeople")}</p>
            <h2 className="mt-2 text-3xl font-light leading-tight sm:text-4xl">{t("lpWorld")}</h2>
            <p className="mt-4 leading-relaxed text-muted-foreground">
              {t("lpCommunity")}
            </p>
            <ul className="mt-6 space-y-3 text-sm">
              <li className="flex gap-3"><Globe className="size-5 shrink-0 text-primary" /> {t("lpF1")}</li>
              <li className="flex gap-3"><MessageCircle className="size-5 shrink-0 text-primary" /> {t("lpF2")}</li>
              <li className="flex gap-3"><Lock className="size-5 shrink-0 text-primary" /> {t("lpF3")}</li>
            </ul>
          </div>
        </section>

        {/* How it works */}
        <section className="border-y border-border bg-card">
          <div className="mx-auto max-w-6xl px-5 py-20">
            <p className="text-sm font-medium text-primary">{t("lpMatters")}</p>
            <h2 className="mt-2 text-3xl font-light sm:text-4xl">{t("lpRps")}</h2>
            <ol className="mt-10 grid gap-8 md:grid-cols-3">
              {STEPS.map(({ icon: Icon, title, body }, i) => (
                <li key={title} className="border-t border-border pt-6">
                  <div className="flex items-center gap-3">
                    <span className="text-sm text-muted-foreground">0{i + 1}</span>
                    <Icon className="size-5 text-primary" />
                  </div>
                  <h3 className="mt-3 text-lg font-medium">{t(title)}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{t(body)}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Audio card preview */}
        <section className="mx-auto grid max-w-6xl items-center gap-10 px-5 py-20 md:grid-cols-2">
          <div>
            <p className="text-sm font-medium text-primary">{t("lpDeserve")}</p>
            <h2 className="mt-2 text-3xl font-light sm:text-4xl">{t("lpAudioH")}</h2>
            <p className="mt-4 leading-relaxed text-muted-foreground">
              {t("lpAudioB")}
            </p>
            <p className="mt-3 text-xs text-muted-foreground">{t("lpIllu")}</p>
          </div>
          <CardPreview />
        </section>

        {/* Categories */}
        <section className="border-y border-border bg-card">
          <div className="mx-auto max-w-6xl px-5 py-16 text-center">
            <h2 className="text-3xl font-light sm:text-4xl">{t("lpFeel")}</h2>
            <p className="mx-auto mt-3 max-w-lg text-muted-foreground">{t("lpFeelB")}</p>
            <ul className="mt-8 flex flex-wrap justify-center gap-2">
              {CATEGORIES.map((c) => (
                <li key={c}><Link to="/stories/$category" params={{ category: c }} className="inline-flex rounded-full border border-border px-4 py-2 text-sm transition hover:bg-secondary">{t(c)}</Link></li>
              ))}
            </ul>
          </div>
        </section>

        {/* Founder */}
        <section id="founder" aria-labelledby="founder-title" className="border-b border-border bg-card scroll-mt-20">
          <div className="mx-auto grid max-w-6xl gap-10 px-5 py-20 md:grid-cols-[0.8fr_1.2fr] md:items-center">
            <div className="relative overflow-hidden rounded-3xl border border-border bg-secondary/60 p-8 sm:p-10">
              <div className="absolute -end-10 -top-10 size-40 rounded-full bg-primary/10 blur-2xl" aria-hidden="true" />
              <div className="relative flex min-h-64 flex-col justify-between gap-16">
                <div className="flex items-center gap-3 text-sm font-medium text-primary">
                  <span className="flex size-10 items-center justify-center rounded-full bg-card shadow-soft"><Mic className="size-4" /></span>
                  {t("fdKicker")}
                </div>
                <div>
                  <p className="text-6xl font-extralight tracking-[-0.06em] text-foreground sm:text-7xl">BSA</p>
                  <div className="mt-5 h-px w-16 bg-primary" aria-hidden="true" />
                  <p className="mt-5 text-lg font-medium"><bdi dir="ltr">{t("fdName")}</bdi></p>
                  <p className="mt-1 text-sm text-muted-foreground">{t("fdRole")}</p>
                </div>
              </div>
            </div>
            <div>
              <h2 id="founder-title" className="max-w-xl text-3xl font-light leading-tight sm:text-4xl">{t("fdTitle")}</h2>
              <p className="mt-6 leading-relaxed text-muted-foreground">{t("fdBody1")}</p>
              <p className="mt-4 leading-relaxed text-muted-foreground">{t("fdBody2")}</p>
              <p className="mt-4 leading-relaxed text-muted-foreground">{t("fdContact")}</p>
              <a href="mailto:nexusalert40@gmail.com?subject=Whisly%20feedback%20or%20collaboration" className="mt-7 inline-flex h-12 items-center justify-center gap-2 rounded-full border border-border bg-background px-6 text-sm font-medium text-foreground shadow-soft transition hover:bg-secondary">
                <Mail className="size-4 text-primary" />
                {t("fdCta")}
                <ArrowUpRight className="size-4 rtl:-scale-x-100" />
              </a>
              <SocialLinks className="mt-5" />
            </div>
          </div>
        </section>

        <ProjectSupport />

        <PrivacyFAQ />

        {/* Final CTA */}
        <section className="mx-auto max-w-6xl px-5 py-20">
          <div className="rounded-3xl bg-gradient-brand px-6 py-14 text-center text-primary-foreground">
            <h2 className="text-3xl font-light sm:text-4xl">{t("lpBelongs")}</h2>
            <p className="mx-auto mt-3 max-w-md opacity-90">{t("lpFree")}</p>
            <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
              <Link to="/signup" className="inline-flex h-12 items-center justify-center rounded-full bg-card px-7 font-medium text-foreground">{t("lpJoinWhisly")}</Link>
              <Link to="/auth" className="inline-flex h-12 items-center justify-center rounded-full border border-primary-foreground/50 px-7 font-medium">{t("lpLogin")}</Link>
            </div>
          </div>
          <div className="mx-auto mt-12 max-w-md"><DownloadApp /></div>
        </section>
      </main>

      <footer className="border-t border-border bg-card pb-[calc(2rem+env(safe-area-inset-bottom))] pt-10">
        <div className="mx-auto flex max-w-6xl flex-col gap-6 px-5 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <Logo size="sm" />
            <p className="mt-2 max-w-xs text-sm text-muted-foreground">{t("lpFooter")}</p>
            <p className="mt-4 text-sm font-medium">{t("lpJoinUs")}</p>
            <SocialLinks className="mt-2" />
          </div>
          <nav className="grid grid-cols-2 gap-x-10 gap-y-2 text-sm">
            <a href="#founder" className="text-muted-foreground hover:text-foreground">{t("lpAbout")}</a>
            <a href="mailto:nexusalert40@gmail.com" className="text-muted-foreground hover:text-foreground">{t("lpContact")}</a>
            <a href="#support" className="text-muted-foreground hover:text-foreground">{t("support")}</a>
            <Link to="/legal" hash="privacy" className="text-muted-foreground hover:text-foreground">{t("lpPrivacy")}</Link>
            <Link to="/legal" className="text-muted-foreground hover:text-foreground">{t("lpTerms")}</Link>
            <Link to="/auth" className="text-muted-foreground hover:text-foreground">{t("lpLogin")}</Link>
            <Link to="/signup" className="text-muted-foreground hover:text-foreground">{t("lpJoin")}</Link>
          </nav>
        </div>
        <p className="mx-auto mt-8 max-w-6xl px-5 text-xs text-muted-foreground">© {new Date().getFullYear()} Whisly</p>
      </footer>
    </div>
  );
}

function FeaturedVideo() {
  const { t } = useI18n();
  return (
    <section aria-labelledby="featured-video-title" className="mb-10 overflow-hidden rounded-2xl border border-border bg-card shadow-soft">
      <div className="p-5 sm:p-7">
        <p className="text-sm font-medium text-primary">{t("featuredVideoKicker")}</p>
        <h2 id="featured-video-title" className="mt-2 text-2xl font-medium sm:text-3xl">{t("featuredVideoHeading")}</h2>
        <p className="mt-3 text-muted-foreground">{t("featuredVideoBody")}</p>
      </div>
      <video aria-label={t("featuredVideoLabel")} controls playsInline preload="none" poster={introductionPoster.url} width={1280} height={720} className="aspect-video w-full bg-foreground object-contain" src={introductionVideo.url} />
      <div className="p-5 sm:p-7">
        <Link to="/signup" className="inline-flex items-center gap-2 font-medium text-primary">{t("featuredAudioJoin")}<ArrowUpRight aria-hidden="true" className="size-4" /></Link>
      </div>
    </section>
  );
}

const FEATURED_STORIES = [
  { id: "the-lie-i-still-carry", name: "Meli bsafon", avatar: "preset:a3", title: "The Lie I Still Carry", src: featuredAudio.url },
  { id: "betrayal", name: "Joel Humbersson", avatar: joelAvatar.url, title: "Betrayal", src: betrayalAudio.url },
  { id: "greed", name: "Gabriel Lanchos", avatar: "preset:a4", title: "Greed Leads to Fraud in My Wallet", src: greedAudio.url },
  { id: "army", name: "Peter Hampffman", avatar: "preset:a6", title: "A Tragedy in the Army", src: armyAudio.url },
  { id: "uber-driver", name: "Anonymous", avatar: "preset:a1", title: "The Uber Driver and Greed", src: uberAudio.url },
  { id: "sandy-inheritance", name: "Anonymous", avatar: "preset:a2", title: "Sandy and the Inheritance Injustice", src: sandyAudio.url },
  { id: "night-alone", name: "Anonymous", avatar: "preset:a5", title: "The Night I Slept Home Alone", src: nightAudio.url },
] as const;

function FeaturedAudio() {
  const { t } = useI18n();
  return (
    <section aria-labelledby="featured-audio-title" className="mb-10">
      <h2 id="featured-audio-title" className="mb-4 text-sm font-medium text-primary">{t("featuredAudioHeading")}</h2>
      <ul className="grid gap-4 sm:grid-cols-2">
        {FEATURED_STORIES.map((story) => (
          <li key={story.id} className="min-w-0 rounded-2xl border border-border bg-card p-5 shadow-soft sm:p-7">
            <div className="flex items-center gap-3">
              <img src={story.avatar.startsWith("preset:") ? (presetAvatarUrl(story.avatar) ?? undefined) : story.avatar} alt="" loading="lazy" width={96} height={96} className="size-12 shrink-0 rounded-full object-cover" />
              <p className="min-w-0 flex-1 truncate font-medium">{story.name}</p>
              <span className="shrink-0 rounded-full bg-secondary px-2.5 py-1 text-xs font-medium text-muted-foreground">{t("discoverSample")}</span>
            </div>
            <h3 className="mt-5 text-2xl font-medium">{story.title}</h3>
            <audio aria-label={story.title} controls preload="none" className="mt-5 w-full" src={story.src} />
            <FeaturedStoryActions storyKey={story.id} title={story.title} />
          </li>
        ))}
      </ul>
      <Link to="/signup" className="mt-5 inline-flex items-center gap-2 font-medium text-primary">{t("featuredAudioJoin")}<ArrowUpRight aria-hidden="true" className="size-4" /></Link>
    </section>
  );
}

function CardPreview() {
  const { t } = useI18n();
  const bars = [6, 12, 18, 10, 22, 28, 16, 24, 30, 20, 14, 26, 18, 10, 22, 16, 8, 14, 20, 12, 6, 10];
  return (
    <div aria-hidden="true" className="mx-auto w-full max-w-sm rounded-2xl border border-border bg-card p-5 shadow-soft">
      <div className="flex items-center gap-3">
        <img src={listeningImg} alt="" loading="lazy" width={640} height={800} className="size-10 rounded-full object-cover" />
        <div className="min-w-0 flex-1">
          <p className="text-sm font-medium">{t("lpStoryteller")}</p>
          <p className="text-xs text-muted-foreground">{t("lpYourCountry")} · {t("family")}</p>
        </div>
        <MoreHorizontal className="size-5 text-muted-foreground" />
      </div>
      <p className="mt-4 font-medium">{t("lpSampleT")}</p>
      <p className="mt-1 text-sm text-muted-foreground">{t("lpSampleB")}</p>
      <div className="mt-4 flex items-center gap-3 rounded-xl bg-secondary p-3">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-gradient-cta text-primary-foreground"><Pause className="size-4" fill="currentColor" /></span>
        <div className="flex h-8 flex-1 items-center gap-[3px]">
          {bars.map((h, i) => <span key={i} style={{ height: h }} className={i < 9 ? "w-1 rounded-full bg-primary" : "w-1 rounded-full bg-border"} />)}
        </div>
        <span className="text-xs text-muted-foreground">2:14</span>
      </div>
      <div className="mt-4 flex items-center gap-5 border-t border-border pt-3 text-muted-foreground">
        <Heart className="size-5" /><Gift className="size-5" /><Bookmark className="size-5" />
      </div>
    </div>
  );
}
