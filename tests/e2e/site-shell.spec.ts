import { expect, test } from "@playwright/test";

test.use({ timezoneId: "UTC" });

test("navigates the catalog in the current locale", async ({ page }) => {
  await page.goto("/ru");
  const navigation = page.getByRole("navigation", { name: "Основная навигация" });
  await navigation.getByRole("link", { name: "Артисты", exact: true }).click();
  await expect(page).toHaveURL(/\/ru\/artists$/);
  await expect(navigation.getByRole("link", { name: "Артисты", exact: true })).toHaveAttribute("aria-current", "page");
  await navigation.getByRole("link", { name: "Релизы", exact: true }).click();
  await expect(page).toHaveURL(/\/ru\/releases$/);
  await navigation.getByRole("link", { name: "Главная", exact: true }).click();
  await expect(page).toHaveURL(/\/ru$/);
});

test("automatically remembers a language selected in the footer and clears it from settings", async ({ page }) => {
  await page.goto("/en/artists/3?ref=footer#main-content");
  await page.getByRole("button", { name: "Language, English" }).click();
  await expect(page.getByRole("contentinfo").getByRole("checkbox")).toHaveCount(0);
  await page.getByRole("button", { name: "Русский", exact: true }).click();
  await expect(page).toHaveURL(/\/ru\/artists\/3\?ref=footer#main-content$/);
  await page.goto("/");
  await expect(page).toHaveURL(/\/ru$/);
  await page.getByRole("button", { name: "Язык, Русский" }).click();
  await page.getByRole("button", { name: "العربية", exact: true }).click();
  await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
  await expect(page).toHaveURL(/\/ar$/);
  await page.goto("/");
  await expect(page).toHaveURL(/\/ar$/);
  await page.goto("/ru/language-preference");
  await page.getByRole("button", { name: "Сбросить сохранённый язык" }).click();
  await page.goto("/");
  await expect(page).toHaveURL(/\/en$/);
});

test("aligns the author credit with the footer layout and opens Telegram", async ({ page, context }) => {
  const footer = page.getByRole("contentinfo");
  const credit = footer.getByRole("link", { name: "Created by AnT", exact: true });
  for (const locale of ["ar", "en"]) {
    await page.goto(`/${locale}`);
    const { edges, creditOffset } = await footer.evaluate((element) => {
      const bounds = element.getBoundingClientRect();
      const copyright = element.querySelector("p")!.getBoundingClientRect();
      const toggle = element.querySelector("summary")!.getBoundingClientRect();
      const signature = element.querySelector('a[href="https://t.me/IgorAntropov"]')!.getBoundingClientRect();
      const rtl = getComputedStyle(element).direction === "rtl";
      const edges = rtl
        ? [bounds.right - copyright.right, toggle.left - bounds.left]
        : [copyright.left - bounds.left, bounds.right - toggle.right];
      const creditOffset = window.innerWidth < 640
        ? rtl ? signature.right - copyright.right : signature.left - copyright.left
        : (signature.left + signature.right - bounds.left - bounds.right) / 2;
      return { edges, creditOffset };
    });
    for (const inset of edges) {
      expect(inset).toBeGreaterThanOrEqual(12);
      expect(inset).toBeLessThan(32);
    }
    expect(creditOffset).toBeCloseTo(0, 0);
  }

  const telegram = "https://t.me/IgorAntropov";
  await context.route(telegram, (route) => route.fulfill({ contentType: "text/plain", body: "Telegram" }));
  const logo = credit.getByRole("img", { name: "AnT", exact: true });
  await expect(logo).toHaveAttribute("src", "/assets/credits/ant.svg");
  for (const part of [credit.getByText("Created by", { exact: true }), logo]) {
    const [profile] = await Promise.all([page.waitForEvent("popup"), part.click()]);
    await expect(profile).toHaveURL(telegram);
    await profile.close();
  }
  await expect(page).toHaveURL(/\/en$/);
});

test("traps no focus in the language picker and updates the copyright year", async ({ page }) => {
  await page.clock.install({ time: new Date("2026-12-31T23:59:50Z") });
  await page.goto("/ar");
  const footer = page.getByRole("contentinfo");
  await expect(footer.getByText("© M Factory Records 2026", { exact: true })).toBeVisible();
  const picker = footer.getByRole("button", { name: "اللغة، العربية" });
  await picker.focus();
  await page.keyboard.press("Enter");
  await expect(footer.getByRole("button", { name: "English", exact: true })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(footer.getByRole("button", { name: "English", exact: true })).toBeHidden();
  await expect(picker).toBeFocused();
  await page.clock.fastForward(61_000);
  await expect(footer.getByText("© M Factory Records 2026–2027", { exact: true })).toBeVisible();
  await picker.click();
  await footer.getByRole("link", { name: "تفضيل اللغة والكوكيز", exact: true }).click();
  await expect(page).toHaveURL(/\/ar\/language-preference$/);
});
