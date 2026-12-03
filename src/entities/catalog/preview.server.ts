import { readFile } from "node:fs/promises";
import { join } from "node:path";
import type { Locale } from "@/shared/i18n/routing";
import { publicAssetPath, staticPages } from "@/shared/routes/paths";
import type { Artist, Track } from "./model/catalog";

type Localized = Partial<Record<Locale, string>>;
type LocalTrack = Omit<Track, "description"> & { description?: Localized };
type LocalArtist = Omit<Artist, "bio" | "tracks"> & { bio?: Localized; tracks: LocalTrack[] };
type LocalCatalog = { featuredIndex: number; artists: LocalArtist[] };
export type LandingPreview = {
  headline: string;
  intro: string;
  description: string;
  contacts: Record<"collaboration" | "booking" | "demos", string>;
};

const previewAssets = /^(?:(?:covers|portraits)\/[a-z\d_-]+\.(?:webp|png)|sample\.(?:mp3|wav|peaks\.json))$/i;
const contentTypes = { webp: "image/webp", png: "image/png", mp3: "audio/mpeg", wav: "audio/wav", json: "application/json" } as const;

export const isCatalogPreviewEnabled = () => process.env.MFACTORY_CATALOG_PREVIEW === "1";

async function readCatalogFile(file: string) {
  try {
    if (staticPages) {
      return await readFile(join(process.cwd(), "public/demo", file));
    }

    if (process.env.MFACTORY_CATALOG_FIXTURE === "1") {
      return await readFile(join(process.cwd(), ".local/catalog-fixture", file));
    }
    return await readFile(join(process.cwd(), "docs/artist-carousel/catalog", file));
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return null;
    throw error;
  }
}

export async function getPreviewCatalog(locale: Locale) {
  if (!isCatalogPreviewEnabled()) return null;

  const source = await readCatalogFile("catalog.json");
  if (!source) return null;

  const { featuredIndex, artists } = JSON.parse(source.toString("utf8")) as LocalCatalog;
  if (!artists.length) return null;

  return {
    featuredIndex: Math.min(Math.max(0, featuredIndex), artists.length - 1),
    artists: artists.map(({ bio, portrait, tracks, ...artist }): Artist => ({
      ...artist,
      portrait: previewUrl(portrait),
      bio: bio?.[locale] ?? bio?.en,
      tracks: tracks.map(({ description, cover, audioUrl, waveformUrl, ...track }) => ({
        ...track,
        cover: previewUrl(cover),
        audioUrl: audioUrl ? previewUrl(audioUrl) : undefined,
        waveformUrl: waveformUrl ? previewUrl(waveformUrl) : undefined,
        description: description?.[locale] ?? description?.en,
      })),
    })),
  };
}

export async function getPreviewLanding(locale: Locale): Promise<LandingPreview | null> {
  if (!isCatalogPreviewEnabled()) return null;

  const file = await readCatalogFile("landing.json");
  if (!file) return null;

  const messages = JSON.parse(file.toString("utf8")) as Partial<Record<Locale, LandingPreview>>;
  return messages[locale] ?? messages.en ?? null;
}

function previewUrl(file: string) {
  if (!previewAssets.test(file)) throw new Error(`Invalid preview asset: ${file}`);
  return staticPages ? publicAssetPath(`/demo/${file}`) : `/catalog-preview/${file}`;
}

export async function getPreviewAsset(file: string) {
  if (!isCatalogPreviewEnabled() || !previewAssets.test(file)) return null;

  const bytes = await readCatalogFile(file);
  if (!bytes) return null;

  const extension = file.slice(file.lastIndexOf(".") + 1).toLowerCase() as keyof typeof contentTypes;
  return { bytes: new Uint8Array(bytes), contentType: contentTypes[extension] };
}
