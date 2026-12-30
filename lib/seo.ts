import type { Metadata } from "next";

/** Le site n'est indexable que si NEXT_PUBLIC_SITE_LIVE vaut exactement "true". */
export const isLive = process.env.NEXT_PUBLIC_SITE_LIVE === "true";

/** URL publique du site (balises canoniques, Open Graph, sitemap). */
export const siteUrl = "https://www.europartsfrance.fr";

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
