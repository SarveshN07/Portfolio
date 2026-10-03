import type { MetadataRoute } from "next";
import { getProfile, getProjects } from "@/lib/content";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = getProfile().siteUrl.replace(/\/$/, "");
  return [
    ...["", "/projects", "/blog"].map((path) => ({ url: `${base}${path}` })),
    ...getProjects().map((p) => ({ url: `${base}/projects/${p.slug}` })),
  ];
}
