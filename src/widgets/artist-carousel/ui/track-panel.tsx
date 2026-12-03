import { useTranslations } from "next-intl";
import { useState } from "react";
import { GenreBadge, genres, type Artist, type Genre, type Track } from "@/entities/catalog";
import { bindHorizontalWheel } from "../model/use-artist-rail";
import styles from "./artist-carousel.module.css";
import { TrackCard } from "./track-card";

export function TrackPanel({ artist, open }: {
  artist: Artist;
  open: (track: Track, button: HTMLButtonElement) => void;
}) {
  const t = useTranslations("ArtistCarousel");
  const [selected, setSelected] = useState<Genre | "all">("all");
  const groups = genres.map((genre) => ({
    genre,
    tracks: artist.tracks.filter((track) => track.genre === genre),
  })).filter((group) => group.tracks.length > 0);

  return (
    <>
      <header className={styles["track-header"]}>
        <div>
          <h3 id="artist-tracks-title">{t("tracks")}</h3>
          <p dir="auto">{artist.name}</p>
        </div>
        <div className={styles.filters} ref={bindHorizontalWheelOnMount} role="group" aria-label={t("genre")}>
          {(["all", ...groups.map(({ genre }) => genre)] as const).map((genre) => (
            <button type="button" className={styles.filter} key={genre} aria-pressed={selected === genre} onClick={() => setSelected(genre)}>
              {t(genre)}
            </button>
          ))}
        </div>
      </header>
      {groups.map(({ genre, tracks }) => (
        <section className={styles["track-group"]} key={genre} hidden={selected !== "all" && selected !== genre}>
          <h4><GenreBadge genre={genre}>{t(genre)}</GenreBadge></h4>
          <div className={styles["track-rail"]} ref={bindHorizontalWheelOnMount}>
            {tracks.map((track) => <TrackCard key={track.id} artist={artist} track={track} open={open} />)}
          </div>
        </section>
      ))}
    </>
  );
}

function bindHorizontalWheelOnMount(scroller: HTMLDivElement | null) {
  if (scroller) return bindHorizontalWheel(scroller);
}
