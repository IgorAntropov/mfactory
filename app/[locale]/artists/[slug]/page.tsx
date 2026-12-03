import { hasLocale } from "next-intl";
import { notFound } from "next/navigation";
import { ArtistPage } from "@/_pages/catalog";
import { getCatalog } from "@/entities/catalog/index.server";
import { routing } from "@/shared/i18n/routing";

export const dynamicParams = false;

export async function generateStaticParams({ params: { locale } }: { params: { locale: string } }) {
  if (!hasLocale(routing.locales, locale)) return [];
  return (await getCatalog(locale)).artists.map(({ slug }) => ({ slug }));
}

export default async function Page({ params }: PageProps<"/[locale]/artists/[slug]">) {
  const { locale, slug } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  const catalog = await getCatalog(locale);
  const artist = catalog.artists.find((entry) => entry.slug === slug);
  if (!artist) notFound();
  const tracks = catalog.tracks.filter(({ artistIds }) => artistIds.includes(artist.id));
  const releaseIds = new Set(tracks.map(({ releaseId }) => releaseId));
  const releases = catalog.releases.filter(({ id, artistIds }) => releaseIds.has(id) || artistIds.includes(artist.id));
  return <ArtistPage artist={artist} artists={catalog.artists} tracks={tracks} releases={releases} locale={locale} />;
}
