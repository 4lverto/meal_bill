import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Sitio estático para Cloudflare Pages: `next build` genera la carpeta `out`.
  // `cacheComponents` y `partialPrefetching` no son compatibles con este modo.
  output: "export",
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
