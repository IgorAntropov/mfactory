import { useEffect, useRef, type RefObject } from "react";

export function useArtistDrawerScroll(rail: RefObject<HTMLDivElement | null>) {
  const drawer = useRef<HTMLDivElement>(null);
  const restore = useRef<number | null>(null);
  const frame = useRef(0);
  const request = useRef(0);

  useEffect(() => () => {
    request.current++;
    cancelAnimationFrame(frame.current);
  }, []);

  function scrollForDrawer(open: boolean) {
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const behavior = reduced ? "instant" : "smooth";
    const cursor = ++request.current;
    cancelAnimationFrame(frame.current);

    if (open) {
      restore.current ??= window.scrollY;
      frame.current = requestAnimationFrame(() => {
        const element = rail.current;
        if (!element || restore.current === null) return;
        const top = window.scrollY + element.getBoundingClientRect().top - 12;
        const available = document.documentElement.scrollHeight - window.innerHeight;
        if (!reduced && top > available && drawer.current) {
          const animations = drawer.current.getAnimations();
          if (animations.length) {
            void Promise.allSettled(animations.map((animation) => animation.finished)).then(() => {
              if (request.current === cursor && restore.current !== null && rail.current === element) {
                window.scrollTo({ top, behavior });
              }
            });
            return;
          }
        }
        window.scrollTo({ top, behavior });
      });
      return;
    }

    const top = restore.current;
    restore.current = null;
    if (top !== null) {
      frame.current = requestAnimationFrame(() => window.scrollTo({ top, behavior }));
    }
  }

  return { drawer, scrollForDrawer };
}
