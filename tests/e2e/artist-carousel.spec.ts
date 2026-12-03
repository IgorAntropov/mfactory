import { expect, test } from "@playwright/test";

test("scrolls the artist rail to the top and restores the position on collapse", async ({ page }) => {
  await page.goto("/en");
  const rail = page.getByRole("group", { name: "Artist carousel" });
  const featured = rail.getByRole("button", { name: "Artist 3", exact: true });
  await featured.scrollIntoViewIfNeeded();
  const before = await page.evaluate(() => scrollY);
  await featured.click();
  await expect(featured).toHaveAttribute("aria-expanded", "true");
  await expect.poll(() => rail.evaluate((element) => Math.abs(element.getBoundingClientRect().top - 12))).toBeLessThan(3);

  const adjacent = rail.getByRole("button", { name: "Artist 4", exact: true });
  await adjacent.click();
  await expect(adjacent).toHaveAttribute("aria-expanded", "true");
  await adjacent.click();
  await expect(adjacent).toHaveAttribute("aria-expanded", "false");
  await expect.poll(() => page.evaluate((initial) => Math.abs(scrollY - initial), before)).toBeLessThan(3);
});

test("keeps the last artist track above the running player when scrolled into view", async ({ page }) => {
  await page.goto("/en");
  await page.getByRole("button", { name: "Artist 3", exact: true }).click();
  const panel = page.getByRole("region", { name: "Tracks", exact: true });
  await panel.getByRole("button", { name: "Play “Track 3.1”" }).click();
  const last = panel.getByRole("button", { name: "Play “Track 3.3”" });
  await last.evaluate((element) => element.scrollIntoView({ block: "end", behavior: "instant" }));
  await expect.poll(() => last.evaluate((element) => {
    const player = document.querySelector("[data-site-player]")!.getBoundingClientRect();
    return Math.ceil(element.getBoundingClientRect().bottom - player.top);
  })).toBeLessThanOrEqual(1);
});

test("serves byte ranges for preview audio and keeps catalog files private", async ({ request }) => {
  const audio = "/catalog-preview/sample.wav";
  const partial = await request.get(audio, { headers: { Range: "bytes=0-43" } });
  expect(partial.status()).toBe(206);
  expect(partial.headers()["content-range"]).toMatch(/^bytes 0-43\/\d+$/);
  expect((await partial.body()).length).toBe(44);
  const invalid = await request.get(audio, { headers: { Range: "bytes=9999999-" } });
  expect(invalid.status()).toBe(416);
  expect((await request.get("/catalog-preview/catalog.json")).status()).toBe(404);
});

test("centers artists, filters tracks and restores dialog focus", async ({ page, isMobile }) => {
  await page.goto("/ru");
  const section = page.getByRole("region", { name: "Артисты" });
  const featured = section.getByRole("button", { name: "Artist 3", exact: true });
  await expect(featured).toHaveAttribute("aria-current", "true");
  await featured.click();

  const catalog = section.getByRole("region", { name: "Треки" });
  await expect(catalog.getByRole("heading", { name: "House", exact: true })).toBeVisible();
  const house = catalog.getByRole("button", { name: "House", exact: true });
  await house.click();
  await expect(house).toHaveAttribute("aria-pressed", "true");
  await expect(catalog.getByRole("heading", { name: "Tech House", exact: true })).toBeHidden();

  const details = catalog.getByRole("button", { name: "Открыть трек «Track 3.1»" });
  await details.click();
  const dialog = page.getByRole("dialog", { name: "Track 3.1" });
  await expect(dialog.getByText("House", { exact: true })).toHaveAttribute("data-genre", "house");
  await expect(dialog.getByText("5:38", { exact: true })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(details).toBeFocused();

  await expect(section.getByRole("group", { name: "Навигация по артистам" })).toHaveCount(0);
  const next = section.getByRole("button", { name: "Artist 4", exact: true });
  await next.click();
  await expect(next).toHaveAttribute("aria-expanded", "true");
  await expect(catalog.getByText("Artist 4", { exact: true })).toBeVisible();
  if (!isMobile) {
    await section.getByRole("group", { name: "Лента артистов" }).hover();
    await page.mouse.wheel(0, 120);
    await expect(section.getByRole("button", { name: "Artist 5", exact: true })).toHaveAttribute("aria-current", "true");
    await expect(catalog.getByText("Artist 5", { exact: true })).toBeVisible();
  }
});

test("loads one audio source only after the dedicated Play button", async ({ page }) => {
  const mediaRequests: string[] = [];
  page.on("request", (request) => {
    if (request.resourceType() === "media" || new URL(request.url()).pathname.endsWith("/sample.wav")) {
      mediaRequests.push(request.url());
    }
  });

  await page.goto("/en");
  await page.getByRole("button", { name: "Artist 3", exact: true }).click();
  await page.getByRole("button", { name: "Open track “Track 3.1”" }).click();
  await page.getByRole("button", { name: "Close track details" }).click();
  await expect(page.locator("audio")).not.toHaveAttribute("src");
  expect(mediaRequests).toEqual([]);

  const panel = page.getByRole("region", { name: "Tracks", exact: true });
  const play = panel.getByRole("button", { name: "Play “Track 3.1”" });
  const bounds = await play.boundingBox();
  expect(bounds?.width).toBeGreaterThanOrEqual(44);
  expect(bounds?.height).toBeGreaterThanOrEqual(44);
  await play.click();

  const player = page.getByRole("region", { name: "Audio player" });
  await expect(player.getByText("Track 3.1", { exact: true })).toBeVisible();
  await expect.poll(() => page.locator("audio").evaluate((audio) => (audio as HTMLAudioElement).currentTime)).toBeGreaterThan(0);
  expect([...new Set(mediaRequests.map((url) => new URL(url).pathname))]).toEqual(["/catalog-preview/sample.wav"]);

  await player.getByRole("button", { name: "Pause “Track 3.1”" }).click();
  await expect.poll(() => page.locator("audio").evaluate((audio) => (audio as HTMLAudioElement).paused)).toBe(true);
  await player.getByRole("button", { name: "Play “Track 3.1”" }).click();
  await expect.poll(() => page.locator("audio").evaluate((audio) => (audio as HTMLAudioElement).paused)).toBe(false);
  await panel.getByRole("button", { name: "Play “Track 3.2”" }).click();
  await expect(player.getByText("Track 3.2", { exact: true })).toBeVisible();
  await expect(page.locator("audio")).toHaveCount(1);
  await player.getByRole("button", { name: "Close player" }).click();
  await expect(player).toBeHidden();
  await expect(page.locator("audio")).not.toHaveAttribute("src");
});

test("moves forward with the left arrow in Arabic without page overflow", async ({ page }) => {
  await page.goto("/ar");
  const section = page.getByRole("region", { name: "الفنانون" });
  const current = section.getByRole("button", { name: "Artist 3", exact: true });
  await current.focus();
  await page.keyboard.press("ArrowLeft");
  const next = section.getByRole("button", { name: "Artist 4", exact: true });
  await expect(next).toBeFocused();
  await expect(next).toHaveAttribute("aria-current", "true");
  await expect.poll(() => next.evaluate((button) => {
    const parent = button.parentElement!.getBoundingClientRect();
    const card = button.getBoundingClientRect();
    return Math.abs(card.x + card.width / 2 - parent.x - parent.width / 2);
  })).toBeLessThan(3);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
    await page.evaluate(() => innerWidth),
  );
});
