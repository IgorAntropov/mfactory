import type { Locale } from "@/shared/i18n/routing";

export function sitePath(locale: Locale, section?: "artists" | "releases" | "language-preference", slug?: string) {
  return `/${[locale, section, slug].filter(Boolean).join("/")}`;
}
