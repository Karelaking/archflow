import type { NextConfig } from "next";
import { PHASE_DEVELOPMENT_SERVER } from "next/constants";

const isTauri =
  process.env.TAURI_BUILD === "1" || process.env.TAURI_BUILD === "true";
const internalHost = process.env.TAURI_DEV_HOST || "localhost";

export default function nextConfig(phase: string): NextConfig {
  const isDev = phase === PHASE_DEVELOPMENT_SERVER;

  const baseConfig: NextConfig = {
    turbopack: {
      rules: {
        "*.css": {
          loaders: ["@tailwindcss/turbopack"],
          as: "*.css",
        },
      },
    },
  };

  if (isTauri) {
    return {
      ...baseConfig,
      // Next.js 16 static export for Tauri desktop builds.
      // cacheComponents and partialPrefetching are omitted here because they
      // are not supported with `output: "export"`.
      output: "export",
      images: {
        unoptimized: true,
      },
      // Ensure dev server assets resolve properly inside the Tauri webview.
      assetPrefix: isDev ? `http://${internalHost}:3000` : undefined,
    };
  }

  return {
    ...baseConfig,
    cacheComponents: true,
    partialPrefetching: true,
  };
}
