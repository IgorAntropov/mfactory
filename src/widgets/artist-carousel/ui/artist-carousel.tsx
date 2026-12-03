"use client";

import { ArrowLeft, ArrowRight, ChevronDown } from "lucide-react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { useState } from "react";
import type { Artist } from "@/entities/catalog";
import { cn } from "@/shared/lib/cn";
import { useArtistRail } from "../model/use-artist-rail";
import styles from "./artist-carousel.module.css";
import { PreviewPlayer } from "./preview-player";
import { TrackDialog, type TrackSelection } from "./track-dialog";
import { TrackPanel } from "./track-panel";

export function ArtistCarousel({ artists, featuredIndex, direction }: {
  artists: readonly Artist[];
  featuredIndex: number;
  direction: "ltr" | "rtl";
}) {
  const t = useTranslations("ArtistCarousel");
  const [expanded, setExpanded] = useState(false);
  const [selection, setSelection] = useState<TrackSelection | null>(null);
  const { railRef, active, select, onKeyDown } = useArtistRail(artists.length, featuredIndex, direction);
  const artist = artists[active];
  if (!artist) return null;

  return (
    <section className={styles.section} aria-labelledby="artist-carousel-title">
      <div className={cn(styles["section-head"], styles.wrap)}>
        <div>
          <h2 id="artist-carousel-title" className={styles["section-title"]}>{t("artists")}<span aria-hidden="true">.</span></h2>
          <p className={styles.prototype}>{t("demo")}</p>
        </div>
        <div className={styles.navigation} role="group" aria-label={t("artistNavigation")}>
          <button type="button" className={styles.direction} aria-label={t("previous")} onClick={() => select(active - 1)} disabled={active === 0}>
            <ArrowLeft size={18} aria-hidden="true" />
          </button>
          <button type="button" className={styles.direction} aria-label={t("next")} onClick={() => select(active + 1)} disabled={active === artists.length - 1}>
            <ArrowRight size={18} aria-hidden="true" />
          </button>
        </div>
      </div>
      <div className={styles["artist-stage"]}>
        <div className={styles["artist-rail"]} ref={railRef} role="group" aria-label={t("artistRail")} onKeyDown={onKeyDown}>
          {artists.map(({ id, name, portrait }, index) => (
            <button
              type="button"
              className={styles.artist}
              key={id}
              aria-current={index === active ? "true" : undefined}
              aria-controls="artist-tracks"
              aria-expanded={expanded && index === active}
              onClick={() => {
                setExpanded(index !== active || !expanded);
                select(index);
              }}
            >
              <span className={styles["artist-card"]}>
                <span className={styles.portrait}>
                  <Image src={portrait} fill sizes="(max-width: 700px) 168px, 272px" alt="" unoptimized={portrait.startsWith("/catalog-preview/")} />
                </span>
                <span className={styles["artist-caption"]}>
                  <span className={styles["artist-name"]} dir="auto">{name}</span>
                  <ChevronDown size={20} className={styles["artist-cue"]} aria-hidden="true" />
                </span>
              </span>
            </button>
          ))}
        </div>
      </div>
      <div className={cn(styles.drawer, expanded && styles.open)} id="artist-tracks">
        <div className={styles["drawer-inner"]} inert={!expanded}>
          <section className={cn(styles["track-panel"], styles.wrap)} aria-labelledby="artist-tracks-title">
            <TrackPanel key={artist.id} artist={artist} open={(track, opener) => setSelection({ artist, track, opener })} />
          </section>
        </div>
      </div>
      <TrackDialog selection={selection} onClose={() => setSelection(null)} />
      <PreviewPlayer afterStop={() => {
        const card = railRef.current?.children[active] as HTMLButtonElement | undefined;
        card?.focus({ preventScroll: true });
      }} />
    </section>
  );
}
