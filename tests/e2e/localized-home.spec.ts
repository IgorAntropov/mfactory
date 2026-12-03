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
    await expect(page).toHaveTitle(`${title} | M Factory Records`);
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

test("remembers a language on the root without overriding an explicit locale", async ({ page, baseURL }) => {
  const saved = await page.request.post("/locale-preference", {
    form: { locale: "ru", remember: "on", returnTo: "/en?source=footer" },
    maxRedirects: 0,
  });

  expect(saved.status()).toBe(303);
  expect(saved.headers().location).toMatch(/\/ru\?source=footer$/);
  await expect.poll(() => page.context().cookies()).toEqual(expect.arrayContaining([
    expect.objectContaining({ name: "mfactory_locale", value: "ru", httpOnly: true, sameSite: "Lax" }),
  ]));

  await page.goto("/?source=return");
  await expect(page).toHaveURL(new URL("/ru?source=return", baseURL).href);
  await page.goto("/ar");
  await expect(page.locator("html")).toHaveAttribute("lang", "ar");
  await page.goto("/");
  await expect(page).toHaveURL(/\/ru$/);
});

test("changes language without storage and clears a previous preference", async ({ page }) => {
  const direct = await page.request.post("/locale-preference", {
    form: { locale: "ar" },
    maxRedirects: 0,
  });

  expect(direct.status()).toBe(303);
  expect(direct.headers().location).toMatch(/\/ar$/);
  expect(direct.headers()["set-cookie"]).toBeUndefined();

  await page.request.post("/locale-preference", { form: { locale: "ar", remember: "on" } });
  await page.goto("/");
  await expect(page).toHaveURL(/\/ar$/);

  await page.request.post("/locale-preference", { form: { locale: "ar" } });
  expect(await page.context().cookies()).toEqual([]);
  await page.goto("/");
  await expect(page).toHaveURL(/\/en$/);
});

test("rejects unsupported preferences and keeps destination URLs on the site", async ({ request, baseURL }) => {
  const stale = await request.get("/", {
    headers: { Cookie: "mfactory_locale=fr" },
    maxRedirects: 0,
  });
  expect(stale.headers().location).toMatch(/\/en$/);
  expect(stale.headers()["cache-control"]).toContain("no-store");

  const unsupported = await request.post("/locale-preference", { form: { locale: "fr", remember: "on" } });
  expect(unsupported.status()).toBe(400);
  expect(unsupported.headers()["set-cookie"]).toBeUndefined();

  const selected = await request.post("/locale-preference", {
    form: { locale: "ar", returnTo: "//example.com/en" },
    headers: { Origin: new URL(baseURL!).origin },
    maxRedirects: 0,
  });
  expect(selected.status()).toBe(303);
  expect(selected.headers().location).toBe("/ar");

  const crossOrigin = await request.post("/locale-preference", {
    form: { locale: "ar", remember: "on" },
    headers: { Origin: "https://example.com" },
  });
  expect(crossOrigin.status()).toBe(403);
  expect(crossOrigin.headers()["set-cookie"]).toBeUndefined();
});
