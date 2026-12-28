import type { MetadataRoute } from "next";
import { SITE, isPreview, publicPages } from "./lib/public-seo";

export default function sitemap(): MetadataRoute.Sitemap {
  if (isPreview) return [];
  return Object.keys(publicPages).map(path => ({ url: SITE + path }));
}
