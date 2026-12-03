import Image from "next/image";
import Link from "next/link";
import { getTranslations } from "next-intl/server";
import type { ReactNode } from "react";
import { GenreBadge, type CatalogContent, type CatalogRelease } from "@/entities/catalog";
import type { LandingPreview } from "@/entities/catalog/index.server";
import { TrackPlayButton } from "@/features/play-track";
import type { Locale } from "@/shared/i18n/routing";
import { formatDuration } from "@/shared/lib/format-duration";
import { sitePath } from "@/shared/routes/paths";
import { Button, Heading, SmoothAnchor, Text } from "@/shared/ui";
import { HomeContacts } from "./home-contacts";

const wrap = "mx-auto w-full max-w-6xl px-5 sm:px-8";
const section = `${wrap} py-12 md:py-18`;

function ReleaseImage({ image, sizes, eager = false }: { image: string; sizes: string; eager?: boolean }) {
  return (
    <Image
      src={image}
      alt=""
      fill
      sizes={sizes}
      loading={eager ? "eager" : undefined}
      fetchPriority={eager ? "high" : undefined}
      className="object-cover transition-transform duration-300 group-hover:scale-[1.025] motion-reduce:transition-none"
      unoptimized={!image.startsWith("/") || image.startsWith("/catalog-preview/")}
    />
  );
}

