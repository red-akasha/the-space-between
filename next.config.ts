import type { NextConfig } from "next";

const repo = "the-space-between";
const isPages = process.env.GITHUB_PAGES === "true";
const base = isPages ? `/${repo}` : "";

const nextConfig: NextConfig = {
  output: "export",
  basePath: base,
  assetPrefix: base || undefined,
  images: { unoptimized: true },
  env: { NEXT_PUBLIC_BASE_PATH: base },
};

export default nextConfig;
