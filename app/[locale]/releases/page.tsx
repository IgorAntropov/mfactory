import { hasLocale } from "next-intl";
import { notFound } from "next/navigation";
import { CatalogIndex } from "@/_pages/catalog";
import { routing } from "@/shared/i18n/routing";

export default async function Page({ params }: PageProps<"/[locale]/releases">) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  return <CatalogIndex locale={locale} section="releases" />;
}
