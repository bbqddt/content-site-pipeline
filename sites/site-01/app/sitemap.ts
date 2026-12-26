import { getTaxonomy, getItems, getProvincesByRegion, itemUrl } from "@/lib/data";
import type { MetadataRoute } from "next";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const { site, categories, regions } = getTaxonomy();
  const items = getItems();
  const base = site.baseUrl.replace(/\/$/, "");

  const pages: MetadataRoute.Sitemap = [
    { url: `${base}/`, lastModified: new Date() },
    ...[
      "/about",
      "/privacy",
      "/contact",
      "/guides",
      "/guides/verify-website",
      "/search",
    ].map((path) => ({
      url: `${base}${path}`,
      lastModified: new Date(),
    })),
    ...categories.map((c) => ({
      url: `${base}/${c.slug}`,
      lastModified: new Date(),
    })),
    ...regions.flatMap((r) => [
      {
        url: `${base}/regions/${r.slug}`,
        lastModified: new Date(),
      },
      ...getProvincesByRegion(r.name).map((p) => ({
        url: `${base}/regions/${r.slug}/${p.slug}`,
        lastModified: new Date(),
      })),
    ]),
    ...items.map((i) => ({
      url: `${base}${itemUrl(i)}`,
      lastModified: new Date(i.updatedAt),
    })),
  ];

  return pages;
}
