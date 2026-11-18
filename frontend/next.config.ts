import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    return [
      {
        source: "/tools/seo-checker",
        destination: "/tools/search-visibility",
        permanent: true,
      },
    ];
  },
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
