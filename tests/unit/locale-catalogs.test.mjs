import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const locales = ["en", "ru", "ar"];

function messageKeys(messages, prefix = "") {
  return Object.entries(messages).flatMap(([key, value]) => {
    const path = `${prefix}${key}`;

    if (typeof value === "string") {
      assert.notEqual(value.trim(), "", `Empty translation: ${path}`);
      return [path];
    }

    assert.ok(value && typeof value === "object" && !Array.isArray(value), `Invalid message: ${path}`);
    return messageKeys(value, `${path}.`);
  });
}

test("Russian and Arabic contain the same nonempty message keys as English", async () => {
  const catalogs = await Promise.all(locales.map(async (locale) => {
    const url = new URL(`../../src/shared/i18n/messages/${locale}.json`, import.meta.url);
    return messageKeys(JSON.parse(await readFile(url, "utf8"))).sort();
  }));

  const [english, ...translations] = catalogs;
  assert.ok(english.length > 0);

  translations.forEach((keys, index) => {
    assert.deepEqual(keys, english, `Message keys for ${locales[index + 1]}`);
  });
});
