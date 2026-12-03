import type { Locale } from "@/shared/i18n/routing";

export type SiteSection = "artists" | "releases" | "language-preference";

export const staticPages = process.env.NEXT_PUBLIC_MFACTORY_STATIC_PAGES === "1";

export function publicAssetPath(path: `/${string}`) {
  return `${process.env.NEXT_PUBLIC_MFACTORY_BASE_PATH ?? ""}${path}`;
}

export function sitePath(locale: Locale, section?: SiteSection, slug?: string) {
  return `/${[locale, section, slug].filter(Boolean).join("/")}`;
}
