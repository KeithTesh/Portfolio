import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { SiteChrome } from "@/components/site-chrome";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "Keith Mutethia Ndege | Software Engineer",
    template: "%s | Keith Ndege",
  },
  description:
    "Software Engineer in Nairobi specializing in React, Next.js, Node.js, TypeScript, and PostgreSQL.",
  keywords: ["Software Engineer", "Full-Stack Developer", "Next.js Developer", "TypeScript", "Keith Ndege"],
  openGraph: {
    title: "Keith Mutethia Ndege | Software Engineer",
    description: "Full-stack software engineer building practical digital products.",
    type: "website",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <div className="site-shell">
          <SiteChrome>{children}</SiteChrome>
        </div>
      </body>
    </html>
  );
}
