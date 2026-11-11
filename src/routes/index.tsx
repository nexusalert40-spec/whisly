import { createFileRoute, Link } from "@tanstack/react-router";
import { Bookmark, Gift, Globe, Headphones, Heart, Lock, MessageCircle, Mic, MoreHorizontal, Pause, Send } from "lucide-react";
import { Logo } from "@/components/whisly/Logo";
import { DownloadApp } from "@/components/whisly/DownloadApp";
import { PrivacyFAQ } from "@/components/whisly/PrivacyFAQ";
import { HeroSlides } from "@/components/whisly/HeroSlides";
import { StoryReel } from "@/components/whisly/StoryReel";
import { SocialLinks } from "@/components/whisly/SocialLinks";
import listeningImg from "@/assets/listening.jpg";
import cafeImg from "@/assets/cafe-talk.jpg";

const TITLE = "Whisly — Every Voice Has a Story";
const OG_IMAGE = "https://www.whisly.online/og-image.jpg";
const DESC =
  "Whisly is a social audio network: record a real story in your own voice (up to 3 minutes), publish it to your country's feed, and listen, like, save and message other members.";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESC },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESC },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "https://www.whisly.online/" },
      { property: "og:image", content: OG_IMAGE },
      { property: "og:image:width", content: "1200" },
      { property: "og:image:height", content: "630" },
      { property: "og:image:alt", content: "Whisly logo — Every Voice Has a Story" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: TITLE },
      { name: "twitter:description", content: DESC },
      { name: "twitter:image", content: OG_IMAGE },
    ],
    links: [{ rel: "canonical", href: "https://www.whisly.online/" }],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify([
          { "@context": "https://schema.org", "@type": "WebSite", name: "Whisly", url: "https://www.whisly.online/" },
          {
            "@context": "https://schema.org",
            "@type": "Organization",
            name: "Whisly",
            url: "https://www.whisly.online/",
            logo: "https://www.whisly.online/logo.png",
            email: "nexusalert40@gmail.com",
          },
        ]),
      },
    ],
  }),
  component: Landing,
});

const STEPS = [
  { icon: Mic, title: "Record", body: "Tap the microphone and tell a real moment from your life — up to three minutes. Until you publish, it stays private on your device." },
  { icon: Send, title: "Publish", body: "Add a title and a category. Publishing makes your story available to signed-in members in your country. You can delete it any time." },
  { icon: Headphones, title: "Listen & connect", body: "Like, save and gift credits to stories that move you, and message storytellers privately." },
];

const CATEGORIES = ["Love", "Life", "Friendship", "Family", "Freedom", "Negative behaviors", "Other"];

const btnPrimary = "inline-flex h-12 items-center justify-center rounded-full bg-gradient-cta px-7 font-medium text-primary-foreground shadow-glow transition hover:brightness-105";
const btnGhost = "inline-flex h-12 items-center justify-center rounded-full border border-border bg-card px-7 font-medium text-foreground transition hover:bg-secondary";

