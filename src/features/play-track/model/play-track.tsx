"use client";

import { createContext, useCallback, useContext, useMemo, useRef, useState, type ReactNode } from "react";

type PlayableTrack = {
  id: string;
  title: string;
  artist: string;
  audioUrl: string;
  cover?: string;
  waveformUrl?: string;
};

type PlaybackStatus = "idle" | "loading" | "playing" | "paused" | "ended" | "error";

type Playback = {
  track: PlayableTrack | null;
  status: PlaybackStatus;
  toggle: (track: PlayableTrack, opener?: HTMLButtonElement) => void;
  stop: () => void;
};

const PlaybackContext = createContext<Playback | null>(null);
type Timeline = { position: number; duration: number };
const emptyTimeline: Timeline = { position: 0, duration: 0 };
const TimelineContext = createContext<(Timeline & { seek: (position: number) => void }) | null>(null);

export function PlaybackProvider({ children }: { children: ReactNode }) {
  const audio = useRef<HTMLAudioElement>(null);
  const current = useRef<PlayableTrack | null>(null);
  const trigger = useRef<HTMLButtonElement | null>(null);
  const [track, setTrack] = useState<PlayableTrack | null>(null);
  const [status, setStatus] = useState<PlaybackStatus>("idle");
  const [timeline, setTimeline] = useState(emptyTimeline);

  const update = useCallback((status: PlaybackStatus) => {
    if (current.current) setStatus(status);
  }, []);

  function syncTimeline(element: HTMLAudioElement) {
    if (!current.current || !Number.isFinite(element.duration) || element.duration <= 0) return;
    const duration = element.duration;
    const position = Math.min(element.currentTime, duration);
    setTimeline((previous) => previous.position === position && previous.duration === duration ? previous : { position, duration });
  }

  const seek = useCallback((position: number) => {
    const element = audio.current;
    if (!current.current || !element || !Number.isFinite(element.duration) || !Number.isFinite(position)) return;
    element.currentTime = Math.max(0, Math.min(position, element.duration));
    setTimeline({ position: element.currentTime, duration: element.duration });
  }, []);

  const toggle = useCallback((next: PlayableTrack, opener?: HTMLButtonElement) => {
    const element = audio.current;
    if (!element) return;
    if (opener) trigger.current = opener;
    if (current.current?.id === next.id && !element.paused && !element.ended) {
      element.pause();
      return;
    }

    if (current.current?.id !== next.id || element.error) {
      element.pause();
      current.current = next;
      setTrack(next);
      setTimeline(emptyTimeline);
      element.src = next.audioUrl;
    }

    update("loading");
    void element.play().catch((error: unknown) => {
      if (current.current?.id === next.id && (!(error instanceof DOMException) || error.name !== "AbortError")) {
        update("error");
      }
    });
  }, [update]);

  const stop = useCallback(() => {
    const element = audio.current;
    if (!element) return;
    current.current = null;
    setTrack(null);
    setStatus("idle");
    setTimeline(emptyTimeline);
    element.pause();
    element.removeAttribute("src");
    element.load();
    const opener = trigger.current;
    trigger.current = null;
    if (opener?.isConnected && !opener.closest("[inert], [hidden]")) opener.focus({ preventScroll: true });
  }, []);

  const player = useMemo(() => ({ track, status, toggle, stop }), [track, status, toggle, stop]);
  const playhead = useMemo(() => ({ ...timeline, seek }), [timeline, seek]);

  return (
    <PlaybackContext.Provider value={player}>
      <TimelineContext.Provider value={playhead}>
      {children}
      <audio
        ref={audio}
        preload="none"
        hidden
        onLoadedMetadata={(event) => syncTimeline(event.currentTarget)}
        onDurationChange={(event) => syncTimeline(event.currentTarget)}
        onTimeUpdate={(event) => syncTimeline(event.currentTarget)}
        onSeeked={(event) => syncTimeline(event.currentTarget)}
        onPlaying={() => update("playing")}
        onWaiting={(event) => {
          if (!event.currentTarget.paused) update("loading");
        }}
        onPause={(event) => {
          if (event.currentTarget.paused && !event.currentTarget.ended) update("paused");
        }}
        onEnded={() => update("ended")}
        onError={() => update("error")}
      />
      </TimelineContext.Provider>
    </PlaybackContext.Provider>
  );
}

export function usePlaybackTimeline() {
  const timeline = useContext(TimelineContext);
  if (!timeline) throw new Error("PlaybackProvider is required");
  return timeline;
}

export function usePlayback() {
  const playback = useContext(PlaybackContext);
  if (!playback) throw new Error("PlaybackProvider is required");
  return playback;
}

export type { PlayableTrack };
