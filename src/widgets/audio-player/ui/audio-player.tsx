"use client";

import { Pause, Play, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { usePlayback } from "@/features/play-track";
import { Button } from "@/shared/ui";

export function AudioPlayer({ preview }: { preview: boolean }) {
  const { track, status, toggle, stop } = usePlayback();
  const t = useTranslations("ArtistCarousel");
  const a = useTranslations("AudioPlayer");
  if (!track) return null;
  const pausing = status === "playing" || status === "loading";
  const ToggleIcon = pausing ? Pause : Play;

  return (
    <section
      className="fixed inset-x-3 bottom-[max(.75rem,env(safe-area-inset-bottom))] z-20 mx-auto flex max-w-md items-center gap-2 rounded-xl border border-primary/40 bg-card/95 p-2 text-card-foreground shadow-lg backdrop-blur-md"
      aria-label={t("player")}
      data-site-player
    >
      <div className="grid min-w-0 flex-1 gap-0.5 px-2">
        <strong className="truncate text-sm" dir="auto">{track.title}</strong>
        <span className="text-xs text-muted-foreground">
          <bdi>{track.artist}</bdi> · <span role="status">{preview ? t(`playback.${status}`) : a(status)}</span>
        </span>
      </div>
      <Button type="button" className="size-11 shrink-0 rounded-full" variant="outline" size="icon" aria-label={t(pausing ? "pause" : "play", { track: track.title })} onClick={() => toggle(track)}>
        <ToggleIcon aria-hidden="true" size={17} />
      </Button>
      <Button type="button" className="size-11 shrink-0 rounded-full" variant="outline" size="icon" aria-label={t("closePlayer")} onClick={stop}>
        <X aria-hidden="true" size={20} />
      </Button>
    </section>
  );
}
