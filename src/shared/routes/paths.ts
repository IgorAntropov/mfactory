import type { Locale } from "@/shared/i18n/routing";

export type SiteSection = "artists" | "releases" | "language-preference";

export function sitePath(locale: Locale, section?: SiteSection, slug?: string) {
  return `/${[locale, section, slug].filter(Boolean).join("/")}`;
}
