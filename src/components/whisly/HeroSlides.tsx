import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { HERO_LAST_SLIDE_KEY, nextHeroSlide } from "@/lib/hero-rotation";
import s1 from "@/assets/lifestyle/friends-1-1200.webp.asset.json";
import s1Small from "@/assets/lifestyle/friends-1-480.webp.asset.json";
import s1Medium from "@/assets/lifestyle/friends-1-960.webp.asset.json";
import s2 from "@/assets/lifestyle/friends-2-1200.webp.asset.json";
import s2Small from "@/assets/lifestyle/friends-2-480.webp.asset.json";
import s2Medium from "@/assets/lifestyle/friends-2-960.webp.asset.json";
import s3 from "@/assets/lifestyle/friends-3-1200.webp.asset.json";
import s3Small from "@/assets/lifestyle/friends-3-480.webp.asset.json";
import s3Medium from "@/assets/lifestyle/friends-3-960.webp.asset.json";
import s4 from "@/assets/lifestyle/friends-sunset-1200.webp.asset.json";
import s4Small from "@/assets/lifestyle/friends-sunset-480.webp.asset.json";
import s4Medium from "@/assets/lifestyle/friends-sunset-960.webp.asset.json";

import m1 from "@/assets/lifestyle/moment-1-1200.webp.asset.json";
import m1Small from "@/assets/lifestyle/moment-1-480.webp.asset.json";
import m1Medium from "@/assets/lifestyle/moment-1-960.webp.asset.json";
import m2 from "@/assets/lifestyle/moment-2-1200.webp.asset.json";
import m2Small from "@/assets/lifestyle/moment-2-480.webp.asset.json";
import m2Medium from "@/assets/lifestyle/moment-2-960.webp.asset.json";
import m3 from "@/assets/lifestyle/moment-3-1200.webp.asset.json";
import m3Small from "@/assets/lifestyle/moment-3-480.webp.asset.json";
import m3Medium from "@/assets/lifestyle/moment-3-960.webp.asset.json";
import m4 from "@/assets/lifestyle/moment-4-1200.webp.asset.json";
import m4Small from "@/assets/lifestyle/moment-4-480.webp.asset.json";
import m4Medium from "@/assets/lifestyle/moment-4-960.webp.asset.json";
import m5 from "@/assets/lifestyle/moment-5-1200.webp.asset.json";
import m5Small from "@/assets/lifestyle/moment-5-480.webp.asset.json";
import m5Medium from "@/assets/lifestyle/moment-5-960.webp.asset.json";
import m6 from "@/assets/lifestyle/moment-6-1200.webp.asset.json";
import m6Small from "@/assets/lifestyle/moment-6-480.webp.asset.json";
import m6Medium from "@/assets/lifestyle/moment-6-960.webp.asset.json";
import m7 from "@/assets/lifestyle/moment-7-1200.webp.asset.json";
import m7Small from "@/assets/lifestyle/moment-7-480.webp.asset.json";
import m7Medium from "@/assets/lifestyle/moment-7-960.webp.asset.json";
import m8 from "@/assets/lifestyle/moment-8-1200.webp.asset.json";
import m8Small from "@/assets/lifestyle/moment-8-480.webp.asset.json";
import m8Medium from "@/assets/lifestyle/moment-8-960.webp.asset.json";
import m9 from "@/assets/lifestyle/moment-9-1200.webp.asset.json";
import m9Small from "@/assets/lifestyle/moment-9-480.webp.asset.json";
import m9Medium from "@/assets/lifestyle/moment-9-960.webp.asset.json";
import m10 from "@/assets/lifestyle/moment-10-1200.webp.asset.json";
import m10Small from "@/assets/lifestyle/moment-10-480.webp.asset.json";
import m10Medium from "@/assets/lifestyle/moment-10-960.webp.asset.json";

const srcset = (small: string, medium: string, large: string) => `${small} 480w, ${medium} 960w, ${large} 1200w`;
const s1Srcset = srcset(s1Small.url, s1Medium.url, s1.url);

export const FIRST_HERO_IMAGE = s1.url;
export const FIRST_HERO_SRCSET = s1Srcset;

