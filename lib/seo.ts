import type { Metadata } from "next";

/** Le site n'est indexable que si NEXT_PUBLIC_SITE_LIVE vaut exactement "true". */
export const isLive = process.env.NEXT_PUBLIC_SITE_LIVE === "true";

/** URL publique du site (balises canoniques, Open Graph, sitemap). */
export const siteUrl = (
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : "http://localhost:3000")
).replace(/\/$/, "");

/** Métadonnées d'une page : titre, description, URL canonique et Open Graph. */
export function pageMetadata({
  title,
  description,
  path,
}: {
  title: string;
  description: string;
  path: string;
}): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: { title, description, url: path },
  };
}
