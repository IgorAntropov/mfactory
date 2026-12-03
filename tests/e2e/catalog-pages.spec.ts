import { expect, test } from "@playwright/test";

test("links artist and release pages in the current locale", async ({ page }) => {
  const overview = await page.goto("/ru/artists");
  expect(overview?.status()).toBe(200);
  expect(await overview!.text()).toContain("Artist 3");
  await page.getByRole("link", { name: "Artist 3", exact: true }).click();
  await expect(page).toHaveURL(/\/ru\/artists\/3$/);
  await expect(page.getByRole("heading", { name: "Artist 3", exact: true })).toBeVisible();
  await expect(page.getByText("House", { exact: true })).toHaveAttribute("data-genre", "house");

  await page.getByRole("link", { name: "Artist 3 · 2026", exact: true }).click();
  await expect(page).toHaveURL(/\/ru\/releases\/3-2026$/);
  await expect(page.getByText("Исполнитель", { exact: true })).toBeVisible();
  await expect(page.getByText("Tech House", { exact: true })).toHaveAttribute("data-genre", "techHouse");
  await expect(page.getByText("Track 3.2", { exact: true })).toBeVisible();
  expect(await page.locator("audio").getAttribute("src")).toBeNull();
  await page.getByRole("link", { name: "Artist 3", exact: true }).first().click();
  await expect(page).toHaveURL(/\/ru\/artists\/3$/);
});

test("serves Arabic catalog HTML and rejects unknown records", async ({ page, request }) => {
  const release = await page.goto("/ar/releases/3-2026");
  expect(release?.status()).toBe(200);
  await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
  await expect(page.getByText("الفنان", { exact: true })).toBeVisible();
  await expect(page.getByRole("heading", { name: "المقطوعات" })).toBeVisible();
  expect((await request.get("/en/artists/unknown-artist")).status()).toBe(404);
  expect((await request.get("/en/releases/unknown-release")).status()).toBe(404);
});

test("keeps the active audio player across artist and release links", async ({ page }) => {
  await page.goto("/en/releases/3-2026");
  await page.getByRole("button", { name: "Play “Track 3.1”" }).click();
  const player = page.getByRole("region", { name: "Audio player" });
  await expect(player.getByText("Track 3.1", { exact: true })).toBeVisible();
  await page.getByRole("link", { name: "Artist 3", exact: true }).first().click();
  await expect(page).toHaveURL(/\/en\/artists\/3$/);
  await expect(player.getByText("Track 3.1", { exact: true })).toBeVisible();
  await expect(page.locator("audio")).toHaveCount(1);
  await player.getByRole("button", { name: "Close player" }).click();
  await expect(player).toBeHidden();
});
