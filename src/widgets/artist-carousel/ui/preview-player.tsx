import { X } from "lucide-react";
import { useTranslations } from "next-intl";
import { usePlayback } from "@/features/play-track";
import { cn } from "@/shared/lib/cn";
import styles from "./artist-carousel.module.css";

export function PreviewPlayer({ afterStop }: { afterStop: () => void }) {
  const { track, status, toggle, stop } = usePlayback();
  const t = useTranslations("ArtistCarousel");
  if (!track) return null;
  const pausing = status === "playing" || status === "loading";

  return (
    <section className={styles["sample-player"]} aria-label={t("player")}>
      <div className={styles["sample-copy"]}>
        <strong dir="auto">{track.title}</strong>
        <span><bdi>{track.artist}</bdi> · <span role="status">{t(`playback.${status}`)}</span></span>
      </div>
      <button
        type="button"
        className={cn(styles.direction, styles.transport)}
        aria-label={t(pausing ? "pause" : "play", { track: track.title })}
        data-pausing={pausing || undefined}
        onClick={() => toggle(track)}
      >
        <span className={styles["transport-glyph"]} aria-hidden="true" />
      </button>
      <button type="button" className={styles.direction} aria-label={t("closePlayer")} onClick={() => { stop(); afterStop(); }}>
        <X size={20} aria-hidden="true" />
      </button>
    </section>
  );
}
