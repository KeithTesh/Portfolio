import type { MetadataRoute } from "next";
import { projects } from "@/data/portfolio";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  const routes = ["", "/about", "/projects", "/blog", "/contact"].map((path) => ({
    url: `${base}${path}`,
    lastModified: new Date("2026-12-07"),
    changeFrequency: "monthly" as const,
    priority: path === "" ? 1 : 0.7,
  }));
  return [...routes, ...projects.map((project) => ({ url:`${base}/projects/${project.slug}`, lastModified:new Date("2026-12-07"), changeFrequency:"monthly" as const, priority:.8 }))];
}
