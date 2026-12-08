import { useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Lock, Pause, Play } from "lucide-react";
import { Logo } from "@/components/whisly/Logo";
import { useI18n } from "@/lib/i18n";
import { CATEGORIES, type StoryCategory } from "@/lib/stories";
import { getStoryPreviewUrl } from "@/lib/public-stories.functions";
import type { PublicStory } from "@/lib/public-stories.server";

export const PREVIEW_SECONDS = 30;

export function PublicShell({ children }: { children: React.ReactNode }) {
  const { t } = useI18n();
  return (
    <main className="mx-auto min-h-screen max-w-2xl px-5 pb-14 pt-5">
      <header className="flex items-center justify-between gap-3 border-b border-border pb-4">
        <Link to="/" aria-label="Whisly"><Logo size="sm" /></Link>
        <Link to="/auth" className="rounded-full bg-primary px-4 py-2 text-sm font-medium text-primary-foreground">{t("lpLogin")}</Link>
      </header>
      {children}
      <nav aria-label="Whisly" className="mt-12 flex flex-wrap justify-center gap-x-5 gap-y-2 border-t border-border pt-5 text-sm text-muted-foreground">
        <Link to="/" className="hover:text-foreground">Whisly</Link>
        <Link to="/stories" className="hover:text-foreground">{t("psTitle")}</Link>
        <Link to="/signup" className="hover:text-foreground">{t("lpJoin")}</Link>
        <Link to="/legal" className="hover:text-foreground">{t("legalTitle")}</Link>
      </nav>
    </main>
  );
}

export function CategoryTabs({ active }: { active: StoryCategory | null }) {
  const { t } = useI18n();
  const cls = (on: boolean) => `shrink-0 rounded-full px-4 py-2 text-sm font-medium ${on ? "bg-primary text-primary-foreground" : "bg-secondary text-foreground"}`;
  return (
    <nav className="-mx-5 flex gap-2 overflow-x-auto px-5 py-4" aria-label="Categories">
      <Link to="/stories" className={cls(active === null)}>{t("psAll")}</Link>
      {CATEGORIES.map((c) => (
        <Link key={c} to="/stories/$category" params={{ category: c }} className={cls(active === c)}>{t(c)}</Link>
      ))}
    </nav>
  );
}

export function PreviewPlayer({ storyId }: { storyId: string }) {
  const { t } = useI18n();
  const fetchUrl = useServerFn(getStoryPreviewUrl);
  const audio = useRef<HTMLAudioElement | null>(null);
  const [state, setState] = useState<"idle" | "loading" | "playing" | "paused" | "ended" | "error">("idle");
  const [pos, setPos] = useState(0);

  async function toggle() {
    if (state === "playing") { audio.current?.pause(); setState("paused"); return; }
    if (state === "ended") return;
    if (!audio.current) {
      setState("loading");
      try {
        const { url } = await fetchUrl({ data: { id: storyId } });
        if (!url) throw new Error("no url");
        const el = new Audio(url);
        el.ontimeupdate = () => {
          setPos(el.currentTime);
          if (el.currentTime >= PREVIEW_SECONDS) { el.pause(); el.src = ""; setState("ended"); }
        };
        el.onended = () => setState("ended");
        audio.current = el;
      } catch { setState("error"); return; }
    }
    audio.current.play().then(() => { setState("playing"); window.__lovableEvents?.track?.("project.story_listened", { mode: "preview" }); }).catch(() => setState("error"));
  }

  const pct = Math.min(100, (pos / PREVIEW_SECONDS) * 100);
  return (
    <div className="space-y-2">
      <div className="flex items-center gap-3">
        <button type="button" onClick={toggle} disabled={state === "loading" || state === "ended"} aria-label={t("psPreview")}
          className="grid size-11 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground disabled:opacity-50">
          {state === "playing" ? <Pause className="size-5" /> : state === "ended" ? <Lock className="size-5" /> : <Play className="size-5" />}
        </button>
        <div className="min-w-0 flex-1">
          <div className="h-1.5 overflow-hidden rounded-full bg-secondary"><div className="h-full bg-primary transition-all" style={{ width: `${pct}%` }} /></div>
          <p className="mt-1 text-xs text-muted-foreground" translate="no">0:{String(Math.floor(Math.min(pos, PREVIEW_SECONDS))).padStart(2, "0")} / 0:30</p>
        </div>
      </div>
      {state === "ended" && <p className="text-sm text-foreground">{t("psPreviewEnd")} <Link to="/auth" className="font-medium text-primary underline">{t("lpLogin")}</Link></p>}
      {state === "error" && <p className="text-sm text-destructive">{t("psUnavailable")}</p>}
    </div>
  );
}

export function PublicStoryList({ stories }: { stories: PublicStory[] }) {
  const { t } = useI18n();
  if (!stories.length) return <p className="rounded-2xl border border-border bg-card p-6 text-center text-muted-foreground">{t("psEmpty")}</p>;
  return (
    <ul className="space-y-3">
      {stories.map((s) => (
        <li key={s.id} className="rounded-2xl border border-border bg-card p-4">
          <Link to="/story/$id" params={{ id: s.id }} className="block">
            <h2 className="text-lg font-semibold leading-snug">{s.title}</h2>
            <p className="text-sm text-muted-foreground">{t(s.category as StoryCategory)} · {t("psBy")} {s.author_name}</p>
            {s.description && <p className="mt-2 line-clamp-2 text-[15px]">{s.description}</p>}
          </Link>
          <div className="mt-3"><PreviewPlayer storyId={s.id} /></div>
        </li>
      ))}
    </ul>
  );
}
