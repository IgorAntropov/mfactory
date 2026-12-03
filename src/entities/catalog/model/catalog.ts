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
