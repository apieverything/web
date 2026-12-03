import type { NextConfig } from "next";

/**
 * Static export: the site stays self-hostable on any static host (nginx,
 * GitHub Pages, Caddy...). There is no Node server at runtime, no telemetry
 * and no external request from the pages.
 */
const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
  reactStrictMode: true,
  poweredByHeader: false,
};

export default nextConfig;
