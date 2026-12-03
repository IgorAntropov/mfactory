import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import { access, copyFile, cp, mkdir, mkdtemp, rename, rm } from "node:fs/promises";
import { createRequire } from "node:module";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../", import.meta.url));
const nextCli = createRequire(import.meta.url).resolve("next/dist/bin/next");
const stagingRoot = join(root, ".local");
const output = join(root, "out");
const omittedRoutes = new Set(["route.ts", "locale-preference", "catalog-preview"].map((file) => join(root, "app", file)));
const demo = join(root, "public/demo");
const preview = existsSync(demo);

if (preview) {
  await Promise.all(["catalog.json", "landing.json"].map((file) => access(join(demo, file))));
} else {
  const { publishedCatalog } = await import("../src/entities/catalog/model/published-catalog.ts");
  for (const section of ["artists", "releases"]) {
    if (!publishedCatalog[section].some(({ status }) => status === "published")) {
      omittedRoutes.add(join(root, "app", "[locale]", section, "[slug]"));
    }
  }
}

await mkdir(stagingRoot, { recursive: true });
const staging = await mkdtemp(join(stagingRoot, "pages-"));

try {
  const inputs = ["src", "public", "package.json", "next.config.ts", "postcss.config.mjs", "tsconfig.json"];
  await Promise.all([
    ...inputs.map((input) => cp(join(root, input), join(staging, input), { recursive: true })),
    cp(join(root, "app"), join(staging, "app"), { recursive: true, filter: (source) => !omittedRoutes.has(source) }),
  ]);

  const build = spawnSync(process.execPath, [nextCli, "build"], {
    cwd: staging,
    env: {
      ...process.env,
      NEXT_PUBLIC_MFACTORY_STATIC_PAGES: "1",
      NEXT_PUBLIC_MFACTORY_BASE_PATH: process.env.NEXT_PUBLIC_MFACTORY_BASE_PATH ?? "/mfactory",
      MFACTORY_CATALOG_PREVIEW: preview ? "1" : "0",
      MFACTORY_ENABLE_INDEXING: "0",
    },
    stdio: "inherit",
  });
  if (build.error) throw build.error;
  if (build.status !== 0) throw new Error(`Next.js export failed: ${build.status ?? build.signal}`);

  const exported = join(staging, "out");
  await Promise.all(["en", "ru", "ar"].map((locale) => access(join(exported, locale, "index.html"))));
  await copyFile(join(root, "scripts/pages-entry.html"), join(exported, "index.html"));
  await rm(output, { recursive: true, force: true });
  await rename(exported, output);
  console.log(`Static site exported to ${output}`);
} finally {
  await rm(staging, { recursive: true, force: true });
}
