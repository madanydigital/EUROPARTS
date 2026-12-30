import type { NextConfig } from "next";
import { supabaseUrl } from "./lib/supabase";

const isLive = process.env.NEXT_PUBLIC_SITE_LIVE === "true";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  images: {
    formats: ["image/avif", "image/webp"],
    // Photos déposées depuis /admin
    remotePatterns: [new URL(`${supabaseUrl}/storage/v1/object/public/vehicules/**`)],
  },
  async headers() {
    const headers = [
      { key: "X-Content-Type-Options", value: "nosniff" },
      { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
      { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
    ];
    // Phase de test : on demande aussi aux robots de ne rien indexer via l'en-tête HTTP.
    if (!isLive) headers.push({ key: "X-Robots-Tag", value: "noindex, nofollow" });
    return [
      { source: "/:path*", headers },
      // Espace administrateur : jamais indexé, même après le lancement, ni affiché dans un autre site
      {
        source: "/admin/:path*",
        headers: [
          { key: "X-Robots-Tag", value: "noindex, nofollow" },
          { key: "Content-Security-Policy", value: "frame-ancestors 'none'" },
        ],
      },
    ];
  },
};

export default nextConfig;
