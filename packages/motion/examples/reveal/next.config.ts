import { resolve } from "node:path";
import type { NextConfig } from "next";

const config: NextConfig = {
  reactStrictMode: true,
  // The example uses the real component files, two folders up.
  turbopack: { root: resolve(import.meta.dirname, "../..") },
};

export default config;
