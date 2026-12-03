import Image from "next/image";
import Link from "next/link";
import { getTranslations } from "next-intl/server";
import type { ReactNode } from "react";
import { GenreBadge, type CatalogArtist, type CatalogRelease, type CatalogTrack, type LocalizedText, type PlatformLink } from "@/entities/catalog";
import { getCatalog } from "@/entities/catalog/index.server";
import { TrackPlayButton } from "@/features/play-track";
import type { Locale } from "@/shared/i18n/routing";
import { formatDuration } from "@/shared/lib/format-duration";
import { sitePath } from "@/shared/routes/paths";
import { Heading, Text } from "@/shared/ui";

const contentWidth = "mx-auto w-full max-w-6xl px-5 py-10 sm:px-8 sm:py-16";
const cards = "grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4";

function translate(text: LocalizedText | undefined, locale: Locale) {
  return text?.[locale] ?? text?.en;
}

function formatDate(date: string, locale: Locale) {
  const format: Intl.DateTimeFormatOptions = { year: "numeric", timeZone: "UTC" };
  if (date.length > 4) Object.assign(format, { month: "long", day: "numeric" });
  return new Intl.DateTimeFormat(locale, format).format(new Date(date));
}

function CatalogImage({ src, sizes, className }: { src?: string; sizes: string; className: string }) {
  if (!src) return null;
  return (
    <div className={`relative aspect-square overflow-hidden rounded-lg bg-card ${className}`}>
      <Image
        src={src}
        alt=""
        fill
        sizes={sizes}
        className="object-cover"
        unoptimized={!src.startsWith("/") || src.startsWith("/catalog-preview/")}
      />
    </div>
  );
}

function CatalogCard({ href, name, image, children }: { href: string; name: string; image?: string; children?: ReactNode }) {
  return (
    <li className="min-w-0">
      <Link href={href} className="group grid gap-2 rounded-lg outline-offset-4 focus-visible:outline-2 focus-visible:outline-ring" aria-label={name}>
        <CatalogImage src={image} sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 260px" className="w-full" />
        <span className="min-w-0 break-words font-semibold group-hover:text-primary" dir="auto">{name}</span>
        {children}
      </Link>
    </li>
  );
}

function PlatformLinks({ links, title }: { links?: readonly PlatformLink[]; title: string }) {
  if (!links?.length) return null;
  return (
    <nav aria-label={title} className="flex flex-wrap gap-2">
      {links.map(({ name, url }) => (
        <a
          key={url}
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-11 items-center rounded-md border px-3 text-sm hover:border-primary focus-visible:outline-2 focus-visible:outline-ring"
        >
          {name}
        </a>
      ))}
    </nav>
  );
}

export async function CatalogIndex({ locale, section }: { locale: Locale; section: "artists" | "releases" }) {
  const [catalog, t] = await Promise.all([getCatalog(locale), getTranslations({ locale, namespace: "Catalog" })]);
  const entries = section === "artists"
    ? catalog.artists.map((artist) => ({ slug: artist.slug, name: artist.name, image: artist.portrait, date: undefined }))
    : catalog.releases.map((release) => ({ slug: release.slug, name: release.title, image: release.cover, date: release.releaseDate }));

  return (
    <main id="main-content" tabIndex={-1} className={contentWidth}>
      <Heading as="h1" variant="display" className="mb-8">{t(section)}</Heading>
      {entries.length ? (
        <ul className={cards}>
          {entries.map(({ slug, name, image, date }) => (
            <CatalogCard key={slug} href={sitePath(locale, section, slug)} name={name} image={image}>
              {date && <time className="text-sm text-muted-foreground" dateTime={date}>{formatDate(date, locale)}</time>}
            </CatalogCard>
          ))}
        </ul>
      ) : <Text variant="muted">{t(section === "artists" ? "noArtists" : "noReleases")}</Text>}
    </main>
  );
}

function ArtistCredits({ artists, locale }: { artists: readonly CatalogArtist[]; locale: Locale }) {
  return (
    <ul className="flex flex-wrap gap-x-3 gap-y-1">
      {artists.map(({ id, name, slug }) => (
        <li key={id}>
          <Link className="text-primary underline-offset-4 hover:underline" href={sitePath(locale, "artists", slug)} dir="auto">{name}</Link>
        </li>
      ))}
    </ul>
  );
}

