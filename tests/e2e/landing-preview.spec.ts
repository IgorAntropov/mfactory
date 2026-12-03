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
  await releases.getByRole("link", { name: /Artist 1/ }).click();
  await expect(page).toHaveURL(/\/ru\/releases\/1-2026$/);
  expect((await request.get("/catalog-preview/landing.json")).status()).toBe(404);
});
