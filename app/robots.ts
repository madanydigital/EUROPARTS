import type { MetadataRoute } from "next";
import { isLive, siteUrl } from "@/lib/seo";

/** Phase de test : tout est interdit aux robots. En ligne : tout est autorisé sauf l'API. */
export default function robots(): MetadataRoute.Robots {
  if (!isLive) {
    return { rules: { userAgent: "*", disallow: "/" } };
  }
  return {
    rules: { userAgent: "*", allow: "/", disallow: "/api/" },
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}
