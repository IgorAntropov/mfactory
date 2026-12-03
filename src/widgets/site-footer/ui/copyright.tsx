"use client";

import { useSyncExternalStore } from "react";

function subscribe(update: () => void) {
  const timer = window.setInterval(update, 60_000);
  window.addEventListener("focus", update);
  return () => {
    window.clearInterval(timer);
    window.removeEventListener("focus", update);
  };
}

function getYear() {
  return new Date().getFullYear();
}

export function Copyright({ name, firstYear, serverYear }: { name: string; firstYear: number; serverYear: number }) {
  const year = useSyncExternalStore(subscribe, getYear, () => serverYear);
  const years = year > firstYear ? `${firstYear}–${year}` : String(firstYear);
  return <p className="justify-self-start text-sm text-muted-foreground" dir="ltr">© {name} {years}</p>;
}