export const SLIDES = [
  { src: s1.url, srcSet: s1Srcset, alt: "naturalFriendsAlt" },
  { src: s2.url, srcSet: srcset(s2Small.url, s2Medium.url, s2.url), alt: "naturalLaughAlt" },
  { src: s3.url, srcSet: srcset(s3Small.url, s3Medium.url, s3.url), alt: "naturalOutdoorAlt" },
  { src: s4.url, srcSet: srcset(s4Small.url, s4Medium.url, s4.url), alt: "naturalTogetherAlt" },
  { src: m1.url, srcSet: srcset(m1Small.url, m1Medium.url, m1.url), alt: "moment1Alt" },
  { src: m2.url, srcSet: srcset(m2Small.url, m2Medium.url, m2.url), alt: "moment2Alt" },
  { src: m3.url, srcSet: srcset(m3Small.url, m3Medium.url, m3.url), alt: "moment3Alt" },
  { src: m4.url, srcSet: srcset(m4Small.url, m4Medium.url, m4.url), alt: "moment4Alt" },
  { src: m5.url, srcSet: srcset(m5Small.url, m5Medium.url, m5.url), alt: "moment5Alt" },
  { src: m6.url, srcSet: srcset(m6Small.url, m6Medium.url, m6.url), alt: "moment6Alt" },
  { src: m7.url, srcSet: srcset(m7Small.url, m7Medium.url, m7.url), alt: "moment7Alt" },
  { src: m8.url, srcSet: srcset(m8Small.url, m8Medium.url, m8.url), alt: "moment8Alt" },
  { src: m9.url, srcSet: srcset(m9Small.url, m9Medium.url, m9.url), alt: "moment9Alt" },
  { src: m10.url, srcSet: srcset(m10Small.url, m10Medium.url, m10.url), alt: "moment10Alt" },
] as const;

export function HeroSlides() {
  const { t } = useI18n();
  const [playing, setPlaying] = useState(false);
  const rotationStarted = useRef(false);
  // Keep only the outgoing and incoming photographs mounted. This preserves the
  // crossfade without downloading the whole slideshow during the first paint.
  const [{ active, previous }, setSlide] = useState<{ active: number; previous: number | null }>({ active: 0, previous: null });

  useEffect(() => {
    if (rotationStarted.current) return;
    rotationStarted.current = true;
    let lastSlide: number | null = null;
    try {
      const saved = window.localStorage.getItem(HERO_LAST_SLIDE_KEY);
      lastSlide = saved === null ? null : Number(saved);
    } catch {
      // Storage can be unavailable in privacy-restricted browsers.
    }
    const next = nextHeroSlide(lastSlide, SLIDES.length);
    setSlide((current) => current.active === next ? current : { active: next, previous: current.active });
    try {
      window.localStorage.setItem(HERO_LAST_SLIDE_KEY, String(next));
    } catch {
      // Rotation still works for this visit when the choice cannot be saved.
    }
  }, []);

  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    setPlaying(!preference.matches);
    const update = () => setPlaying(!preference.matches);
    preference.addEventListener("change", update);
    return () => preference.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    if (!playing) return;
    const id = setInterval(() => {
      setSlide(({ active }) => ({ active: (active + 1) % SLIDES.length, previous: active }));
    }, 5000);
    return () => clearInterval(id);
  }, [playing]);

  const selectSlide = (next: number) => {
    setPlaying(false);
    setSlide(({ active }) => ({ active: next, previous: active }));
  };

  return (
    <div className="absolute inset-0 overflow-hidden">
      {SLIDES.map((s, i) => {
        if (i !== active && i !== previous) return null;
        return (
          <img
            key={s.src}
            src={s.src}
            srcSet={s.srcSet}
            sizes="100vw"
            alt={i === active ? t(s.alt) : ""}
            aria-hidden={i !== active}
            width={1920}
            height={832}
            loading={i === 0 ? "eager" : "lazy"}
            fetchPriority={i === 0 ? "high" : "auto"}
            decoding="async"
            className={`motion-anim absolute inset-0 h-full w-full object-cover brightness-110 saturate-110 transition-opacity duration-[1500ms] ${i === active ? "opacity-100" : "opacity-0"}`}
            style={i === active && playing ? { animation: "kenburns 6s ease-out forwards" } : undefined}
          />
        );
      })}
      <div className="absolute inset-x-2 bottom-2 z-10 mx-auto flex max-w-2xl items-center justify-center gap-1 sm:gap-2">
        {SLIDES.map((_, i) => (
          <button key={i} type="button" aria-label={`${t("naturalPhoto")} ${i + 1}`} aria-current={i === active ? "true" : undefined} onClick={() => selectSlide(i)}
            className="flex size-4 items-center justify-center rounded-full bg-foreground/30 sm:size-8">
            <span className={`h-1.5 rounded-full transition-all ${i === active ? "w-3 bg-background sm:w-6" : "w-1.5 bg-background/50"}`} />
          </button>
        ))}
        <button type="button" aria-label={t(playing ? "rcPause" : "rcPlay")} onClick={() => setPlaying((value) => !value)} className="flex size-8 items-center justify-center rounded-full bg-foreground/50 text-background">
          {playing ? <Pause className="size-4" aria-hidden="true" /> : <Play className="size-4" aria-hidden="true" />}
        </button>
      </div>
    </div>
  );
}
