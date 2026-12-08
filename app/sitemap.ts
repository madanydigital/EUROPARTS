import type { MetadataRoute } from "next";
import { vehicles } from "@/data/vehicles";
import { siteUrl } from "@/lib/seo";

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = ["", "/vehicules", "/services", "/le-garage", "/contact", "/mentions-legales", "/confidentialite"];
  return [
    ...pages.map((p) => ({ url: `${siteUrl}${p}`, changeFrequency: "monthly" as const, priority: p === "" ? 1 : 0.7 })),
    ...vehicles.map((v) => ({ url: `${siteUrl}/vehicules/${v.id}`, changeFrequency: "weekly" as const, priority: 0.8 })),
  ];
}
