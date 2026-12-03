import type { Locale } from "@/shared/i18n/routing";
import { getPreviewCatalog } from "../preview.server";
import type { Artist, CatalogContent, CatalogRelease, CatalogTrack } from "./catalog";
import { publishedCatalog } from "./published-catalog";
import { validateCatalog } from "./validate-catalog";

export const label = publishedCatalog.label;

export function getPublicCatalog(): CatalogContent {
  const catalog = validateCatalog(publishedCatalog);
  const releases = catalog.releases.filter(({ status }) => status === "published");
  const releaseIds = new Set(releases.map(({ id }) => id));

  return {
    ...catalog,
    artists: catalog.artists.filter(({ status }) => status === "published"),
    releases,
    tracks: catalog.tracks.filter(({ releaseId }) => releaseIds.has(releaseId)),
  };
}

function fromPreview(artists: readonly Artist[], locale: Locale): CatalogContent {
  const releases: CatalogRelease[] = [];
  const tracks: CatalogTrack[] = [];
  const profiles = artists.map(({ tracks: artistTracks, ...artist }) => {
    const slug = artist.id.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    const grouped = Map.groupBy(artistTracks, (track) => track.releaseYear);

    for (const [year, entries] of grouped) {
      const releaseId = `${slug}-${year}`;
      releases.push({
        id: releaseId,
        slug: releaseId,
        title: `${artist.name} · ${year}`,
        status: "draft",
        artistIds: [artist.id],
        releaseDate: String(year),
        cover: entries[0].cover,
        genres: [...new Set(entries.map(({ genre }) => genre))],
      });
      entries.forEach((track, index) => {
        tracks.push({
          id: track.id,
          title: track.title,
          artistIds: [artist.id],
          releaseId,
          genre: track.genre,
          position: index + 1,
          durationSeconds: track.durationSeconds,
          cover: track.cover,
          audioUrl: track.audioUrl,
          waveformUrl: track.waveformUrl,
          platforms: track.platforms,
        });
      });
    }

    return {
      ...artist,
      slug,
      status: "draft" as const,
      genres: [...new Set(artistTracks.map(({ genre }) => genre))],
      bio: artist.bio ? { [locale]: artist.bio } : undefined,
    };
  });

  return validateCatalog({ label, artists: profiles, releases, tracks });
}

export async function getCatalog(locale: Locale) {
  const preview = await getPreviewCatalog(locale);
  return preview ? fromPreview(preview.artists, locale) : getPublicCatalog();
}
