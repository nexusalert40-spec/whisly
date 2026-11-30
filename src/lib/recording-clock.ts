import { MAX_RECORDING_SECONDS } from "./plans";

export function recordingSeconds(startedAt: number, now: number) {
  return Math.min(MAX_RECORDING_SECONDS, Math.max(0, Math.floor((now - startedAt) / 1000)));
}