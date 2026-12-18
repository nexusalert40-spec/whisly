/** Minutes and seconds as people say them: 2:26. */
export function clock(seconds: number): string {
  const whole = Math.max(0, Math.floor(seconds));
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, "0")}`;
}

/** Bar heights (0.25 to 1) for a story's voice strip, the same every time for the same story. */
export function voiceStrip(id: string, bars: number): number[] {
  let seed = 0;
  for (let i = 0; i < id.length; i++) seed = (seed * 31 + id.charCodeAt(i)) >>> 0;
  return Array.from({ length: bars }, (_, i) => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    const swell = 0.55 + 0.45 * Math.sin((i / bars) * Math.PI * 3);
    return 0.25 + 0.75 * (seed / 0xffffffff) * swell;
  });
}

/** How far through a story a tap on its strip lands, between 0 and 1. */
export function stripPosition(x: number, width: number): number {
  if (!(width > 0)) return 0;
  return Math.min(1, Math.max(0, x / width));
}
