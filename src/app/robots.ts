import type { MetadataRoute } from "next";
import { getSiteSettings } from "@/lib/public-content";

export default async function robots(): Promise<MetadataRoute.Robots> {
  const settings = await getSiteSettings();
  const base = settings?.siteUrl || process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  return {
    rules: {
      userAgent: "*",
      allow: settings?.noIndex ? undefined : "/",
      disallow: settings?.noIndex ? ["/"] : ["/admin"],
    },
    sitemap: `${base}/sitemap.xml`,
  };
}
