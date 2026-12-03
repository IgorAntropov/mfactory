import type { NextConfig } from "next";

const config = {
  agentRules: false,
  experimental: {
    agentUpgrade: false,
  },
} satisfies NextConfig;

export default config;
