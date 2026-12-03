import Image from "next/image";
import { X } from "lucide-react";
import { useTranslations } from "next-intl";
import { useEffect, useRef } from "react";
import { GenreBadge, type Artist, type Track } from "@/entities/catalog";
import { cn } from "@/shared/lib/cn";
import { formatDuration } from "@/shared/lib/format-duration";
import styles from "./artist-carousel.module.css";

export type TrackSelection = { artist: Artist; track: Track; opener: HTMLButtonElement };

export function TrackDialog({ selection, onClose }: { selection: TrackSelection | null; onClose: () => void }) {
  const t = useTranslations("ArtistCarousel");
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (selection && dialog && !dialog.open) dialog.showModal();
  }, [selection]);

  return (
    <dialog
      className={styles["track-dialog"]}
      ref={ref}
      aria-labelledby="selected-track-title"
      onClose={() => {
        if (selection?.opener.isConnected) selection.opener.focus({ preventScroll: true });
        onClose();
      }}
      onClick={(event) => {
        if (event.target !== event.currentTarget) return;
        const bounds = event.currentTarget.getBoundingClientRect();
        if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) {
          event.currentTarget.close();
        }
      }}
    >
      {selection && (
        <article className={styles["dialog-body"]}>
          <form method="dialog">
            <button className={cn(styles.direction, styles.close)} aria-label={t("closeDetails")} autoFocus>
              <X size={20} aria-hidden="true" />
            </button>
          </form>
          <div className={styles["dialog-art"]}>
            <Image
              src={selection.track.cover}
              fill
              sizes="256px"
              alt={t("cover", { track: selection.track.title })}
              unoptimized={selection.track.cover.startsWith("/catalog-preview/")}
            />
          </div>
          <div className={styles["dialog-copy"]}>
            <h2 id="selected-track-title" dir="auto">{selection.track.title}</h2>
            <div className={styles["dialog-author"]} dir="auto">{selection.artist.name}</div>
            <dl className={styles.facts}>
              <div><dt>{t("genre")}</dt><dd><GenreBadge genre={selection.track.genre}>{t(selection.track.genre)}</GenreBadge></dd></div>
              <div><dt>{t("duration")}</dt><dd><bdi>{formatDuration(selection.track.durationSeconds)}</bdi></dd></div>
              <div><dt>{t("year")}</dt><dd>{selection.track.releaseYear}</dd></div>
            </dl>
            {selection.track.description && <p>{selection.track.description}</p>}
            {selection.artist.bio && <p>{selection.artist.bio}</p>}
            {!!selection.track.platforms?.length && (
              <nav className={styles.providers} aria-label={t("platforms")}>
                {selection.track.platforms.map(({ name, url }) => (
                  <a key={url} href={url} target="_blank" rel="noopener noreferrer">{name}</a>
                ))}
              </nav>
            )}
          </div>
        </article>
      )}
    </dialog>
  );
}
