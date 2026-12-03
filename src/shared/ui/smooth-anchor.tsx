"use client";

import type { ComponentProps, MouseEvent } from "react";

type SmoothAnchorProps = Omit<ComponentProps<"a">, "href" | "onClick"> & { href: `#${string}` };

export function SmoothAnchor({ href, ...props }: SmoothAnchorProps) {
  function follow(event: MouseEvent<HTMLAnchorElement>) {
    if (event.defaultPrevented || event.button !== 0 || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;

    const target = document.getElementById(href.slice(1));
    if (!target) return;

    event.preventDefault();
    if (window.location.hash !== href) window.history.pushState(null, "", href);
    target.focus({ preventScroll: true });
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    target.scrollIntoView({ block: "start", behavior: reducedMotion ? "instant" : "smooth" });
  }

  return <a {...props} href={href} onClick={follow} />;
}
