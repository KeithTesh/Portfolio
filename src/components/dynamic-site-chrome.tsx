import { connection } from "next/server";
import type { ReactNode } from "react";
import { getPrismaClient } from "@/lib/prisma";
import { SiteChrome } from "@/components/site-chrome";

export async function DynamicSiteChrome({ children }: { children: ReactNode }) {
  await connection();
  const prisma = getPrismaClient();
  const [settings, socialLinks] = await Promise.all([
    prisma.siteSettings.findUnique({ where: { id: "main" } }),
    prisma.socialLink.findMany({ orderBy: { label: "asc" }, select: { label: true, url: true } }),
  ]);

  return (
    <SiteChrome
      settings={{
        contactEmail: settings?.contactEmail ?? null,
        footerText: settings?.footerText ?? null,
        socialLinks,
      }}
    >
      {children}
    </SiteChrome>
  );
}
