import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./src/shared/i18n/request.ts");
const staticPages = process.env.NEXT_PUBLIC_MFACTORY_STATIC_PAGES === "1";

const config = {
  agentRules: false,
  outputFileTracingExcludes: { "/*": ["./docs/**/*", "./.local/**/*"] },
  experimental: {
    agentUpgrade: false,
  },
  ...(staticPages && {
    output: "export",
    basePath: process.env.NEXT_PUBLIC_MFACTORY_BASE_PATH ?? "",
    trailingSlash: true,
    images: { unoptimized: true },
  }),
} satisfies NextConfig;

export default withNextIntl(config);
