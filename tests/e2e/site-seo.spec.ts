import { expect, test } from "@playwright/test";

test("renders localized canonical, alternates and share metadata in the HTML", async ({ page }) => {
  const response = await page.goto("/ru");
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", "https://label.example/ru");
  await expect(page.locator('link[hreflang="ar"]')).toHaveAttribute("href", "https://label.example/ar");
  await expect(page.locator('link[hreflang="x-default"]')).toHaveAttribute("href", "https://label.example/en");
  await expect(page.locator('meta[property="og:locale"]')).toHaveAttribute("content", "ru_RU");
  expect(await response!.text()).toContain("https://label.example/ru");
});

test("blocks indexing in preview even when publishing is configured", async ({ page, request }) => {
  await page.goto("/en/releases/3-2026");
  await expect(page).toHaveTitle("Artist 3 · 2026 | M Factory Records");
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
  await expect(page.locator('link[rel="canonical"]')).toHaveCount(0);

  const sitemap = await request.get("/sitemap.xml");
  expect(sitemap.status()).toBe(200);
  expect(await sitemap.text()).not.toContain("<loc>");
  const robots = await request.get("/robots.txt");
  expect(robots.status()).toBe(200);
  expect(await robots.text()).toContain("Disallow: /");
});
