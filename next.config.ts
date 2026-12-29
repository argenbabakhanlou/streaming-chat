import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  devIndicators: false,
  // Next writes its own AGENTS.md on every `next dev` unless we opt out of both of these.
  agentRules: false,
  experimental: {
    agentUpgrade: false,
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
