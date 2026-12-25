import type { MetadataRoute } from "next";
import { getTaxonomy } from "@/lib/data";

export default function robots(): MetadataRoute.Robots {
  const { site } = getTaxonomy();
  const base = site.baseUrl.replace(/\/$/, "");
  return {
    rules: { userAgent: "*", allow: "/" },
    sitemap: `${base}/sitemap.xml`,
  };
}
