import { expect, test } from "@playwright/test";

test("renders local home sections and opens a release from the landing page", async ({ page, request }) => {
  await page.goto("/ru");
  await expect(page.getByRole("heading", { name: "Музыкальный лейбл", exact: true })).toBeVisible();
  await expect(page.getByRole("heading", { name: "О лейбле", exact: true })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Контакты", exact: true })).toBeVisible();
  await expect(page.getByText("Example label description", { exact: true })).toBeVisible();

  await page.getByRole("link", { name: "Смотреть релизы", exact: true }).click();
  await expect(page).toHaveURL(/\/ru#releases$/);
  const releases = page.getByRole("region", { name: "Последние релизы" });
  await expect(releases).toBeFocused();
  await expect.poll(() => releases.evaluate((section) => Math.abs(section.getBoundingClientRect().top))).toBeLessThan(3);
  await releases.getByRole("link", { name: /Artist 1/ }).click();
  await expect(page).toHaveURL(/\/ru\/releases\/1-2026$/);
  expect((await request.get("/catalog-preview/landing.json")).status()).toBe(404);
});

test("follows landing anchors with the user's motion preference", async ({ page }) => {
  await page.addInitScript(() => {
    const scrollIntoView = Element.prototype.scrollIntoView;
    Element.prototype.scrollIntoView = function (options) {
      if (typeof options === "object" && options.behavior) {
        this.setAttribute("data-test-scroll-behavior", options.behavior);
      }
      scrollIntoView.call(this, options);
    };
  });

  await page.goto("/en");
  const releases = page.getByRole("link", { name: "Explore releases" });
  await releases.focus();
  await page.keyboard.press("Enter");
  await expect(page.locator("#releases")).toHaveAttribute("data-test-scroll-behavior", "smooth");
  await expect(page.locator("#releases")).toBeFocused();

  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.getByRole("link", { name: "About the label" }).click();
  await expect(page).toHaveURL(/\/en#about$/);
  await expect(page.locator("#about")).toHaveAttribute("data-test-scroll-behavior", "instant");
  await expect(page.locator("#about")).toBeFocused();
});

test("shows track artwork and credits and exposes the label social links", async ({ page }) => {
  await page.goto("/en");
  const selection = page.getByRole("region", { name: "Track selection" });
  const track = selection.getByRole("listitem").filter({ hasText: "Track 1.2" });
  await expect(track.locator("img")).toHaveAttribute("src", "/catalog-preview/covers/alternate.png");
  await expect(track.getByText("Artist 1", { exact: true })).toBeVisible();
  await expect(track.getByText("House", { exact: true })).toHaveAttribute("data-genre", "house");
  await expect(track.getByText("5:38", { exact: true })).toBeVisible();
  await expect(track.getByRole("button", { name: "Play “Track 1.2”" })).toBeVisible();
  expect(await page.locator("audio").getAttribute("src")).toBeNull();

  const links = page.getByRole("navigation", { name: "Social media" });
  await expect(links.getByRole("link", { name: "Instagram @mfactory.records" })).toHaveAttribute("href", "https://www.instagram.com/mfactory.records/");
  await expect(links.getByRole("link", { name: "Instagram @makid_factory_music" })).toHaveAttribute("href", "https://www.instagram.com/makid_factory_music/");
  await expect(links.getByRole("link", { name: "Threads @mfactory.records" })).toHaveAttribute("href", "https://www.threads.com/@mfactory.records");
  await expect(links.getByRole("link", { name: "Telegram @MAKID_mfm" })).toHaveAttribute("href", "https://t.me/MAKID_mfm");
});
