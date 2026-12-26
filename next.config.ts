import type { NextConfig } from "next";

const config: NextConfig = {
  reactStrictMode: true,
  // Details had its own page before it moved to Activity.
  redirects: async () => [{ source: "/details", destination: "/", permanent: false }],
  turbopack: { root: import.meta.dirname },
  // Its default place covers the Demo controls.
  devIndicators: { position: "bottom-right" },
  // Stops `next dev` from writing an AGENTS.md.
  agentRules: false,
  experimental: { agentUpgrade: false },
};

export default config;
