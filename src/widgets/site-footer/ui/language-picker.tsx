"use client";

import { ChevronDown, Globe2 } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import type { Locale } from "@/shared/i18n/routing";

const languageNames = { en: "English", ru: "Русский", ar: "العربية" } satisfies Record<Locale, string>;

export function LanguagePicker({ locale, locales, label, rememberLabel, preferenceHref, preferenceLabel }: {
  locale: Locale;
  locales: readonly Locale[];
  label: string;
  rememberLabel: string;
  preferenceHref: string;
  preferenceLabel: string;
}) {
  const pathname = usePathname();
  const menu = useRef<HTMLDetailsElement>(null);
  const trigger = useRef<HTMLElement>(null);
  const destination = useRef<HTMLInputElement>(null);
  const requested = useRef(false);
  const edited = useRef(false);
  const [open, setOpen] = useState(false);
  const [remember, setRemember] = useState(false);

  useEffect(() => {
    function closeOutside(event: PointerEvent) {
      if (event.target instanceof Node && menu.current?.open && !menu.current.contains(event.target)) {
        menu.current.open = false;
      }
    }

    document.addEventListener("pointerdown", closeOutside);
    return () => document.removeEventListener("pointerdown", closeOutside);
  }, []);

  function loadPreference() {
    setOpen(menu.current?.open ?? false);
    if (!menu.current?.open || requested.current) return;
    requested.current = true;
    void fetch("/locale-preference", { cache: "no-store" })
      .then(async (response) => {
        if (!response.ok) return;
        const preference = await response.json() as { locale: Locale | null };
        if (!edited.current) setRemember(preference.locale !== null);
      })
      .catch(() => { requested.current = false; });
  }

  return (
    <details
      className="group relative ms-auto"
      ref={menu}
      onToggle={loadPreference}
      onKeyDown={(event) => {
        if (event.key === "Escape" && menu.current?.open) {
          event.preventDefault();
          menu.current.open = false;
          trigger.current?.focus();
        }
      }}
    >
      <summary
        ref={trigger}
        role="button"
        aria-expanded={open}
        aria-controls="footer-languages"
        aria-label={label}
        className="flex min-h-11 list-none cursor-pointer items-center gap-2 rounded-md border bg-card px-3 text-sm focus-visible:outline-2 focus-visible:outline-ring [&::-webkit-details-marker]:hidden"
      >
        <Globe2 aria-hidden="true" size={16} />
        <bdi>{locale.toUpperCase()}</bdi>
        <ChevronDown aria-hidden="true" size={14} className="group-open:rotate-180" />
      </summary>
      <form
        id="footer-languages"
        action="/locale-preference"
        method="post"
        className="absolute inset-e-0 bottom-full z-30 mb-2 grid w-64 max-w-[calc(100vw-2.5rem)] gap-1 rounded-lg border bg-popover p-2 text-sm text-popover-foreground shadow-lg"
        onSubmit={() => {
          if (destination.current) destination.current.value = window.location.pathname + window.location.search + window.location.hash;
        }}
      >
        <input ref={destination} type="hidden" name="returnTo" value={pathname} />
        {locales.map((option) => (
          <button
            key={option}
            type="submit"
            name="locale"
            value={option}
            lang={option}
            dir={option === "ar" ? "rtl" : "ltr"}
            aria-current={option === locale ? "true" : undefined}
            className="min-h-11 rounded-md px-2 text-start hover:bg-accent focus-visible:outline-2 focus-visible:outline-ring aria-[current]:bg-accent aria-[current]:font-semibold aria-[current]:text-accent-foreground"
          >
            {languageNames[option]}
          </button>
        ))}
        <label className="mt-1 flex min-h-11 items-center gap-2 border-t px-2 pt-1 text-xs">
          <input
            type="checkbox"
            name="remember"
            checked={remember}
            className="size-4 shrink-0 accent-primary"
            onChange={(event) => { edited.current = true; setRemember(event.currentTarget.checked); }}
          />
          {rememberLabel}
        </label>
        <Link href={preferenceHref} className="flex min-h-11 items-center rounded-md px-2 text-xs text-muted-foreground hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring">
          {preferenceLabel}
        </Link>
      </form>
    </details>
  );
}
