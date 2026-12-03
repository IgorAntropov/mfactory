import assert from "node:assert/strict";
import test from "node:test";
import { resolveSeoSettings } from "../../src/shared/seo/settings.ts";

test("requires a configured origin and an explicit indexing switch", () => {
  assert.deepEqual(resolveSeoSettings({ enabled: true }), { origin: undefined, indexable: false });
  assert.deepEqual(resolveSeoSettings({ siteUrl: "https://label.example/", enabled: true }), {
    origin: "https://label.example",
    indexable: true,
  });
  assert.equal(resolveSeoSettings({ siteUrl: "https://label.example", enabled: false }).indexable, false);
});

test("disables indexing for preview builds and rejects malformed origins", () => {
  assert.equal(resolveSeoSettings({ siteUrl: "https://label.example", enabled: true, preview: true }).indexable, false);
  assert.throws(() => resolveSeoSettings({ siteUrl: "https://label.example/subdir", enabled: true }), /origin/);
  assert.throws(() => resolveSeoSettings({ siteUrl: "http://label.example", enabled: true }), /origin/);
});
