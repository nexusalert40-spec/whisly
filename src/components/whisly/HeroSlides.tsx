import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { HERO_LAST_SLIDE_KEY, nextHeroSlide } from "@/lib/hero-rotation";
import p1 from "@/assets/lifestyle/park-friends-1200.webp.asset.json";
import p1Small from "@/assets/lifestyle/park-friends-480.webp.asset.json";
import p1Medium from "@/assets/lifestyle/park-friends-960.webp.asset.json";
import p2 from "@/assets/lifestyle/grass-friends-1200.webp.asset.json";
import p2Small from "@/assets/lifestyle/grass-friends-480.webp.asset.json";
import p2Medium from "@/assets/lifestyle/grass-friends-960.webp.asset.json";
import p3 from "@/assets/lifestyle/umbrella-couple-1200.webp.asset.json";
import p3Small from "@/assets/lifestyle/umbrella-couple-480.webp.asset.json";
import p3Medium from "@/assets/lifestyle/umbrella-couple-960.webp.asset.json";
import p4 from "@/assets/lifestyle/green-eyes-1200.webp.asset.json";
import p4Small from "@/assets/lifestyle/green-eyes-480.webp.asset.json";
import p4Medium from "@/assets/lifestyle/green-eyes-960.webp.asset.json";
import p5 from "@/assets/lifestyle/window-light-1200.webp.asset.json";
import p5Small from "@/assets/lifestyle/window-light-480.webp.asset.json";
import p5Medium from "@/assets/lifestyle/window-light-960.webp.asset.json";
import p6 from "@/assets/lifestyle/lakeside-calm-1200.webp.asset.json";
import p6Small from "@/assets/lifestyle/lakeside-calm-480.webp.asset.json";
import p6Medium from "@/assets/lifestyle/lakeside-calm-960.webp.asset.json";
import p7 from "@/assets/lifestyle/paddle-child-1200.webp.asset.json";
import p7Small from "@/assets/lifestyle/paddle-child-480.webp.asset.json";
import p7Medium from "@/assets/lifestyle/paddle-child-960.webp.asset.json";

const srcset = (small: string, medium: string, large: string) => `${small} 480w, ${medium} 960w, ${large} 1200w`;

export const FIRST_HERO_IMAGE = p1.url;
export const FIRST_HERO_SRCSET = srcset(p1Small.url, p1Medium.url, p1.url);

export const SLIDES = [
  { src: p1.url, srcSet: srcset(p1Small.url, p1Medium.url, p1.url), alt: "photoParkAlt" },
  { src: p2.url, srcSet: srcset(p2Small.url, p2Medium.url, p2.url), alt: "photoGrassAlt" },
  { src: p3.url, srcSet: srcset(p3Small.url, p3Medium.url, p3.url), alt: "photoUmbrellaAlt" },
  { src: p4.url, srcSet: srcset(p4Small.url, p4Medium.url, p4.url), alt: "photoEyesAlt" },
  { src: p5.url, srcSet: srcset(p5Small.url, p5Medium.url, p5.url), alt: "photoWindowAlt" },
  { src: p6.url, srcSet: srcset(p6Small.url, p6Medium.url, p6.url), alt: "photoLakeAlt" },
  { src: p7.url, srcSet: srcset(p7Small.url, p7Medium.url, p7.url), alt: "photoPaddleAlt" },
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