async function TrackList({ tracks, artists, releases, locale }: {
  tracks: readonly CatalogTrack[];
  artists: readonly CatalogArtist[];
  releases: readonly CatalogRelease[];
  locale: Locale;
}) {
  const t = await getTranslations({ locale, namespace: "ArtistCarousel" });
  return (
    <ol className="divide-y border-y">
      {tracks.map((track) => {
        const credits = artists.filter(({ id }) => track.artistIds.includes(id));
        return (
          <li key={track.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 py-3">
            <div className="grid min-w-0 gap-1">
              <span className="break-words font-semibold" dir="auto">{track.title}</span>
              {track.version && <span className="text-sm text-muted-foreground" dir="auto">{track.version}</span>}
              <ArtistCredits artists={credits} locale={locale} />
              <PlatformLinks links={track.platforms} title={t("platforms")} />
            </div>
            <div className="flex items-center gap-2">
              <bdi className="text-sm tabular-nums text-muted-foreground">{formatDuration(track.durationSeconds)}</bdi>
              {track.audioUrl && (
                <TrackPlayButton
                  track={{
                    id: track.id,
                    artist: credits.map(({ name }) => name).join(", "),
                    title: track.title,
                    audioUrl: track.audioUrl,
                    cover: track.cover ?? releases.find(({ id }) => id === track.releaseId)?.cover,
                    waveformUrl: track.waveformUrl,
                  }}
                  playLabel={t("play", { track: track.title })}
                  pauseLabel={t("pause", { track: track.title })}
                />
              )}
            </div>
          </li>
        );
      })}
    </ol>
  );
}

export async function ArtistPage({ artist, artists, releases, tracks, locale }: {
  artist: CatalogArtist; artists: readonly CatalogArtist[]; releases: readonly CatalogRelease[]; tracks: readonly CatalogTrack[]; locale: Locale;
}) {
  const [t, g] = await Promise.all([getTranslations({ locale, namespace: "Catalog" }), getTranslations({ locale, namespace: "ArtistCarousel" })]);
  const bio = translate(artist.bio, locale);
  return (
    <main id="main-content" tabIndex={-1} className={contentWidth}>
      <Link href={sitePath(locale, "artists")} className="text-primary underline-offset-4 hover:underline">{t("artists")}</Link>
      <header className="my-7 grid items-end gap-6 sm:grid-cols-[auto_1fr]">
        <CatalogImage src={artist.portrait} sizes="(max-width: 640px) 160px, 224px" className="w-40 sm:w-56" />
        <div className="grid min-w-0 gap-3">
          <Heading as="h1" variant="display" dir="auto" className="break-words">{artist.name}</Heading>
          {!!artist.genres.length && (
            <div className="flex flex-wrap gap-2">
              {artist.genres.map((genre) => <GenreBadge key={genre} genre={genre}>{g(genre)}</GenreBadge>)}
            </div>
          )}
          {bio && <Text className="max-w-prose">{bio}</Text>}
          <PlatformLinks links={artist.platforms} title={g("platforms")} />
        </div>
      </header>
      {!!releases.length && (
        <section className="mt-10">
          <Heading as="h2" className="mb-4">{t("releases")}</Heading>
          <ul className={cards}>
            {releases.map((release) => <CatalogCard key={release.id} href={sitePath(locale, "releases", release.slug)} name={release.title} image={release.cover} />)}
          </ul>
        </section>
      )}
      {!!tracks.length && (
        <section className="mt-10">
          <Heading as="h2" className="mb-4">{g("tracks")}</Heading>
          <TrackList tracks={tracks} artists={artists} releases={releases} locale={locale} />
        </section>
      )}
    </main>
  );
}

export async function ReleasePage({ release, artists, tracks, locale }: {
  release: CatalogRelease; artists: readonly CatalogArtist[]; tracks: readonly CatalogTrack[]; locale: Locale;
}) {
  const [t, g] = await Promise.all([getTranslations({ locale, namespace: "Catalog" }), getTranslations({ locale, namespace: "ArtistCarousel" })]);
  const description = translate(release.description, locale);
  const releaseArtists = artists.filter(({ id }) => release.artistIds.includes(id));
  return (
    <main id="main-content" tabIndex={-1} className={contentWidth}>
      <Link href={sitePath(locale, "releases")} className="text-primary underline-offset-4 hover:underline">{t("releases")}</Link>
      <header className="my-7 grid items-end gap-6 sm:grid-cols-[auto_1fr]">
        <CatalogImage src={release.cover} sizes="(max-width: 640px) 160px, 224px" className="w-40 sm:w-56" />
        <div className="grid min-w-0 gap-3">
          <Heading as="h1" variant="display" dir="auto" className="break-words">{release.title}</Heading>
          <dl className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <dt className="text-sm text-muted-foreground">{t("releaseArtist", { count: releaseArtists.length })}</dt>
            <dd><ArtistCredits artists={releaseArtists} locale={locale} /></dd>
          </dl>
          <div className="flex flex-wrap items-center gap-2">
            <time dateTime={release.releaseDate} className="text-sm text-muted-foreground">{formatDate(release.releaseDate, locale)}</time>
            {release.genres.map((genre) => <GenreBadge key={genre} genre={genre}>{g(genre)}</GenreBadge>)}
          </div>
          {description && <Text className="max-w-prose">{description}</Text>}
          <PlatformLinks links={release.platforms} title={g("platforms")} />
        </div>
      </header>
      {!!tracks.length && (
        <section className="mt-10">
          <Heading as="h2" className="mb-4">{g("tracks")}</Heading>
          <TrackList tracks={tracks} artists={artists} releases={[release]} locale={locale} />
        </section>
      )}
    </main>
  );
}
