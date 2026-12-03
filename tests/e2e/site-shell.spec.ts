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

test("changes language in the footer and remembers or clears the preference", async ({ page }) => {
  await page.goto("/en/artists/3?ref=footer#main-content");
  await page.getByRole("button", { name: "Language, English" }).click();
  await page.getByRole("checkbox", { name: "Remember language on this device" }).check();
  await page.getByRole("button", { name: "Русский", exact: true }).click();
  await expect(page).toHaveURL(/\/ru\/artists\/3\?ref=footer#main-content$/);
  await page.goto("/");
  await expect(page).toHaveURL(/\/ru$/);
  await page.getByRole("button", { name: "Язык, Русский" }).click();
  const remember = page.getByRole("checkbox", { name: "Запомнить язык на этом устройстве" });
  await expect(remember).toBeChecked();
  await remember.uncheck();
  await page.getByRole("button", { name: "العربية", exact: true }).click();
  await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
  await expect(page).toHaveURL(/\/ar$/);
  await page.goto("/");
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
