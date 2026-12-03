import assert from "node:assert/strict";
import test from "node:test";
import { validateCatalog } from "../../src/entities/catalog/model/validate-catalog.ts";

function content() {
  return {
    label: { name: "Label", copyrightFrom: 2026 },
    artists: [{ id: "artist", slug: "artist", name: "Artist", status: "published", genres: ["house"] }],
    releases: [{ id: "release", slug: "release", title: "Release", status: "published", artistIds: ["artist"], releaseDate: "2026-01-01", genres: ["house"] }],
    tracks: [{ id: "track", releaseId: "release", artistIds: ["artist"], title: "Track", genre: "house", durationSeconds: 127, position: 1 }],
  };
}

test("accepts a related artist, release and track", () => {
  const valid = content();
  assert.equal(validateCatalog(valid), valid);
});

test("rejects duplicated slugs, missing records and draft artists in public releases", () => {
  const duplicate = content();
  duplicate.artists.push({ ...duplicate.artists[0], id: "different" });
  assert.throws(() => validateCatalog(duplicate), /slug/);

  const missing = content();
  missing.tracks[0].releaseId = "missing";
  assert.throws(() => validateCatalog(missing), /unknown release/);

  const draft = content();
  draft.artists[0].status = "draft";
  assert.throws(() => validateCatalog(draft), /draft artist/);
});

test("rejects conflicting track positions and invalid dates", () => {
  const duplicate = content();
  duplicate.tracks.push({ ...duplicate.tracks[0], id: "second" });
  assert.throws(() => validateCatalog(duplicate), /position/);

  const invalid = content();
  invalid.releases[0].releaseDate = "2026-02-31";
  assert.throws(() => validateCatalog(invalid), /release date/);
});
