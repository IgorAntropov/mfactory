import type { Locale } from "@/shared/i18n/routing";

export const genres = ["house", "techHouse"] as const;

export type Genre = typeof genres[number];

export type Track = {
  id: string;
  title: string;
  genre: Genre;
  durationSeconds: number;
  releaseYear: number;
  cover: string;
  audioUrl?: string;
  waveformUrl?: string;
  description?: string;
  platforms?: readonly { name: string; url: string }[];
};

export type Artist = {
  id: string;
  name: string;
  portrait: string;
  bio?: string;
  tracks: readonly Track[];
};

export type PublicationStatus = "draft" | "published";
export type LocalizedText = Partial<Record<Locale, string>>;
export type PlatformLink = { name: string; url: string };
export type SocialLink = PlatformLink & {
  platform: "instagram" | "threads" | "telegram";
  caption: string;
};

export type Label = {
  name: string;
  copyrightFrom: number;
  description?: LocalizedText;
  contacts?: readonly SocialLink[];
  location?: { name: Record<Locale, string>; mapUrl: string };
};

export type CatalogArtist = {
  id: string;
  slug: string;
  name: string;
  status: PublicationStatus;
  genres: readonly Genre[];
  portrait?: string;
  bio?: LocalizedText;
  platforms?: readonly PlatformLink[];
};

export type CatalogRelease = {
  id: string;
  slug: string;
  title: string;
  status: PublicationStatus;
  artistIds: readonly string[];
  releaseDate: string;
  genres: readonly Genre[];
  cover?: string;
  description?: LocalizedText;
  platforms?: readonly PlatformLink[];
};

export type CatalogTrack = {
  id: string;
  releaseId: string;
  title: string;
  artistIds: readonly string[];
  genre: Genre;
  position: number;
  durationSeconds: number;
  version?: string;
  cover?: string;
  audioUrl?: string;
  waveformUrl?: string;
  platforms?: readonly PlatformLink[];
};

export type CatalogContent = {
  label: Label;
  artists: readonly CatalogArtist[];
  releases: readonly CatalogRelease[];
  tracks: readonly CatalogTrack[];
};
