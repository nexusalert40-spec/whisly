import { Pause, Play } from "lucide-react";
import { useEffect, useState } from "react";
import { SLIDES } from "./HeroSlides";

const SCENES = [
  { kicker: "whisly", line: "Every Voice Has a Story." },
  { kicker: "01 · Record", line: "Tell a true story in your own voice — up to 3 minutes." },
  { kicker: "02 · Listen", line: "Hear real people from your country, in 9 languages." },
  { kicker: "03 · Connect", line: "Like, message and send credit gifts to storytellers." },
  { kicker: "Join free", line: "Listen. Share. Connect." },
];
const MS = 4000;

export function StoryReel() {
  const [i, setI] = useState(0);
  const [playing, setPlaying] = useState(true);
  useEffect(() => {
    if (!playing) return;
    const id = setTimeout(() => setI((v) => (v + 1) % SCENES.length), MS);
    return () => clearTimeout(id);
  }, [i, playing]);
  const scene = SCENES[i] ?? SCENES[0]!;
  const img = SLIDES[i % SLIDES.length] ?? SLIDES[0]!;
  return (
    <section className="mx-auto max-w-6xl px-5 py-16">
      <p className="text-sm font-medium text-primary">Whisly in 20 seconds</p>
      <h2 className="mt-2 text-3xl font-light sm:text-4xl">What is Whisly?</h2>
      <div className="relative mt-8 aspect-[9/12] overflow-hidden rounded-3xl bg-foreground sm:aspect-video">
        <img key={img.src} src={img.src} alt="" loading="lazy" className="motion-anim absolute inset-0 h-full w-full object-cover opacity-60"
          style={{ animation: `kenburns ${MS}ms linear forwards`, animationPlayState: playing ? "running" : "paused" }} />
        <div className="absolute inset-0 bg-gradient-to-t from-foreground/90 via-foreground/40 to-primary/30" />
        <div className="absolute inset-x-0 top-0 flex gap-1 p-3">
          {SCENES.map((_, n) => (
            <span key={n} className="h-1 flex-1 overflow-hidden rounded-full bg-background/30">
              <span key={n === i ? `a${i}` : n} className="motion-anim block h-full origin-left bg-background"
                style={n < i ? { transform: "scaleX(1)" } : n === i ? { animation: `reel-progress ${MS}ms linear forwards`, animationPlayState: playing ? "running" : "paused" } : { transform: "scaleX(0)" }} />
            </span>
          ))}
        </div>
        <div key={i} className="motion-anim absolute inset-x-0 bottom-0 p-6 text-background sm:p-12"
          style={{ animation: `reel-in ${MS}ms ease-in-out forwards`, animationPlayState: playing ? "running" : "paused" }}>
          <p className="text-sm uppercase tracking-[0.25em] opacity-80">{scene.kicker}</p>
          <p className="mt-3 max-w-2xl text-3xl font-light leading-tight sm:text-5xl">{scene.line}</p>
        </div>
        <button type="button" onClick={() => setPlaying((p) => !p)} aria-label={playing ? "Pause" : "Play"}
          className="absolute bottom-4 end-4 grid size-11 place-items-center rounded-full bg-background/20 text-background backdrop-blur">
          <span aria-hidden>{playing ? <Pause className="size-5" /> : <Play className="size-5" />}</span>
        </button>
      </div>
    </section>
  );
}
