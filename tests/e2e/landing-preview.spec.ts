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

test("shows track artwork and credits and links to the label's social profiles and city", async ({ page, context, isMobile }) => {
  await page.goto("/en");
  const selection = page.getByRole("region", { name: "Track selection" });
  const track = selection.getByRole("listitem").filter({ hasText: "Track 1.2" });
  await expect(track.locator("img")).toHaveAttribute("src", "/catalog-preview/covers/alternate.png");
  await expect(track.getByText("Artist 1", { exact: true })).toBeVisible();
  await expect(track.getByText("House", { exact: true })).toHaveAttribute("data-genre", "house");
  await expect(track.getByText("5:38", { exact: true })).toBeVisible();
  await expect(track.getByRole("button", { name: "Play “Track 1.2”" })).toBeVisible();
  expect(await page.locator("audio").getAttribute("src")).toBeNull();

  const contacts = page.getByRole("region", { name: "Contacts" });
  const links = contacts.getByRole("navigation", { name: "Social media" });
  const heading = await contacts.getByRole("heading").boundingBox();
  const socials = await links.boundingBox();
  if (isMobile) {
    expect(socials!.x + socials!.width / 2).toBeCloseTo(heading!.x + heading!.width / 2, 0);
  } else {
    expect(socials!.x).toBeCloseTo(heading!.x);
  }
  expect(socials!.y).toBeGreaterThan(heading!.y);
  const [labelInstagram, makidInstagram, threads, telegram] = await links.getByRole("link").evaluateAll((anchors) => anchors.map((anchor) => {
    const { x, y } = anchor.getBoundingClientRect();
    return { x, y };
  }));
  expect(threads.x).toBeCloseTo(labelInstagram.x);
  expect(telegram.x).toBeCloseTo(makidInstagram.x);
  expect(threads.y).toBeCloseTo(telegram.y);
  expect(threads.y).toBeGreaterThan(labelInstagram.y);
  for (const [platform, name, url] of [
    ["instagram", "Instagram @mfactory.records", "https://www.instagram.com/mfactory.records/"],
    ["instagram", "Instagram @makid_factory_music", "https://www.instagram.com/makid_factory_music/"],
    ["threads", "Threads @mfactory.records", "https://www.threads.com/@mfactory.records"],
    ["telegram", "Telegram @MAKID_mfm", "https://t.me/MAKID_mfm"],
  ]) {
    const link = links.getByRole("link", { name, exact: true });
    await expect(link).toHaveAttribute("href", url);
    await expect(link.locator("img")).toHaveAttribute("src", `/assets/social/${platform}.svg`);
    await expect(link).toHaveText(name.split(" ")[1]);
  }

  const mapUrl = "https://www.google.com/maps/search/?api=1&query=Dubai%2C%20United%20Arab%20Emirates";
  await context.route(mapUrl, (route) => route.fulfill({ contentType: "text/plain", body: "Dubai" }));
  const city = contacts.getByRole("link", { name: "Dubai" });
  const [map] = await Promise.all([page.waitForEvent("popup"), city.click()]);
  await expect(map).toHaveURL(mapUrl);
  await expect(page).toHaveURL(/\/en$/);
});
