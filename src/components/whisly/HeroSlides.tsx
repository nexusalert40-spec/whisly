import { useEffect, useState } from "react";
import s1 from "@/assets/hero-slide-1.jpg?format=webp&quality=80";
import s2 from "@/assets/hero-slide-2.jpg?format=webp&quality=80";
import s3 from "@/assets/hero-slide-3.jpg?format=webp&quality=80";
import s4 from "@/assets/hero-slide-4.jpg?format=webp&quality=80";
import s1Srcset from "@/assets/hero-slide-1.jpg?w=480;960;1440;1920&format=webp&quality=80&as=srcset";
import s2Srcset from "@/assets/hero-slide-2.jpg?w=480;960;1440;1920&format=webp&quality=80&as=srcset";
import s3Srcset from "@/assets/hero-slide-3.jpg?w=480;960;1440;1920&format=webp&quality=80&as=srcset";
import s4Srcset from "@/assets/hero-slide-4.jpg?w=480;960;1440;1920&format=webp&quality=80&as=srcset";

export const FIRST_HERO_IMAGE = s1;
export const FIRST_HERO_SRCSET = s1Srcset;

export const SLIDES = [
  { src: s1, srcSet: s1Srcset, alt: "Friends from different backgrounds laughing together on a rooftop" },
  { src: s2, srcSet: s2Srcset, alt: "Two friends sharing headphones and listening to a story in a park" },
  { src: s3, srcSet: s3Srcset, alt: "Friends laughing in a café while one records a voice story" },
  { src: s4, srcSet: s4Srcset, alt: "A diverse group of friends celebrating together at sunset" },
];

export function HeroSlides() {
  // Keep only the outgoing and incoming photographs mounted. This preserves the
  // crossfade without downloading the whole slideshow during the first paint.
  const [{ active, previous }, setSlide] = useState<{ active: number; previous: number | null }>({ active: 0, previous: null });

  useEffect(() => {
    const id = setInterval(() => {
      setSlide(({ active }) => ({ active: (active + 1) % SLIDES.length, previous: active }));
    }, 5000);
    return () => clearInterval(id);
  }, []);

  const selectSlide = (next: number) => {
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
            alt={i === active ? s.alt : ""}
            aria-hidden={i !== active}
            width={1920}
            height={832}
            loading={i === 0 ? "eager" : "lazy"}
            fetchPriority={i === 0 ? "high" : "auto"}
            decoding="async"
            className={`motion-anim absolute inset-0 h-full w-full object-cover transition-opacity duration-[1500ms] ${i === active ? "opacity-100" : "opacity-0"}`}
            style={i === active ? { animation: "kenburns 6s ease-out forwards" } : undefined}
          />
        );
      })}
      <div className="absolute inset-x-0 top-4 z-10 flex justify-center gap-2">
        {SLIDES.map((_, i) => (
          <button key={i} type="button" aria-label={`Photo ${i + 1}`} onClick={() => selectSlide(i)}
            className={`h-1.5 rounded-full transition-all ${i === active ? "w-6 bg-background" : "w-1.5 bg-background/50"}`} />
        ))}
      </div>
    </div>
  );
}
