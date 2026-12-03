"use client";

import { Music2, Pause, Play, X } from "lucide-react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { usePlayback } from "@/features/play-track";
import { Button } from "@/shared/ui";
import { useFooterDock } from "../model/use-footer-dock";
import styles from "./audio-player.module.css";
import { AudioWaveform } from "./audio-waveform";

export function AudioPlayer({ preview }: { preview: boolean }) {
  const { track, status, toggle, stop } = usePlayback();
  const overlay = useFooterDock(Boolean(track));
  const t = useTranslations("ArtistCarousel");
  const a = useTranslations("AudioPlayer");
  if (!track) return null;
  const pausing = status === "playing" || status === "loading";
  const ToggleIcon = pausing ? Pause : Play;

  return (
    <div className={styles.overlay} ref={overlay}>
      <section className={styles.panel} aria-label={t("player")} data-site-player>
        <div className={styles.content}>
          <div className={styles.identity}>
            <div className={styles.cover}>
              {track.cover ? (
                <Image
                  src={track.cover}
                  fill
                  sizes="56px"
                  alt=""
                  unoptimized={!track.cover.startsWith("/") || track.cover.startsWith("/catalog-preview/")}
                />
              ) : <Music2 size={21} aria-hidden="true" />}
            </div>
            <div className={styles.text}>
              <strong className={styles.title} dir="auto">{track.title}</strong>
              <span className={styles.subtitle}>
                <bdi>{track.artist}</bdi> · <span role="status">{preview ? t(`playback.${status}`) : a(status)}</span>
              </span>
            </div>
          </div>
          <AudioWaveform url={track.waveformUrl} />
          <div className={styles.controls}>
            <Button
              type="button"
              className={styles.control}
              size="icon"
              aria-label={t(pausing ? "pause" : "play", { track: track.title })}
              onClick={() => toggle(track)}
            >
              <ToggleIcon aria-hidden="true" size={18} />
            </Button>
            <Button type="button" className={styles.close} variant="ghost" size="icon" aria-label={t("closePlayer")} onClick={stop}>
              <X aria-hidden="true" size={19} />
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
