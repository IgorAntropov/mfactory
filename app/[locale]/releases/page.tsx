import { hasLocale } from "next-intl";
import { getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";
import { CatalogIndex } from "@/_pages/catalog";
import { getCatalog } from "@/entities/catalog/index.server";
import { createPageMetadata } from "@/shared/seo/metadata";
import { routing } from "@/shared/i18n/routing";

export default async function Page({ params }: PageProps<"/[locale]/releases">) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  return <CatalogIndex locale={locale} section="releases" />;
}

export async function generateMetadata({ params }: PageProps<"/[locale]/releases">) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  const [catalog, t] = await Promise.all([getCatalog(locale), getTranslations({ locale, namespace: "Catalog" })]);
  return createPageMetadata({
    locale,
    section: "releases",
    title: t("releases"),
    description: t("releasesDescription"),
    siteName: catalog.label.name,
    canIndex: catalog.releases.length > 0,
  });
}
