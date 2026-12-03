import type { Metadata } from "next";
import { routing, type Locale } from "@/shared/i18n/routing";
import { sitePath, type SiteSection } from "@/shared/routes/paths";
import { getSeoSettings } from "./settings";

type Address = { section?: SiteSection; slug?: string };
type PageMetadata = Address & {
  siteName: string;
  locale: Locale;
  title: string;
  description: string;
  image?: string;
  publicPage?: boolean;
  canIndex?: boolean;
};

const graphLocale = { en: "en_US", ru: "ru_RU", ar: "ar_AE" } satisfies Record<Locale, string>;

export function pageUrl(origin: string, locale: Locale, { section, slug }: Address = {}) {
  return new URL(sitePath(locale, section, slug), origin).href;
}

export function alternateLanguages(origin: string, address: Address = {}) {
  return {
    ...Object.fromEntries(routing.locales.map((locale) => [locale, pageUrl(origin, locale, address)])),
    "x-default": pageUrl(origin, routing.defaultLocale, address),
  };
}

export function createPageMetadata({
  siteName, locale, title, description, image, publicPage = true, canIndex = true, ...address
}: PageMetadata): Metadata {
  const { origin, indexable } = getSeoSettings();
  const fullTitle = `${title} | ${siteName}`;
  const robots = { index: indexable && publicPage && canIndex, follow: indexable && publicPage && canIndex };
  if (!origin || !publicPage) return { title: fullTitle, description, robots };

  const url = pageUrl(origin, locale, address);
  const imagePath = image ?? process.env.MFACTORY_OG_IMAGE;
  const imageUrl = imagePath && URL.parse(imagePath, origin);
  const images = imageUrl && imageUrl.protocol === "https:" ? [imageUrl.href] : [];

  return {
    title: fullTitle,
    description,
    robots,
    alternates: { canonical: url, languages: alternateLanguages(origin, address) },
    openGraph: {
      type: "website",
      siteName,
      url,
      title: fullTitle,
      description,
      locale: graphLocale[locale],
      alternateLocale: routing.locales.filter((other) => other !== locale).map((other) => graphLocale[other]),
      images,
    },
    twitter: { card: images.length ? "summary_large_image" : "summary", title: fullTitle, description, images },
  };
}
