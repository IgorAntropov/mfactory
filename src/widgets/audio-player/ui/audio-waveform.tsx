import { useTranslations } from "next-intl";
import type { CSSProperties } from "react";
import { usePlaybackTimeline } from "@/features/play-track";
import { useWaveform } from "../model/use-waveform";
import styles from "./audio-player.module.css";

function timestamp(value: number) {
  const seconds = Math.floor(value);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const secondsText = String(seconds % 60).padStart(2, "0");
  if (hours) return `${hours}:${String(minutes % 60).padStart(2, "0")}:${secondsText}`;
  return `${minutes}:${secondsText}`;
}

export function AudioWaveform({ url }: { url?: string }) {
  const { position, duration, seek } = usePlaybackTimeline();
  const t = useTranslations("AudioPlayer");
  const peaks = useWaveform(url);
  const percentage = duration > 0 ? position / duration : 0;
  const time = timestamp(position);
  const total = timestamp(duration);

  return (
    <div className={styles.timeline} dir="ltr">
      <span className={styles.time} aria-hidden="true">{time}</span>
      <div className={styles.waveform} data-waveform={peaks?.length ? "ready" : "flat"}>
        {peaks?.length ? (
          <div className={styles.bars} aria-hidden="true" style={{ "--column-count": peaks.length } as CSSProperties}>
            {peaks.map((amplitude, index) => (
              <span
                key={index}
                data-played={(index + .5) / peaks.length <= percentage || undefined}
                style={{ "--amplitude": amplitude } as CSSProperties}
              />
            ))}
          </div>
        ) : (
          <div className={styles.fallback} aria-hidden="true" style={{ "--progress": `${percentage * 100}%` } as CSSProperties} />
        )}
        <div className={styles.playhead} aria-hidden="true" style={{ "--progress": `${percentage * 100}%` } as CSSProperties} />
        <input
          className={styles.seek}
          type="range"
          min={0}
          max={duration || 1}
          step="any"
          value={position}
          disabled={!duration}
          aria-label={t("seek")}
          aria-valuetext={t("seekTime", { position: time, duration: total })}
          onChange={(event) => seek(event.currentTarget.valueAsNumber)}
          onKeyDown={(event) => {
            const targets: Record<string, number> = {
              ArrowLeft: position - 1,
              ArrowDown: position - 1,
              ArrowRight: position + 1,
              ArrowUp: position + 1,
              PageDown: position - 10,
              PageUp: position + 10,
              Home: 0,
              End: duration,
            };
            const target = targets[event.key];
            if (typeof target !== "number") return;
            event.preventDefault();
            seek(target);
          }}
        />
      </div>
      <span className={styles.time} aria-hidden="true">{total}</span>
    </div>
  );
}