export async function HomeSections({ landing, catalog, featuredArtistId, locale, artists }: {
  landing: LandingPreview;
  catalog: CatalogContent;
  featuredArtistId?: string;
  locale: Locale;
  artists: ReactNode;
}) {
  const [t, g, a] = await Promise.all([
    getTranslations({ locale, namespace: "Home" }),
    getTranslations({ locale, namespace: "Catalog" }),
    getTranslations({ locale, namespace: "ArtistCarousel" }),
  ]);
  const selectedRelease = catalog.releases.find(({ artistIds }) => artistIds.includes(featuredArtistId ?? "")) ?? catalog.releases[0];
  const recent = [...catalog.releases].sort((first, second) => second.releaseDate.localeCompare(first.releaseDate)).slice(0, 3);
  const releases = new Map(catalog.releases.map((release) => [release.id, release]));
  const names = new Map(catalog.artists.map(({ id, name }) => [id, name]));
  const genres = [...new Set(catalog.releases.flatMap((release) => release.genres))];
  const pickedTracks = recent.flatMap((release) => catalog.tracks.filter(({ releaseId }) => release.id === releaseId).slice(0, 2));

  function credits(release: CatalogRelease) {
    return release.artistIds.map((id) => names.get(id)).filter(Boolean).join(", ");
  }

  return (
    <>
      <section className={`${wrap} grid items-center gap-8 pb-12 pt-9 md:min-h-[min(42rem,80vh)] md:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] md:gap-12 md:py-16`}>
        <div className="grid gap-4">
          <Heading as="h1" variant="display" className="max-w-[13ch] text-[clamp(2.85rem,7.1vw,6.6rem)] leading-[.98] tracking-[-.05em]" dir="auto">
            {landing.headline}
          </Heading>
          <Text className="max-w-[40ch] text-lg text-muted-foreground sm:text-xl">{landing.intro}</Text>
          <div className="mt-2 flex flex-wrap gap-3">
            <Button asChild size="lg" className="min-h-11"><SmoothAnchor href="#releases">{t("browseReleases")}</SmoothAnchor></Button>
            <Button asChild variant="outline" size="lg" className="min-h-11"><SmoothAnchor href="#about">{t("about")}</SmoothAnchor></Button>
          </div>
          <Text variant="muted">{t("previewNote")}</Text>
        </div>
        {selectedRelease?.cover && (
          <Link
            href={sitePath(locale, "releases", selectedRelease.slug)}
            aria-label={selectedRelease.title}
            className="group relative aspect-square w-full max-w-xl justify-self-end overflow-hidden rounded-xl border border-border focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
          >
            <ReleaseImage image={selectedRelease.cover} sizes="(max-width: 768px) 90vw, 480px" eager />
          </Link>
        )}
      </section>

      <section id="about" tabIndex={-1} aria-labelledby="about-title" className={`${section} grid gap-5 border-t md:grid-cols-[1fr_1.5fr]`}>
        <Heading id="about-title" as="h2">{t("about")}</Heading>
        <div className="grid max-w-prose gap-4">
          <Text className="text-lg text-muted-foreground sm:text-xl">{landing.description}</Text>
          {!!genres.length && (
            <div className="flex flex-wrap gap-2">
              {genres.map((genre) => <GenreBadge key={genre} genre={genre}>{a(genre)}</GenreBadge>)}
            </div>
          )}
        </div>
      </section>

      {artists}

      <section id="releases" tabIndex={-1} aria-labelledby="home-releases-title" className={section}>
        <div className="mb-6 flex flex-wrap items-baseline justify-between gap-3">
          <Heading id="home-releases-title" as="h2">{t("latestReleases")}</Heading>
          <Link href={sitePath(locale, "releases")} className="text-sm text-primary underline-offset-4 hover:underline">{g("releases")}</Link>
        </div>
        <ul className="grid gap-6 sm:grid-cols-3">
          {recent.map((release) => (
            <li key={release.id} className="min-w-0">
              <Link href={sitePath(locale, "releases", release.slug)} className="group grid gap-2 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring">
                {release.cover && (
                  <span className="relative block aspect-square overflow-hidden rounded-lg border border-border">
                    <ReleaseImage image={release.cover} sizes="(max-width: 640px) 90vw, 350px" />
                  </span>
                )}
                <span className="break-words font-semibold group-hover:text-primary" dir="auto">{release.title}</span>
                <span className="text-sm text-muted-foreground" dir="auto">{credits(release)}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {!!pickedTracks.length && (
        <section aria-labelledby="home-track-title" className={`${section} grid gap-6 border-t`}>
          <Heading id="home-track-title" as="h2">{t("trackSelection")}</Heading>
          <ul className="divide-y border-y">
            {pickedTracks.map((track) => {
              const release = releases.get(track.releaseId);
              if (!release) return null;
              const artist = track.artistIds.map((id) => names.get(id)).filter(Boolean).join(", ");
              const cover = track.cover ?? release.cover;

              return (
                <li key={track.id} className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-2.5 py-3 sm:gap-4">
                  <span className="relative size-12 overflow-hidden rounded-md bg-card sm:size-14" aria-hidden="true">
                    {cover && <ReleaseImage image={cover} sizes="(max-width: 639px) 48px, 56px" />}
                  </span>
                  <div className="grid min-w-0 gap-1 sm:grid-cols-[minmax(0,1fr)_9rem] sm:items-center sm:gap-4">
                    <div className="min-w-0">
                      <Link href={sitePath(locale, "releases", release.slug)} className="break-words font-semibold hover:text-primary" dir="auto">{track.title}</Link>
                      <Text variant="muted" className="break-words"><bdi>{artist}</bdi></Text>
                    </div>
                    <GenreBadge genre={track.genre}>{a(track.genre)}</GenreBadge>
                  </div>
                  <div className="grid grid-cols-[auto_2.75rem] items-center gap-2 sm:gap-3">
                    <bdi className="text-sm tabular-nums text-muted-foreground">{formatDuration(track.durationSeconds)}</bdi>
                    {track.audioUrl && (
                      <TrackPlayButton
                        track={{ id: track.id, artist, title: track.title, audioUrl: track.audioUrl, cover, waveformUrl: track.waveformUrl }}
                        playLabel={a("play", { track: track.title })}
                        pauseLabel={a("pause", { track: track.title })}
                      />
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      <HomeContacts locale={locale} links={catalog.label.contacts} notes={landing.contacts} />
    </>
  );
}
