import { getLocale, getTranslations } from "next-intl/server";
import { label } from "@/entities/catalog/index.server";
import { createPageMetadata } from "@/shared/seo/metadata";

export { HomePage as default } from "@/_pages/home";

export async function generateMetadata() {
  const [locale, t] = await Promise.all([getLocale(), getTranslations("Home")]);
  return createPageMetadata({ locale, title: t("title"), description: t("description"), siteName: label.name });
}
