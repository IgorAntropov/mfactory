import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";
import { routing } from "./src/shared/i18n/routing";

const withNextIntl = createNextIntlPlugin("./src/shared/i18n/request.ts");

const config = {
  agentRules: false,
  experimental: {
    agentUpgrade: false,
  },
  async redirects() {
    return [{ source: "/", destination: `/${routing.defaultLocale}`, permanent: false }];
  },
} satisfies NextConfig;

export default withNextIntl(config);
