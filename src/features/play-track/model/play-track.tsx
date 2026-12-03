"use client";

import { createContext, useContext, useRef, useState, type ReactNode } from "react";

type PlayableTrack = {
  id: string;
  title: string;
  artist: string;
  audioUrl: string;
};

type PlaybackStatus = "idle" | "loading" | "playing" | "paused" | "ended" | "error";

type Playback = {
  track: PlayableTrack | null;
  status: PlaybackStatus;
  toggle: (track: PlayableTrack, opener?: HTMLButtonElement) => void;
  stop: () => void;
};

const PlaybackContext = createContext<Playback | null>(null);

export function PlaybackProvider({ children }: { children: ReactNode }) {
  const audio = useRef<HTMLAudioElement>(null);
  const current = useRef<PlayableTrack | null>(null);
  const trigger = useRef<HTMLButtonElement | null>(null);
  const [track, setTrack] = useState<PlayableTrack | null>(null);
  const [status, setStatus] = useState<PlaybackStatus>("idle");

  function update(status: PlaybackStatus) {
    if (current.current) setStatus(status);
  }

  function toggle(next: PlayableTrack, opener?: HTMLButtonElement) {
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
      element.src = next.audioUrl;
    }

    update("loading");
    void element.play().catch((error: unknown) => {
      if (current.current?.id === next.id && (!(error instanceof DOMException) || error.name !== "AbortError")) {
        update("error");
      }
    });
  }

  function stop() {
    const element = audio.current;
    if (!element) return;
    current.current = null;
    setTrack(null);
    setStatus("idle");
    element.pause();
    element.removeAttribute("src");
    element.load();
    const opener = trigger.current;
    trigger.current = null;
    if (opener?.isConnected && !opener.closest("[inert], [hidden]")) opener.focus({ preventScroll: true });
  }

  return (
    <PlaybackContext.Provider value={{ track, status, toggle, stop }}>
      {children}
      <audio
        ref={audio}
        preload="none"
        hidden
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
    </PlaybackContext.Provider>
  );
}

export function usePlayback() {
  const playback = useContext(PlaybackContext);
  if (!playback) throw new Error("PlaybackProvider is required");
  return playback;
}

export type { PlayableTrack };
