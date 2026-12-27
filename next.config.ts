import type { NextConfig } from "next";

const isDev = process.env.NODE_ENV === "development";

/**
 * Atap loads nothing from other sites, so only its own files may run or show.
 * Next writes small scripts into each page, and React writes styles, so inline ones are allowed. A nonce would make every page dynamic.
 */
const contentSecurityPolicy = [
  "default-src 'self'",
  // `next dev` needs eval for its error screens, and a socket to reload the page.
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data:",
  `connect-src 'self'${isDev ? " ws:" : ""}`,
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  // No other site can show Atap inside its own page and trick people into pressing a button.
  "frame-ancestors 'none'",
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: contentSecurityPolicy },
  // For old browsers that do not know `frame-ancestors`.
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=()" },
];

const config: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  headers: async () => [{ source: "/:path*", headers: securityHeaders }],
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
