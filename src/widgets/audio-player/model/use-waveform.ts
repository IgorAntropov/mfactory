import { useEffect, useState } from "react";

function normalizePeaks(data: unknown): number[] {
  if (!Array.isArray(data) || data.length < 2 || data.length > 256) return [];
  return data.every((value) => typeof value === "number" && Number.isFinite(value))
    ? data.map((value: number) => Math.max(0, Math.min(1, value)))
    : [];
}

export function useWaveform(url?: string) {
  const [waveform, setWaveform] = useState<{ url: string; peaks: number[] } | null>(null);

  useEffect(() => {
    if (!url) return;
    const controller = new AbortController();
    void fetch(url, { signal: controller.signal })
      .then(async (response) => response.ok ? normalizePeaks(await response.json()) : [])
      .then((peaks) => {
        if (!controller.signal.aborted) setWaveform({ url, peaks });
      })
      .catch(() => undefined);
    return () => controller.abort();
  }, [url]);

  return waveform?.url === url ? waveform?.peaks : undefined;
}
