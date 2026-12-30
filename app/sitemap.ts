import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/seo";
import { lireStock } from "@/lib/stock";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const pages = ["", "/vehicules", "/services", "/le-garage", "/contact", "/mentions-legales", "/confidentialite"];
  return [
    ...pages.map((p) => ({ url: `${siteUrl}${p}`, changeFrequency: "monthly" as const, priority: p === "" ? 1 : 0.7 })),
    ...(await lireStock()).map((v) => ({ url: `${siteUrl}/vehicules/${v.id}`, changeFrequency: "weekly" as const, priority: 0.8 })),
  ];
}
