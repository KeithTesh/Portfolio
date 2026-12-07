import { Suspense } from "react";
import type { Metadata } from "next";
import { profile } from "@/data/portfolio";
import { getSiteSettings } from "@/lib/public-content";
import { ContactForm } from "./contact-form";

export const metadata: Metadata = {
  alternates: { canonical: "/contact" },
};

async function ContactContent() {
  const settings = await getSiteSettings();
  return (
    <ContactForm
      email={settings?.contactEmail || profile.email}
      available={settings?.available ?? true}
    />
  );
}

export default function ContactPage() {
  return <Suspense fallback={<main className="section page-top"><div className="glass h-96 animate-pulse rounded-2xl" /></main>}><ContactContent /></Suspense>;
}
