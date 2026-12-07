import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import { Geist, Geist_Mono } from "next/font/google";
import { GoogleAnalytics } from "@next/third-parties/google";
import "./globals.css";
import { DynamicSiteChrome } from "@/components/dynamic-site-chrome";
import { getPrismaClient } from "@/lib/prisma";

const gaMeasurementId = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID?.trim();

if (gaMeasurementId && !/^G-[A-Z0-9]+$/.test(gaMeasurementId)) {
  throw new Error("NEXT_PUBLIC_GA_MEASUREMENT_ID must be a valid GA4 measurement ID starting with G-.");
}

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export async function generateMetadata(): Promise<Metadata> {
  await connection();
  const settings = await getPrismaClient().siteSettings.findUnique({ where: { id: "main" } });
  const title = settings?.siteTitle || "Keith Mutethia Ndege | Software Engineer";
  const description =
    settings?.description ||
    "Software Engineer in Nairobi specializing in React, Next.js, Node.js, TypeScript, and PostgreSQL.";
  const siteUrl = settings?.siteUrl || process.env.NEXT_PUBLIC_SITE_URL;

  return {
    metadataBase: siteUrl ? new URL(siteUrl) : undefined,
    title: { default: title, template: "%s | Keith Ndege" },
    description,
    keywords: settings?.keywords?.split(",").map((keyword) => keyword.trim()).filter(Boolean) ?? [
      "Software Engineer",
      "Full-Stack Developer",
      "Next.js Developer",
      "TypeScript",
      "Keith Ndege",
    ],
    robots: { index: !settings?.noIndex, follow: !settings?.noIndex },
    ...(settings?.verification ? { verification: { google: settings.verification } } : {}),
    openGraph: {
      title,
      description,
      type: "website",
      ...(settings?.ogImage ? { images: [settings.ogImage] } : {}),
    },
  };
}

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <div className="site-shell">
          <Suspense fallback={<div className="min-h-screen">{children}</div>}>
            <DynamicSiteChrome>{children}</DynamicSiteChrome>
          </Suspense>
        </div>
        {gaMeasurementId ? <GoogleAnalytics gaId={gaMeasurementId} /> : null}
      </body>
    </html>
  );
}
