import { useEffect, useRef, useState, type KeyboardEvent } from "react";

type Direction = "ltr" | "rtl";

function scrollBehavior() {
  return matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth";
}

function center(rail: HTMLDivElement, index: number, behavior: ScrollBehavior) {
  const button = rail.children[index] as HTMLButtonElement | undefined;
  if (!button) return;
  rail.scrollTo({ left: button.offsetLeft + (button.offsetWidth - rail.clientWidth) / 2, behavior });
}

function updateArc(rail: HTMLDivElement) {
  const bounds = rail.getBoundingClientRect();
  const axis = bounds.left + rail.clientWidth / 2;
  const cards = Array.from(rail.children) as HTMLButtonElement[];
  const step = cards[0].offsetWidth + parseFloat(getComputedStyle(rail).columnGap);
  let nearest = 0;
  let smallest = Infinity;
  for (const [index, card] of cards.entries()) {
    const box = card.getBoundingClientRect();
    const offset = (box.left + box.width / 2 - axis) / step;
    const spread = Math.min(Math.abs(offset), 2.8);
    card.style.setProperty("--drop", `${spread ** 1.65 * 8}px`);
    card.style.setProperty("--angle", `${Math.sign(offset) * spread * 2.7}deg`);
    card.style.setProperty("--scale", String(1 - spread * .072));
    card.style.setProperty("--visibility", String(1 - spread * .14));
    if (Math.abs(offset) < smallest) {
      nearest = index;
      smallest = Math.abs(offset);
    }
  }
  return nearest;
}

export function useArtistRail(count: number, initial: number, direction: Direction) {
  const railRef = useRef<HTMLDivElement>(null);
  const target = useRef(initial);
  const settle = useRef(0);
  const [active, setActive] = useState(initial);

  useEffect(() => {
    const rail = railRef.current;
    if (!rail || count === 0) return;
    let frame = 0;
    let lastWheel = -Infinity;

    function selectNearest() {
      if (!rail) return;
      const nearest = updateArc(rail);
      target.current = nearest;
      setActive(nearest);
    }

    function onScroll() {
      if (!rail) return;
      if (!frame) {
        frame = requestAnimationFrame(() => {
          updateArc(rail!);
          frame = 0;
        });
      }
      window.clearTimeout(settle.current);
      settle.current = window.setTimeout(selectNearest, 160);
    }

    function onWheel(event: WheelEvent) {
      if (!rail || event.ctrlKey || event.shiftKey || Math.abs(event.deltaX) >= Math.abs(event.deltaY)) return;
      const index = target.current + Math.sign(event.deltaY);
      if (index < 0 || index >= count) return;
      event.preventDefault();
      if (performance.now() - lastWheel < 280) return;
      lastWheel = performance.now();
      window.clearTimeout(settle.current);
      target.current = index;
      setActive(index);
      center(rail, index, scrollBehavior());
    }

    const resize = new ResizeObserver(() => {
      center(rail, target.current, "instant");
      updateArc(rail);
    });
    center(rail, target.current, "instant");
    updateArc(rail);
    resize.observe(rail);
    rail.addEventListener("scroll", onScroll, { passive: true });
    rail.addEventListener("wheel", onWheel, { passive: false });
    return () => {
      resize.disconnect();
      rail.removeEventListener("scroll", onScroll);
      rail.removeEventListener("wheel", onWheel);
      cancelAnimationFrame(frame);
      window.clearTimeout(settle.current);
    };
  }, [count, direction]);

  function select(index: number, focus = false) {
    const rail = railRef.current;
    if (!rail || index < 0 || index >= count) return;
    window.clearTimeout(settle.current);
    target.current = index;
    setActive(index);
    center(rail, index, scrollBehavior());
    if (focus) (rail.children[index] as HTMLButtonElement).focus({ preventScroll: true });
  }

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const offset = event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0;
    if (!offset) return;
    event.preventDefault();
    const signed = direction === "rtl" ? -offset : offset;
    select(target.current + signed, true);
  }

  return { railRef, active, select, onKeyDown };
}

export function bindHorizontalWheel(scroller: HTMLElement) {
  function scroll(event: WheelEvent) {
    if (event.ctrlKey || event.shiftKey || Math.abs(event.deltaX) >= Math.abs(event.deltaY)) return;
    const direction = getComputedStyle(scroller).direction === "rtl" ? -1 : 1;
    const offset = Math.abs(scroller.scrollLeft);
    const max = scroller.scrollWidth - scroller.clientWidth;
    if (event.deltaY > 0 ? offset >= max - 1 : offset <= 1) return;
    const step = event.deltaMode === WheelEvent.DOM_DELTA_LINE ? 18 : 1;
    event.preventDefault();
    scroller.scrollBy({ left: event.deltaY * step * direction, behavior: "instant" });
  }
  scroller.addEventListener("wheel", scroll, { passive: false });
  return () => scroller.removeEventListener("wheel", scroll);
}
