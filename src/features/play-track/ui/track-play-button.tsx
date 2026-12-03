"use client";

import { Pause, Play } from "lucide-react";
import { Button } from "@/shared/ui";
import { usePlayback, type PlayableTrack } from "../model/play-track";

export function TrackPlayButton({ track, playLabel, pauseLabel }: {
  track: PlayableTrack;
  playLabel: string;
  pauseLabel: string;
}) {
  const playback = usePlayback();
  const pausing = playback.track?.id === track.id && (playback.status === "playing" || playback.status === "loading");
  const Icon = pausing ? Pause : Play;

  return (
    <Button
      type="button"
      variant="outline"
      size="icon"
      className="size-11"
      aria-label={pausing ? pauseLabel : playLabel}
      onClick={(event) => playback.toggle(track, event.currentTarget)}
    >
      <Icon aria-hidden="true" size={18} />
    </Button>
  );
}
