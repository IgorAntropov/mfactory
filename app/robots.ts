import type { MetadataRoute } from "next";
import { getSeoSettings } from "@/shared/seo/settings";

export const dynamic = "force-static";

export default function robots(): MetadataRoute.Robots {
  const { indexable, origin } = getSeoSettings();
  if (!indexable || !origin) return { rules: { userAgent: "*", disallow: "/" } };

  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/catalog-preview/", "/locale-preference"] },
    sitemap: new URL("/sitemap.xml", origin).href,
  };
}
