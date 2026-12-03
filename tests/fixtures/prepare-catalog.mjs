import { copyFile, mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";

const root = ".local/catalog-fixture";

const artists = Array.from({ length: 5 }, (_, artistIndex) => {
  const artistNumber = artistIndex + 1;

  return {
    id: String(artistNumber),
    name: `Artist ${artistNumber}`,
    portrait: "portraits/fixture.png",
    tracks: ["house", "house", "techHouse"].map((genre, trackIndex) => {
      const id = `${artistNumber}.${trackIndex + 1}`;
      return {
        id,
        title: `Track ${id}`,
        genre,
        durationSeconds: 338,
        releaseYear: 2026,
        cover: "covers/fixture.png",
        audioUrl: "sample.wav",
      };
    }),
  };
});

const rate = 8000;
const dataLength = rate * 2 * 8;
const audio = Buffer.alloc(44 + dataLength);
audio.write("RIFF", 0);
audio.writeUInt32LE(36 + dataLength, 4);
audio.write("WAVEfmt ", 8);
audio.writeUInt32LE(16, 16);
audio.writeUInt16LE(1, 20);
audio.writeUInt16LE(1, 22);
audio.writeUInt32LE(rate, 24);
audio.writeUInt32LE(rate * 2, 28);
audio.writeUInt16LE(2, 32);
audio.writeUInt16LE(16, 34);
audio.write("data", 36);
audio.writeUInt32LE(dataLength, 40);

await Promise.all(["portraits", "covers"].map((directory) => mkdir(join(root, directory), { recursive: true })));
await Promise.all([
  writeFile(join(root, "catalog.json"), JSON.stringify({ featuredIndex: 2, artists })),
  writeFile(join(root, "sample.wav"), audio),
  copyFile("public/assets/player/vinyl-blank.png", join(root, "portraits/fixture.png")),
  copyFile("public/assets/player/vinyl-blank.png", join(root, "covers/fixture.png")),
]);
