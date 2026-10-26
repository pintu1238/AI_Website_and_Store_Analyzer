import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: [
          {
            loader: "@tailwindcss/turbopack",
            options: {
              // Ensure class scanning stays on the frontend package root (Windows path safety).
              base: process.cwd(),
            },
          },
        ],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
