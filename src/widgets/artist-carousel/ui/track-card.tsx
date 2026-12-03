import Image from "next/image";
import { useTranslations } from "next-intl";
import type { Artist, Track } from "@/entities/catalog";
import { usePlayback } from "@/features/play-track";
import { cn } from "@/shared/lib/cn";
import styles from "./artist-carousel.module.css";

export function formatDuration(seconds: number) {
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
}

export function TrackCard({ artist, track, open }: {
  artist: Artist;
  track: Track;
  open: (track: Track, button: HTMLButtonElement) => void;
}) {
  const t = useTranslations("ArtistCarousel");
  const playback = usePlayback();
  const current = playback.track?.id === track.id;
  const pausing = current && (playback.status === "playing" || playback.status === "loading");
  const audioUrl = track.audioUrl;

  return (
    <article className={styles.track}>
      <div
        className={styles.deck}
        data-current={current || undefined}
        data-playing={current && playback.status === "playing" || undefined}
      >
        <button
          type="button"
          className={styles["track-details"]}
          aria-haspopup="dialog"
          aria-label={t("openTrack", { track: track.title })}
          onClick={(event) => open(track, event.currentTarget)}
        >
          <span className={styles.record} aria-hidden="true">
            <span className={styles.rotor}>
              <span className={styles.label}>
                <Image src={track.cover} fill sizes="48px" alt="" unoptimized={track.cover.startsWith("/catalog-preview/")} />
              </span>
            </span>
          </span>
          <span className={styles["arm-base"]} aria-hidden="true"><span className={styles.arm} /></span>
        </button>
        <span className={styles["deck-led"]} aria-hidden="true" />
        {audioUrl && (
          <button
            type="button"
            className={cn(styles["deck-play"], styles.transport)}
            aria-label={t(pausing ? "pause" : "play", { track: track.title })}
            data-pausing={pausing || undefined}
            onClick={(event) => playback.toggle({
              id: track.id,
              artist: artist.name,
              title: track.title,
              audioUrl,
              cover: track.cover,
              waveformUrl: track.waveformUrl,
            }, event.currentTarget)}
          >
            <span className={styles["transport-glyph"]} aria-hidden="true" />
          </button>
        )}
      </div>
      <div className={styles["track-caption"]}>
        <span className={styles["track-name"]} dir="auto">{track.title}</span>
        <bdi className={styles.duration}>{formatDuration(track.durationSeconds)}</bdi>
      </div>
    </article>
  );
}
