import { defineConfig, devices } from "@playwright/test";

const origin = "http://127.0.0.1:3100";

export default defineConfig({
  testDir: "./tests/e2e",
  forbidOnly: Boolean(process.env.CI),
  use: {
    baseURL: origin,
    trace: "retain-on-failure",
  },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"] } },
    { name: "mobile", use: { ...devices["iPhone 13"] } },
  ],
  webServer: {
    command: "node tests/fixtures/prepare-catalog.mjs && pnpm build && pnpm start --hostname 127.0.0.1 --port 3100",
    env: {
      MFACTORY_CATALOG_PREVIEW: "1",
      MFACTORY_CATALOG_FIXTURE: "1",
      MFACTORY_SITE_URL: "https://label.example",
      MFACTORY_ENABLE_INDEXING: "1",
    },
    url: origin,
    timeout: 60_000,
  },
});
