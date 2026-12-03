import { hasLocale } from "next-intl";
import { getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";
import { ReleasePage } from "@/_pages/catalog";
import { getCatalog } from "@/entities/catalog/index.server";
import { createPageMetadata } from "@/shared/seo/metadata";
import { routing } from "@/shared/i18n/routing";

export const dynamicParams = false;

export async function generateStaticParams({ params: { locale } }: { params: { locale: string } }) {
  if (!hasLocale(routing.locales, locale)) return [];
  return (await getCatalog(locale)).releases.map(({ slug }) => ({ slug }));
}

export default async function Page({ params }: PageProps<"/[locale]/releases/[slug]">) {
  const { locale, slug } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  const catalog = await getCatalog(locale);
  const release = catalog.releases.find((entry) => entry.slug === slug);
  if (!release) notFound();
  const tracks = catalog.tracks.filter(({ releaseId }) => releaseId === release.id).sort((a, b) => a.position - b.position);
  return <ReleasePage release={release} artists={catalog.artists} tracks={tracks} locale={locale} />;
}

export async function generateMetadata({ params }: PageProps<"/[locale]/releases/[slug]">) {
  const { locale, slug } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  const [catalog, t] = await Promise.all([getCatalog(locale), getTranslations({ locale, namespace: "Catalog" })]);
  const release = catalog.releases.find((entry) => entry.slug === slug);
  if (!release) notFound();
  return createPageMetadata({
    locale,
    section: "releases",
    slug,
    title: release.title,
    description: release.description?.[locale] ?? t("releaseDescription", { name: release.title }),
    image: release.cover,
    siteName: catalog.label.name,
    publicPage: release.status === "published",
  });
}
