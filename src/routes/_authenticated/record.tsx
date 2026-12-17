import { useI18n } from "@/lib/i18n";
import { HelpButton } from "@/components/whisly/HelpButton";
import { CATEGORIES } from "@/lib/stories";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { useEffect, useRef, useState } from "react";
import { ArrowLeft, Clock, FileText, Loader2, Mic, Play, Pause, RotateCw, Send, Square, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Logo } from "@/components/whisly/Logo";
import { fmt } from "@/components/whisly/AudioPlayer";
import { useProfile } from "@/hooks/use-profile";
import { MAX_RECORDING_SECONDS } from "@/lib/plans";
import { supabase } from "@/integrations/supabase/client";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { recordingSeconds } from "@/lib/recording-clock";
import { useVoiceLevels } from "@/hooks/use-voice-levels";

export const Route = createFileRoute("/_authenticated/record")({
  head: () => ({
    meta: [
      { title: "Create your voice — Whisly" },
      { name: "description", content: "Record a voice story up to three minutes long." },
      { property: "og:title", content: "Create your voice — Whisly" },
      { property: "og:description", content: "Record a voice story up to three minutes long." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: RecordPage,
});

type Phase = "idle" | "recording" | "recorded";
const CATS = CATEGORIES;

function pickMime() {
  const types = ["audio/webm;codecs=opus", "audio/webm", "audio/mp4", "audio/ogg"];
  return types.find((type) => typeof MediaRecorder !== "undefined" && MediaRecorder.isTypeSupported(type)) ?? "";
}

function RecordPage() {
  const { data: profile } = useProfile();
  const { t } = useI18n();
  const tr = t;
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [isPublic, setIsPublic] = useState(false);
  const [category, setCategory] = useState<(typeof CATS)[number]>("life");
  const [phase, setPhase] = useState<Phase>("idle");
  const [seconds, setSeconds] = useState(0);
  const [blob, setBlob] = useState<Blob | null>(null);
  const [url, setUrl] = useState<string>();
  const [playing, setPlaying] = useState(false);
  const [playPos, setPlayPos] = useState<number | null>(null);
  const [publishing, setPublishing] = useState(false);
  const rec = useRef<MediaRecorder | null>(null);
  const chunks = useRef<Blob[]>([]);
  const timer = useRef<number | null>(null);
  const startedAt = useRef(0);
  const audio = useRef<HTMLAudioElement>(null);
  const mounted = useRef(false);
  const starting = useRef(false);
  const voice = useVoiceLevels();

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      const recorder = rec.current;
      if (recorder) {
        recorder.ondataavailable = null;
        recorder.onstop = null;
        if (recorder.state !== "inactive") recorder.stop();
      }
      cleanup();
    };
  }, []);
  useEffect(() => () => { if (url) URL.revokeObjectURL(url); }, [url]);

  function cleanup() {
    if (timer.current) window.clearInterval(timer.current);
    timer.current = null;
    rec.current?.stream.getTracks().forEach((track) => track.stop());
    voice.stopMicrophone();
  }

  async function start() {
    if (!mounted.current || starting.current || rec.current?.state === "recording") return;
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") {
      toast.error(tr("rcUnsupported"));
      return;
    }
    if (audio.current && !audio.current.paused) audio.current.pause();
    voice.stop();
    setPlaying(false);
    setPlayPos(null);
    starting.current = true;
    let acquired: MediaStream | undefined;
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      acquired = stream;
      if (!mounted.current) { stream.getTracks().forEach((track) => track.stop()); return; }
      const mime = pickMime();
      const recorder = new MediaRecorder(stream, mime ? { mimeType: mime } : undefined);
      chunks.current = [];
      recorder.ondataavailable = (event) => event.data.size && chunks.current.push(event.data);
      recorder.onstop = () => {
        setSeconds(recordingSeconds(startedAt.current, performance.now()));
        const recorded = new Blob(chunks.current, { type: recorder.mimeType || "audio/webm" });
        setBlob(recorded);
        setUrl(URL.createObjectURL(recorded));
        setPhase("recorded");
        cleanup();
      };
      rec.current = recorder;
      recorder.start(250);
      startedAt.current = performance.now();
      setSeconds(0);
      setPhase("recording");
      voice.monitorStream(stream);
      timer.current = window.setInterval(() => {
        const elapsed = recordingSeconds(startedAt.current, performance.now());
        setSeconds(elapsed);
        if (elapsed >= MAX_RECORDING_SECONDS && recorder.state === "recording") {
          recorder.stop();
          toast(tr("recordLimitReached"));
        }
      }, 250);
    } catch {
      acquired?.getTracks().forEach((track) => track.stop());
      voice.stopMicrophone();
      toast.error(tr("rcMicDenied"));
    } finally {
      starting.current = false;
    }
  }

  function stop() {
    if (rec.current?.state === "recording") rec.current.stop();
  }

  function reset() {
    if (audio.current && !audio.current.paused) audio.current.pause();
    voice.stop();
    setPlaying(false);
    setBlob(null);
    setUrl(undefined);
    setSeconds(0);
    setPlayPos(null);
    setPhase("idle");
  }

  function togglePlay() {
    const element = audio.current;
    if (!element) return;
    if (playing) {
      element.pause();
      voice.stop();
    } else {
      voice.monitorAudio(element);
      element.play().then(() => setPlaying(true)).catch(() => {
        voice.stop();
        toast.error(tr("rcCantPlay"));
      });
    }
  }

  async function publish() {
    if (!profile || !blob) { toast.error(tr("rcFirst")); return; }
    const storyTitle = title.trim();
    if (storyTitle.length < 2 || storyTitle.length > 120) { toast.error(tr("rcTitleLen")); return; }
    if (seconds < 2) { toast.error(tr("rcShort")); return; }
    if (!window.confirm(tr("publishConfirm"))) return;
    setPublishing(true);
    try {
      const ext = blob.type.includes("mp4") ? "m4a" : blob.type.includes("ogg") ? "ogg" : "webm";
      const path = `${profile.id}/${crypto.randomUUID()}.${ext}`;
      const uploaded = await supabase.storage.from("audio").upload(path, blob, { contentType: blob.type });
      if (uploaded.error) throw uploaded.error;
      const { error } = await supabase.from("stories").insert({
        user_id: profile.id,
        title: storyTitle,
        audio_url: path,
        category,
        description: description.trim().slice(0, 500),
        is_public: isPublic,
        duration_seconds: Math.min(seconds, MAX_RECORDING_SECONDS),
      });
      if (error) {
        await supabase.storage.from("audio").remove([path]);
        throw error;
      }
      toast.success(tr("rcLive"));
      qc.invalidateQueries({ queryKey: ["feed"] });
      navigate({ to: "/feed" });
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Publishing failed");
      setPublishing(false);
    }
  }

  const recording = phase === "recording";
  const shown = playPos ?? seconds;
  const pct = Math.min(100, (shown / MAX_RECORDING_SECONDS) * 100);
  const centralAction = recording ? stop : phase === "recorded" ? togglePlay : start;
  const centralLabel = recording ? tr("rcStop") : phase === "recorded" ? (playing ? tr("rcPause") : tr("rcPlay")) : tr("rcRecord");

  return (
    <main className="mx-auto min-h-screen max-w-md px-5 pb-10 pt-5">
      <header className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link to="/feed" aria-label={tr("back")} className="text-primary"><ArrowLeft className="size-7" /></Link>
          <Logo />
        </div>
        <HelpButton topic="Record" />
      </header>

      <h1 className="mt-6 text-center text-4xl font-bold">{tr("rcCreate")}</h1>
      <p className="mt-1 text-center text-lg text-muted-foreground">{tr("rcShare")}</p>

      <label className="mt-6 flex items-center gap-3 rounded-3xl bg-card px-4 py-4 shadow-soft">
        <FileText className="size-6 text-secondary-foreground" />
        <input value={title} maxLength={120} onChange={(event) => setTitle(event.target.value)} placeholder={tr("rcTitlePh")} className="min-w-0 flex-1 bg-transparent text-[15px] outline-none placeholder:text-muted-foreground" />
      </label>

      <div className="mt-4 flex flex-wrap justify-center gap-2">
        {CATS.map((item) => (
          <Button key={item} onClick={() => setCategory(item)} className={cn("rounded-full px-4 py-2 text-sm font-medium transition hover:-translate-y-0.5", category === item ? "bg-primary text-primary-foreground" : "bg-secondary text-foreground")}>
            {t(item)}
          </Button>
        ))}
      </div>
      <textarea value={description} maxLength={500} rows={2} onChange={(event) => setDescription(event.target.value)} placeholder={tr("rcDescPh")} className="mt-3 w-full resize-none rounded-2xl border border-border bg-card px-4 py-3 text-[15px] outline-hidden placeholder:text-muted-foreground" />
      <label className="mt-3 flex items-start gap-3 rounded-2xl border border-border bg-card px-4 py-3 text-sm">
        <input type="checkbox" checked={isPublic} onChange={(event) => setIsPublic(event.target.checked)} className="mt-0.5 size-4 shrink-0 accent-primary" />
        <span className="min-w-0">{tr("rcPublic")}</span>
      </label>

      <section className="recorder-scene mt-6" aria-label={tr("rcCreate")}>
        <div className="recorder-frame px-3 py-6 sm:px-5">
          <div className="recorder-content">
            <div className="flex items-center justify-center gap-2">
              <VoiceBars values={voice.levels} className="bg-brand-pink/70" />
              <Button onClick={centralAction} aria-label={centralLabel} className="recorder-mic relative flex size-32 shrink-0 items-center justify-center rounded-full bg-accent/60 hover:bg-accent/60">
                <span className={cn("absolute inset-3 rounded-full bg-gradient-orb shadow-glow", recording && "animate-pulse")} />
                <span className="relative text-primary-foreground" aria-hidden="true">
                  {recording ? <Square className="size-11" fill="currentColor" /> : phase === "recorded" ? (playing ? <Pause className="size-12" fill="currentColor" /> : <Play className="ms-1 size-12" fill="currentColor" />) : <Mic className="size-14" />}
                </span>
              </Button>
              <VoiceBars values={[...voice.levels].reverse()} className="bg-brand-blue/70" />
            </div>

            <p className="mt-4 text-center font-medium text-muted-foreground">
              <span>{phase === "idle" ? tr("rcTap") : recording ? tr("rcRecording") : tr("rcReady")}</span>
            </p>

            <div className="mt-5 flex items-center justify-center gap-3 text-xl font-semibold">
              <Clock className="size-6" aria-hidden="true" />
              <span translate="no" className="notranslate tabular-nums" dir="ltr" role="timer" aria-label={tr("rcDuration")}>{fmt(shown).padStart(5, "0")} / {fmt(MAX_RECORDING_SECONDS).padStart(5, "0")}</span>
            </div>
            <div className="relative mx-2 mt-4 h-2 rounded-full bg-accent">
              <div className="h-2 rounded-full bg-gradient-cta" style={{ width: `${pct}%` }} />
              <span className="absolute top-1/2 size-5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary" style={{ left: `${pct}%` }} />
            </div>

            <audio
              ref={audio}
              src={url}
              onTimeUpdate={(event) => setPlayPos(Math.floor(event.currentTarget.currentTime))}
              onEnded={() => { setPlaying(false); setPlayPos(null); voice.stop(); }}
              onPause={() => { setPlaying(false); voice.stop(); }}
            />

            <div className="mx-auto mt-6 max-w-xs space-y-3">
              <Button onClick={recording ? stop : start} disabled={phase === "recorded"} className="flex h-14 w-full items-center justify-center gap-3 rounded-full bg-gradient-cta text-xl font-semibold text-primary-foreground shadow-glow disabled:opacity-50">
                <span aria-hidden="true">{recording ? <Square className="size-6" fill="currentColor" /> : <Mic className="size-6" />}</span>
                <span>{recording ? tr("rcStop") : tr("rcRecord")}</span>
              </Button>
              <Button onClick={togglePlay} disabled={!url} className="flex h-14 w-full items-center justify-center gap-3 rounded-full bg-secondary text-xl font-semibold text-secondary-foreground disabled:opacity-50">
                <span aria-hidden="true">{playing ? <Pause className="size-6" fill="currentColor" /> : <Play className="size-6" fill="currentColor" />}</span>
                <span>{playing ? tr("rcPause") : tr("rcPlay")}</span>
              </Button>
            </div>
          </div>
        </div>
      </section>

      <div className="mt-3 grid grid-cols-2 gap-3">
        <Button onClick={reset} disabled={phase !== "recorded" || publishing} className="flex h-14 items-center justify-center gap-3 rounded-full bg-secondary text-lg font-semibold text-secondary-foreground disabled:opacity-50">
          <Trash2 className="size-6" /> <span>{tr("delete")}</span>
        </Button>
        <Button onClick={() => { reset(); setTimeout(start, 50); }} disabled={phase !== "recorded" || publishing} className="flex h-14 items-center justify-center gap-3 rounded-full bg-secondary text-lg font-semibold text-secondary-foreground disabled:opacity-50">
          <RotateCw className="size-6" /> <span>{tr("rcRerecord")}</span>
        </Button>
      </div>
      <Button onClick={publish} disabled={phase !== "recorded" || publishing} className="mt-4 flex h-15 w-full items-center justify-center gap-3 rounded-full bg-gradient-brand text-xl font-semibold text-primary-foreground shadow-glow disabled:opacity-50">
        <span aria-hidden="true">{publishing ? <Loader2 className="size-6 animate-spin" /> : <Send className="size-6" />}</span>
        <span>{tr("rcPublish")}</span>
      </Button>
      <p className="mt-3 text-center text-xs leading-5 text-muted-foreground">{tr("publishNotice")}</p>
    </main>
  );
}

function VoiceBars({ values, className }: { values: number[]; className: string }) {
  return (
    <div className="flex h-28 items-center gap-1" aria-hidden="true">
      {values.map((value, index) => (
        <span key={index} className={cn("voice-bar w-1.5 rounded-full", className)} style={{ height: `${Math.max(12, value * 100)}%` }} />
      ))}
    </div>
  );
}
