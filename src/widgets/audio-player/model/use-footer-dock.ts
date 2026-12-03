import { useEffect, useRef } from "react";

export function useFooterDock(visible: boolean) {
  const overlay = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const frame = overlay.current;
    const footer = document.querySelector<HTMLElement>("[data-site-footer]");
    const panel = frame?.firstElementChild;
    if (!visible || !frame || !footer || !panel) return;

    let pending = 0;
    const viewport = window.visualViewport;

    const adjust = () => {
      pending = 0;
      const windowEnd = frame.getBoundingClientRect().bottom;
      const footerOverlap = windowEnd - footer.getBoundingClientRect().top;
      const available = Math.max(0, frame.clientHeight - panel.getBoundingClientRect().height);
      const offset = Math.min(available, Math.max(0, footerOverlap));
      frame.style.setProperty("--footer-offset", `${offset}px`);
      document.documentElement.style.setProperty("--player-obstruction", `${offset + panel.clientHeight}px`);
    };

    function schedule() {
      if (!pending) pending = window.requestAnimationFrame(adjust);
    }

    const layout = new ResizeObserver(schedule);
    layout.observe(document.body);
    layout.observe(footer);
    layout.observe(panel);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule, { passive: true });
    viewport?.addEventListener("resize", schedule);
    viewport?.addEventListener("scroll", schedule, { passive: true });
    adjust();

    return () => {
      window.cancelAnimationFrame(pending);
      layout.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      viewport?.removeEventListener("resize", schedule);
      viewport?.removeEventListener("scroll", schedule);
      document.documentElement.style.removeProperty("--player-obstruction");
    };
  }, [visible]);

  return overlay;
}