function Landing() {
  return (
    <div className="min-h-dvh bg-background pt-[env(safe-area-inset-top)]">
      <header className="sticky top-0 z-30 border-b border-border bg-card/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-3">
          <Link to="/" aria-label="Whisly home"><Logo size="sm" /></Link>
          <nav className="flex items-center gap-1 text-sm">
            <Link to="/auth" className="rounded-full px-4 py-2 font-medium text-foreground hover:bg-secondary">Log in</Link>
            <Link to="/signup" className="rounded-full bg-foreground px-4 py-2 font-medium text-background">Join</Link>
          </nav>
        </div>
      </header>

      <main>
        {/* Panoramic hero */}
        <section className="relative h-[62vh] min-h-[420px]">
          <HeroSlides />
          <div className="absolute inset-0 bg-gradient-to-t from-foreground/80 via-foreground/25 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 mx-auto max-w-6xl px-5 pb-10 text-background">
            <p className="text-sm font-medium tracking-[0.2em] uppercase opacity-80">Listen. Share. Connect.</p>
            <h1 className="mt-3 max-w-2xl text-4xl font-light leading-[1.1] sm:text-6xl">Every Voice Has a Story.</h1>
            <p className="mt-4 max-w-xl text-base leading-relaxed opacity-90 sm:text-lg">
              Whisly is a social audio network where people record short, true stories in their own voice and listen to others from their country.
            </p>
            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <Link to="/signup" className={btnPrimary}>Join Whisly</Link>
              <Link to="/auth" className="inline-flex h-12 items-center justify-center rounded-full border border-background/40 bg-background/10 px-7 font-medium backdrop-blur transition hover:bg-background/20">Explore Stories</Link>
            </div>
          </div>
        </section>

        <StoryReel />

        {/* Community */}
        <section className="mx-auto grid max-w-6xl items-center gap-10 px-5 py-20 md:grid-cols-2">
          <div className="grid grid-cols-2 gap-3">
            <img src={cafeImg} alt="Two friends sharing a story over coffee" loading="lazy" width={896} height={1120} className="aspect-[4/5] w-full rounded-2xl object-cover" />
            <img src={listeningImg} alt="A woman smiling while listening with headphones" loading="lazy" width={896} height={1120} className="mt-10 aspect-[4/5] w-full rounded-2xl object-cover" />
          </div>
          <div>
            <p className="text-sm font-medium text-primary">Real People. Real Stories.</p>
            <h2 className="mt-2 text-3xl font-light leading-tight sm:text-4xl">A World Connected Through Voices.</h2>
            <p className="mt-4 leading-relaxed text-muted-foreground">
              Whisly is for anyone with something to say — a first love, a hard lesson, a moment of freedom. Each feed is shaped by the country on your profile, so the voices you hear feel close to home, in nine languages.
            </p>
            <ul className="mt-6 space-y-3 text-sm">
              <li className="flex gap-3"><Globe className="size-5 shrink-0 text-primary" /> A feed of stories from your own country</li>
              <li className="flex gap-3"><MessageCircle className="size-5 shrink-0 text-primary" /> Private messages and live notifications</li>
              <li className="flex gap-3"><Lock className="size-5 shrink-0 text-primary" /> Drafts stay on your device until you choose to publish</li>
            </ul>
          </div>
        </section>

        {/* How it works */}
        <section className="border-y border-border bg-card">
          <div className="mx-auto max-w-6xl px-5 py-20">
            <p className="text-sm font-medium text-primary">Your Story Matters.</p>
            <h2 className="mt-2 text-3xl font-light sm:text-4xl">Record, publish, share.</h2>
            <ol className="mt-10 grid gap-8 md:grid-cols-3">
              {STEPS.map(({ icon: Icon, title, body }, i) => (
                <li key={title} className="border-t border-border pt-6">
                  <div className="flex items-center gap-3">
                    <span className="text-sm text-muted-foreground">0{i + 1}</span>
                    <Icon className="size-5 text-primary" />
                  </div>
                  <h3 className="mt-3 text-lg font-medium">{title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{body}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Audio card preview */}
        <section className="mx-auto grid max-w-6xl items-center gap-10 px-5 py-20 md:grid-cols-2">
          <div>
            <p className="text-sm font-medium text-primary">Some Stories Deserve to Be Heard.</p>
            <h2 className="mt-2 text-3xl font-light sm:text-4xl">Audio at the heart of every post.</h2>
            <p className="mt-4 leading-relaxed text-muted-foreground">
              Every story card shows who is speaking, where they are, a live waveform and simple ways to respond: like, save, share, report, or send a gift of credits to the storyteller.
            </p>
            <p className="mt-3 text-xs text-muted-foreground">Illustration of the card layout — not a real member's story.</p>
          </div>
          <CardPreview />
        </section>

        {/* Categories */}
        <section className="border-y border-border bg-card">
          <div className="mx-auto max-w-6xl px-5 py-16 text-center">
            <h2 className="text-3xl font-light sm:text-4xl">Listen by how you feel.</h2>
            <p className="mx-auto mt-3 max-w-lg text-muted-foreground">Browse stories by category, or describe your mood and Whisly suggests stories that fit.</p>
            <ul className="mt-8 flex flex-wrap justify-center gap-2">
              {CATEGORIES.map((c) => (
                <li key={c} className="rounded-full border border-border px-4 py-2 text-sm">{c}</li>
              ))}
            </ul>
          </div>
        </section>

        <PrivacyFAQ />

        {/* Final CTA */}
        <section className="mx-auto max-w-6xl px-5 py-20">
          <div className="rounded-3xl bg-gradient-brand px-6 py-14 text-center text-primary-foreground">
            <h2 className="text-3xl font-light sm:text-4xl">Your voice belongs here.</h2>
            <p className="mx-auto mt-3 max-w-md opacity-90">Create a free account and share your first story in minutes.</p>
            <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
              <Link to="/signup" className="inline-flex h-12 items-center justify-center rounded-full bg-card px-7 font-medium text-foreground">Join Whisly</Link>
              <Link to="/auth" className="inline-flex h-12 items-center justify-center rounded-full border border-primary-foreground/50 px-7 font-medium">Log in</Link>
            </div>
          </div>
          <div className="mx-auto mt-12 max-w-md"><DownloadApp /></div>
        </section>
      </main>

      <footer className="border-t border-border bg-card pb-[calc(2rem+env(safe-area-inset-bottom))] pt-10">
        <div className="mx-auto flex max-w-6xl flex-col gap-6 px-5 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <Logo size="sm" />
            <p className="mt-2 max-w-xs text-sm text-muted-foreground">Every voice has a story. A social audio network for real people.</p>
            <p className="mt-4 text-sm font-medium">Join us</p>
            <SocialLinks className="mt-2" />
          </div>
          <nav className="grid grid-cols-2 gap-x-10 gap-y-2 text-sm">
            <a href="#about" onClick={(e) => { e.preventDefault(); window.scrollTo({ top: 0, behavior: "smooth" }); }} className="text-muted-foreground hover:text-foreground">About</a>
            <a href="mailto:nexusalert40@gmail.com" className="text-muted-foreground hover:text-foreground">Contact</a>
            <Link to="/legal" hash="privacy" className="text-muted-foreground hover:text-foreground">Privacy Policy</Link>
            <Link to="/legal" className="text-muted-foreground hover:text-foreground">Terms of Service</Link>
            <Link to="/auth" className="text-muted-foreground hover:text-foreground">Log in</Link>
            <Link to="/signup" className="text-muted-foreground hover:text-foreground">Join</Link>
          </nav>
        </div>
        <p className="mx-auto mt-8 max-w-6xl px-5 text-xs text-muted-foreground">© {new Date().getFullYear()} Whisly</p>
      </footer>
    </div>
  );
}

function CardPreview() {
  const bars = [6, 12, 18, 10, 22, 28, 16, 24, 30, 20, 14, 26, 18, 10, 22, 16, 8, 14, 20, 12, 6, 10];
  return (
    <div aria-hidden="true" className="mx-auto w-full max-w-sm rounded-2xl border border-border bg-card p-5 shadow-soft">
      <div className="flex items-center gap-3">
        <img src={listeningImg} alt="" loading="lazy" width={896} height={1120} className="size-10 rounded-full object-cover" />
        <div className="min-w-0 flex-1">
          <p className="text-sm font-medium">Storyteller</p>
          <p className="text-xs text-muted-foreground">Your country · Family</p>
        </div>
        <MoreHorizontal className="size-5 text-muted-foreground" />
      </div>
      <p className="mt-4 font-medium">The song my grandmother hummed</p>
      <p className="mt-1 text-sm text-muted-foreground">A short memory about growing up.</p>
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
