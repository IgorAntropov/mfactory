import type { MetadataRoute } from "next";
import { getPublicCatalog } from "@/entities/catalog/index.server";
import { routing } from "@/shared/i18n/routing";
import type { SiteSection } from "@/shared/routes/paths";
import { alternateLanguages, pageUrl } from "@/shared/seo/metadata";
import { getSeoSettings } from "@/shared/seo/settings";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const { indexable, origin } = getSeoSettings();
  if (!indexable || !origin) return [];

  const catalog = getPublicCatalog();
  const addresses: { section?: SiteSection; slug?: string }[] = [{}];
  for (const section of ["artists", "releases"] as const) {
    if (!catalog[section].length) continue;
    addresses.push({ section }, ...catalog[section].map(({ slug }) => ({ section, slug })));
  }

  return addresses.flatMap((address) => {
    const languages = alternateLanguages(origin, address);
    return routing.locales.map((locale) => ({
      url: pageUrl(origin, locale, address),
      alternates: { languages },
    }));
  });
}
