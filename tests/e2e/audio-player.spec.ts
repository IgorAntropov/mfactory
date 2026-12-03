import { expect, test } from "@playwright/test";

test("covers the viewport without resizing the footer and docks above it", async ({ page }) => {
  await page.goto("/en");
  await page.getByRole("button", { name: "Artist 3", exact: true }).click();
  const play = page.getByRole("region", { name: "Tracks", exact: true }).getByRole("button", { name: "Play “Track 3.1”" });
  await expect(play).toBeVisible();
  await page.locator("#artist-tracks").evaluate((drawer) =>
    Promise.all(drawer.getAnimations().map((animation) => animation.finished)).then(() => undefined),
  );

  const footer = page.getByRole("contentinfo");
  const footerPosition = () => footer.evaluate((element) => Math.round(element.getBoundingClientRect().top + scrollY));
  const initialPosition = await footerPosition();
  await play.click();

  const player = page.getByRole("region", { name: "Audio player" });
  await expect(player).toBeVisible();
  expect(await player.getByRole("button", { name: "Close player" }).evaluate((element) => getComputedStyle(element).cursor)).toBe("pointer");
  expect(await footerPosition()).toBe(initialPosition);

  await page.evaluate(() => scrollTo(0, 0));
  const inViewport = await player.boundingBox();
  expect(inViewport?.x).toBe(0);
  expect(inViewport?.width).toBe(page.viewportSize()?.width);
  await expect.poll(() => player.evaluate((element) => Math.round(innerHeight - element.getBoundingClientRect().bottom))).toBeLessThan(3);

  await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight));
  await expect.poll(() => player.evaluate((element) =>
    Math.ceil(element.getBoundingClientRect().bottom - document.querySelector("footer")!.getBoundingClientRect().top),
  )).toBeLessThanOrEqual(1);
  await expect(footer.getByRole("button", { name: "Language, English" })).toBeVisible();

  await player.getByRole("button", { name: "Close player" }).click();
  expect(await footerPosition()).toBe(initialPosition);
});

test("shows track artwork and seeks through the waveform and keyboard", async ({ page, isMobile }) => {
  const peakRequests: string[] = [];
  page.on("request", (request) => {
    if (new URL(request.url()).pathname.endsWith(".peaks.json")) peakRequests.push(request.url());
  });

  await page.goto("/en/releases/3-2026");
  expect(peakRequests).toEqual([]);
  await page.getByRole("button", { name: "Play “Track 3.1”" }).click();

  const player = page.getByRole("region", { name: "Audio player" });
  await expect(player.locator("img")).toHaveAttribute("src", "/catalog-preview/covers/fixture.png");
  const wave = player.getByRole("slider", { name: "Seek" });
  await expect(wave).toBeEnabled();
  await expect(player.locator("[data-waveform='ready']")).toBeVisible();
  expect(peakRequests.map((url) => new URL(url).pathname)).toEqual(["/catalog-preview/sample.peaks.json"]);
  if (!isMobile) {
    const center = await wave.evaluate((element) => {
      const bounds = element.getBoundingClientRect();
      return bounds.left + bounds.width / 2 - innerWidth / 2;
    });
    expect(Math.abs(center)).toBeLessThan(10);
  }

  await player.getByRole("button", { name: "Pause “Track 3.1”" }).click();
  const bounds = await wave.boundingBox();
  expect(bounds).not.toBeNull();
  const { x, y, width, height } = bounds!;
  if (isMobile) await page.touchscreen.tap(x + width * .65, y + height / 2);
  else {
    await page.mouse.move(x + width * .2, y + height / 2);
    await page.mouse.down();
    await page.mouse.move(x + width * .65, y + height / 2, { steps: 6 });
    await page.mouse.up();
  }
  const time = () => page.locator("audio").evaluate((element) => (element as HTMLAudioElement).currentTime);
  await expect.poll(time).toBeGreaterThan(4);
  expect(await time()).toBeLessThan(6.5);

  await wave.focus();
  const before = await time();
  await page.keyboard.press("ArrowRight");
  await expect.poll(time).toBeGreaterThan(before + .5);
  await expect.poll(() => page.locator("audio").evaluate((element) => (element as HTMLAudioElement).paused)).toBe(true);
});
