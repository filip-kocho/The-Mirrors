import type { NextConfig } from "next";

// Optional build settings, all off for `pnpm dev` / `pnpm build`:
//   NEXT_OUTPUT=export            build a static site into out/ (used by GitHub Pages and local launchers)
//   NEXT_PUBLIC_BASE_PATH=/name   serve the game from a sub-folder, e.g. https://user.github.io/The-Mirrors/
const staticExport = process.env.NEXT_OUTPUT === "export";
const basePath = process.env.NEXT_PUBLIC_BASE_PATH || undefined;

const config: NextConfig = {
  turbopack: { root: process.cwd() },
  devIndicators: false,
  basePath,
  ...(staticExport ? { output: "export", trailingSlash: true, images: { unoptimized: true } } : {}),
};
export default config;
