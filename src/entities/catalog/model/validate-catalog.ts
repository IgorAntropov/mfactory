import type { CatalogContent } from "./catalog";

function unique<T>(values: readonly T[], key: (value: T) => string, name: string) {
  const keys = new Map<string, T>();
  for (const value of values) {
    const id = key(value);
    if (!id || keys.has(id)) throw new Error(`Invalid or duplicated ${name}: ${id}`);
    keys.set(id, value);
  }
  return keys;
}

function slugs(entries: readonly { slug: string }[], label: string) {
  unique(entries, (entry) => entry.slug, `${label} slug`);
  for (const { slug } of entries) {
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) throw new Error(`Invalid ${label} slug: ${slug}`);
  }
}

function validDate(date: string) {
  if (/^\d{4}$/.test(date)) return true;
  return /^\d{4}-\d{2}-\d{2}$/.test(date)
    && new Date(date).toJSON()?.slice(0, 10) === date;
}

export function validateCatalog(catalog: CatalogContent): CatalogContent {
  const artists = unique(catalog.artists, (artist) => artist.id, "artist id");
  const releases = unique(catalog.releases, (release) => release.id, "release id");
  unique(catalog.tracks, (track) => track.id, "track id");
  unique(catalog.tracks, (track) => JSON.stringify([track.releaseId, track.position]), "track position");
  slugs(catalog.artists, "artist");
  slugs(catalog.releases, "release");

  function validateArtists(ids: readonly string[], label: string, published: boolean) {
    if (!ids.length || new Set(ids).size !== ids.length) throw new Error(`Invalid artist list on ${label}`);
    for (const id of ids) {
      const artist = artists.get(id);
      if (!artist) throw new Error(`Unknown artist ${id} on ${label}`);
      if (published && artist.status !== "published") throw new Error(`Published ${label} references draft artist ${id}`);
    }
  }

  for (const release of catalog.releases) {
    if (!validDate(release.releaseDate)) throw new Error(`Invalid release date: ${release.id}`);
    validateArtists(release.artistIds, `release ${release.id}`, release.status === "published");
  }

  for (const track of catalog.tracks) {
    const release = releases.get(track.releaseId);
    if (!release) throw new Error(`Track ${track.id} has unknown release ${track.releaseId}`);
    if (!Number.isSafeInteger(track.position) || track.position < 1) throw new Error(`Invalid track position: ${track.id}`);
    if (!Number.isSafeInteger(track.durationSeconds) || track.durationSeconds < 1) throw new Error(`Invalid track duration: ${track.id}`);
    validateArtists(track.artistIds, `track ${track.id}`, release.status === "published");
  }

  return catalog;
}
