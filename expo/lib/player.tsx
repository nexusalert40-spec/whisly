import { createContext, type ReactNode, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";

import { getStoryAudio, recordStoryPlay } from "./api.gen";
import { audio } from "./audio";

type Now = { id: string | null; playing: boolean; loading: boolean; failed: boolean; seconds: number; length: number };
type Controls = { available: boolean; toggle: (id: string) => void; seek: (part: number) => void; stop: () => void };

const idle: Now = { id: null, playing: false, loading: false, failed: false, seconds: 0, length: 0 };
const NowContext = createContext<Now>(idle);
const ControlsContext = createContext<Controls>({ available: false, toggle: () => {}, seek: () => {}, stop: () => {} });

/** What the one player is doing, for the story with this id; every other story reads as at rest. */
export function useStoryPlayback(id: string): Now {
  const now = useContext(NowContext);
  return now.id === id ? now : idle;
}

export function usePlayerControls(): Controls {
  return useContext(ControlsContext);
}

function Sound({ sound, children }: { sound: NonNullable<typeof audio>; children: ReactNode }) {
  // One player for the whole app: starting a story always replaces the one before it.
  const player = sound.useAudioPlayer(null);
  const status = sound.useAudioPlayerStatus(player);
  const [id, setId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(false);
  const current = useRef<string | null>(null);

  useEffect(() => {
    // Stories are spoken word: they should be heard even when the phone's ringer is off.
    void sound.setAudioModeAsync({ playsInSilentMode: true });
  }, [sound]);

  const toggle = useCallback(
    (next: string) => {
      if (current.current === next) {
        if (player.playing) player.pause();
        else {
          if (player.duration > 0 && player.currentTime >= player.duration - 0.25) void player.seekTo(0);
          player.play();
        }
        return;
      }
      current.current = next;
      setId(next);
      setLoading(true);
      setFailed(false);
      player.pause();
      getStoryAudio({ id: next })
        .then(({ url }) => {
          if (current.current !== next) return;
          player.replace({ uri: url });
          player.play();
          setLoading(false);
          void recordStoryPlay({ id: next }).catch(() => {});
        })
        .catch(() => {
          if (current.current !== next) return;
          current.current = null;
          setLoading(false);
          setFailed(true);
        });
    },
    [player],
  );

  const seek = useCallback(
    (part: number) => {
      if (player.duration > 0) void player.seekTo(part * player.duration);
    },
    [player],
  );

  const stop = useCallback(() => {
    current.current = null;
    player.pause();
    setId(null);
    setLoading(false);
  }, [player]);

  const controls = useMemo(() => ({ available: true, toggle, seek, stop }), [toggle, seek, stop]);
  const now = useMemo<Now>(
    () => ({ id, playing: status.playing && !loading, loading, failed, seconds: loading ? 0 : status.currentTime, length: loading ? 0 : status.duration }),
    [id, loading, failed, status.playing, status.currentTime, status.duration],
  );

  return (
    <ControlsContext.Provider value={controls}>
      <NowContext.Provider value={now}>{children}</NowContext.Provider>
    </ControlsContext.Provider>
  );
}

/** Mounted once around the app, so only one story is ever heard at a time. */
export function PlayerProvider({ children }: { children: ReactNode }) {
  return audio ? <Sound sound={audio}>{children}</Sound> : <>{children}</>;
}
