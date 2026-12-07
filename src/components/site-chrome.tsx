"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { Footer } from "@/components/footer";
import { Navigation } from "@/components/navigation";

type SiteChromeSettings = {
  contactEmail: string | null;
  footerText: string | null;
  socialLinks: { label: string; url: string }[];
};

export function SiteChrome({ children, settings }: { children: ReactNode; settings: SiteChromeSettings }) {
  const pathname = usePathname();
  const isAdminRoute = pathname === "/admin" || pathname.startsWith("/admin/");

  return (
    <>
      {!isAdminRoute && <Navigation />}
      {children}
      {!isAdminRoute && <Footer settings={settings} />}
    </>
  );
}
