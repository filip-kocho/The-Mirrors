/**
 * Prefix for files served from /public. Empty when the game runs at the root of a site
 * (pnpm dev, a local launcher); "/The-Mirrors" when it is published under a sub-folder such as
 * GitHub Pages. Set through NEXT_PUBLIC_BASE_PATH at build time (see next.config.ts).
 */
export const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

/** Turns a /public path such as "/audio/x.mp3" into the URL that works where the game is hosted. */
export function assetPath(path: string): string {
  return BASE_PATH + path;
}
