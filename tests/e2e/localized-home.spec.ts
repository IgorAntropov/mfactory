import { expect, test } from "@playwright/test";

const pages = [
  { locale: "en", direction: "ltr", title: "Music label" },
  { locale: "ru", direction: "ltr", title: "Музыкальный лейбл" },
  { locale: "ar", direction: "rtl", title: "شركة تسجيلات موسيقية" },
] as const;

test("redirects the root to English independently of browser language", async ({ page }) => {
  await page.setExtraHTTPHeaders({ "Accept-Language": "ar,ru;q=0.9" });
  await page.goto("/");
  await expect(page).toHaveURL(/\/en$/);
  await expect(page.getByRole("heading", { level: 1, name: "Music label" })).toBeVisible();
});

for (const { locale, direction, title } of pages) {
  test(`serves the ${locale} home page with localized HTML`, async ({ page }) => {
    const response = await page.goto(`/${locale}`);
    expect(response?.status()).toBe(200);
    await expect(page).toHaveTitle(title);
    await expect(page.locator("html")).toHaveAttribute("lang", locale);
    await expect(page.locator("html")).toHaveAttribute("dir", direction);
    await expect(page.getByRole("heading", { level: 1, name: title })).toBeVisible();
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
    const html = await response!.text();
    expect(html).toContain(title);
    expect(html).toContain(`dir="${direction}"`);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      await page.evaluate(() => window.innerWidth),
    );
  });
}

test("returns 404 for an unsupported locale", async ({ request }) => {
  const response = await request.get("/fr");
  expect(response.status()).toBe(404);
});
