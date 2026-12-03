"use client";

import { ChevronDown, Globe2 } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { type MouseEvent, useEffect, useRef, useState } from "react";
import { writeBrowserLocale } from "@/shared/i18n/preference";
import type { Locale } from "@/shared/i18n/routing";
import { publicAssetPath, staticPages } from "@/shared/routes/paths";

const languageNames = { en: "English", ru: "Русский", ar: "العربية" } satisfies Record<Locale, string>;
const optionClass = "min-h-11 cursor-pointer rounded-md px-2 text-start hover:bg-accent focus-visible:outline-2 focus-visible:outline-ring aria-[current]:bg-accent aria-[current]:font-semibold aria-[current]:text-accent-foreground";

function openStaticLocale(event: MouseEvent<HTMLAnchorElement>, locale: Locale) {
  if (event.defaultPrevented || event.button !== 0 || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;

  event.preventDefault();
  writeBrowserLocale(locale);
  const destination = new URL(event.currentTarget.href);
  destination.search = window.location.search;
  destination.hash = window.location.hash;
  window.location.assign(destination.href);
}

export function LanguagePicker({ locale, locales, label, preferenceHref, preferenceLabel }: {
  locale: Locale;
  locales: readonly Locale[];
  label: string;
  preferenceHref: string;
  preferenceLabel: string;
}) {
  const pathname = usePathname();
  const menu = useRef<HTMLDetailsElement>(null);
  const trigger = useRef<HTMLElement>(null);
  const destination = useRef<HTMLInputElement>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    function closeOutside(event: PointerEvent) {
      if (event.target instanceof Node && menu.current?.open && !menu.current.contains(event.target)) {
        menu.current.open = false;
      }
    }

    document.addEventListener("pointerdown", closeOutside);
    return () => document.removeEventListener("pointerdown", closeOutside);
  }, []);

  return (
    <details
      className="group relative ms-auto"
      ref={menu}
      onToggle={() => setOpen(menu.current?.open ?? false)}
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
      <div
        id="footer-languages"
        className="absolute inset-e-0 bottom-full z-30 mb-2 hidden w-64 max-w-[calc(100vw-2.5rem)] gap-1 rounded-lg border bg-popover p-2 text-sm text-popover-foreground shadow-lg group-open:grid"
      >
        {staticPages ? (
          locales.map((option) => (
            <a
              key={option}
              href={publicAssetPath(`/${[option, ...pathname.split("/").filter(Boolean).slice(1)].join("/")}/`)}
              lang={option}
              dir={option === "ar" ? "rtl" : "ltr"}
              aria-current={option === locale || undefined}
              className={`flex items-center ${optionClass}`}
              onClick={(event) => openStaticLocale(event, option)}
            >
              {languageNames[option]}
            </a>
          ))
        ) : (
          <form
            action="/locale-preference"
            method="post"
            className="grid gap-1"
            onSubmit={() => {
              if (destination.current) destination.current.value = window.location.pathname + window.location.search + window.location.hash;
            }}
          >
            <input ref={destination} type="hidden" name="returnTo" value={pathname} />
            <input type="hidden" name="remember" value="on" />
            {locales.map((option) => (
              <button
                key={option}
                type="submit"
                name="locale"
                value={option}
                lang={option}
                dir={option === "ar" ? "rtl" : "ltr"}
                aria-current={option === locale || undefined}
                className={optionClass}
              >
                {languageNames[option]}
              </button>
            ))}
          </form>
        )}
        <Link href={preferenceHref} prefetch={staticPages ? false : undefined} className="mt-1 flex min-h-11 items-center rounded-b-md border-t px-2 text-xs text-muted-foreground hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring">
          {preferenceLabel}
        </Link>
      </div>
    </details>
  );
}
