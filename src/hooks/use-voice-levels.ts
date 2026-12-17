import { useCallback, useEffect, useRef, useState } from "react";

export const VOICE_BAR_COUNT = 7;
const IDLE_LEVELS = Array.from({ length: VOICE_BAR_COUNT }, (_, index) => 0.2 + (index % 4) * 0.1);

/** Convert analyser frequency data into a compact, bounded waveform. */
export function frequencyLevels(data: Uint8Array, count = VOICE_BAR_COUNT) {
  if (!data.length) return [...IDLE_LEVELS];
  const usableBins = Math.max(1, Math.min(data.length, 28));
  return Array.from({ length: count }, (_, index) => {
    const start = Math.floor((index / count) * usableBins);
    const end = Math.max(start + 1, Math.floor(((index + 1) / count) * usableBins));
    let peak = 0;
    for (let bin = start; bin < end; bin += 1) peak = Math.max(peak, data[bin] ?? 0);
    return Math.min(1, 0.14 + (peak / 255) * 0.86);
  });
}

/** One audio context per recorder, with live levels for microphone input or local playback. */
export function useVoiceLevels() {
  const [levels, setLevels] = useState<number[]>(IDLE_LEVELS);
  const context = useRef<AudioContext | null>(null);
  const micSource = useRef<MediaStreamAudioSourceNode | null>(null);
  const mediaSource = useRef<MediaElementAudioSourceNode | null>(null);
  const analyser = useRef<AnalyserNode | null>(null);
  const frame = useRef<number | null>(null);

  const stop = useCallback(() => {
    if (frame.current !== null) cancelAnimationFrame(frame.current);
    frame.current = null;
    analyser.current?.disconnect();
    analyser.current = null;
    setLevels(IDLE_LEVELS);
  }, []);

  const ensureContext = useCallback(() => {
    if (!context.current) context.current = new AudioContext();
    if (context.current.state === "suspended") void context.current.resume();
    return context.current;
  }, []);

  const monitor = useCallback((next: AnalyserNode) => {
    if (frame.current !== null) cancelAnimationFrame(frame.current);
    analyser.current?.disconnect();
    analyser.current = next;
    next.fftSize = 64;
    next.smoothingTimeConstant = 0.72;
    const data = new Uint8Array(next.frequencyBinCount);
    let lastPaint = 0;
    const paint = (time: number) => {
      if (analyser.current !== next) return;
      if (time - lastPaint >= 45) {
        next.getByteFrequencyData(data);
        setLevels(frequencyLevels(data));
        lastPaint = time;
      }
      frame.current = requestAnimationFrame(paint);
    };
    frame.current = requestAnimationFrame(paint);
  }, []);

  const monitorStream = useCallback((stream: MediaStream) => {
    try {
      const ctx = ensureContext();
      micSource.current?.disconnect();
      micSource.current = ctx.createMediaStreamSource(stream);
      const next = ctx.createAnalyser();
      micSource.current.connect(next);
      monitor(next);
    } catch {
      stop();
    }
  }, [ensureContext, monitor, stop]);

  const monitorAudio = useCallback((element: HTMLAudioElement) => {
    try {
      const ctx = ensureContext();
      if (!mediaSource.current) {
        mediaSource.current = ctx.createMediaElementSource(element);
        mediaSource.current.connect(ctx.destination);
      }
      const next = ctx.createAnalyser();
      mediaSource.current.connect(next);
      monitor(next);
    } catch {
      stop();
    }
  }, [ensureContext, monitor, stop]);

  const stopMicrophone = useCallback(() => {
    micSource.current?.disconnect();
    micSource.current = null;
    stop();
  }, [stop]);

  useEffect(() => () => {
    if (frame.current !== null) cancelAnimationFrame(frame.current);
    micSource.current?.disconnect();
    mediaSource.current?.disconnect();
    if (context.current && context.current.state !== "closed") void context.current.close();
  }, []);

  return { levels, monitorStream, monitorAudio, stopMicrophone, stop };
}
