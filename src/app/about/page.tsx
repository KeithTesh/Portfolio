import { Suspense } from "react";
import type { Metadata } from "next";
import { Download } from "lucide-react";
import { experience, profile, skills } from "@/data/portfolio";
import { getSiteSettings } from "@/lib/public-content";

export const metadata: Metadata = {
  alternates: { canonical: "/about" },
};

async function AboutContent() {
  const settings = await getSiteSettings();
  const cvUrl = settings?.cvUrl || "/Keith_Ndege_CV_with_Certificates.pdf";

  return (
    <main className="section page-top">
      <p className="eyebrow">About</p>
      <div className="mt-5 grid gap-10 lg:grid-cols-[1fr_340px]">
        <h1 className="text-[clamp(2.75rem,9vw,4.5rem)] font-bold leading-[1.12] tracking-[-.04em] md:text-7xl">Engineer first.<br/><span className="gradient-text">Problem solver always.</span></h1>
        <aside className="glass rounded-2xl p-6"><p className="text-sm text-[#c5a8ff]">Profile</p><dl className="mt-5 space-y-4 text-sm"><div><dt className="text-[#a8a1b8]">Based in</dt><dd className="mt-1">{profile.location}</dd></div><div><dt className="text-[#a8a1b8]">Focus</dt><dd className="mt-1">Full-stack web applications</dd></div><div><dt className="text-[#a8a1b8]">Email</dt><dd className="mt-1 break-all">{settings?.contactEmail || profile.email}</dd></div></dl><a href={cvUrl} download className="primary-button mt-6 w-full"><Download size={16}/> Download CV</a></aside>
      </div>
      <div className="mt-14 grid gap-5 md:grid-cols-2">
        <article className="card p-6 sm:p-8"><p className="eyebrow">Professional biography</p><p className="mt-5 whitespace-pre-wrap text-lg leading-8 text-[#b7afc7]">{settings?.about || "Keith is an entry-level software developer with a front-end specialism and strong API-integration skills. Since 2024, he has contributed to and shipped production websites and applications for clients and independent products across the full stack."}</p></article>
        <article className="card p-6 sm:p-8"><p className="eyebrow">Engineering philosophy</p><p className="mt-5 text-lg leading-8 text-[#b7afc7]">Build clearly, ship consistently, and measure success through useful outcomes. Strong software balances maintainable architecture, thoughtful interfaces, practical integrations, and reliable deployment.</p></article>
      </div>
      <section className="mt-20"><p className="eyebrow">Skills</p><div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{skills.map((skill)=><article key={skill.name} className="card p-6"><h2 className="font-bold">{skill.name}</h2><p className="mt-3 text-sm leading-7 text-[#a8a1b8]">{skill.items.join(" · ")}</p></article>)}</div></section>
      <section className="mt-20"><p className="eyebrow">Experience</p><div className="mt-6 space-y-3">{experience.map((item)=><article key={item.company} className="card grid gap-4 p-6 md:grid-cols-[180px_220px_1fr]"><span className="font-mono text-xs text-[#7045b5]">{item.period}</span><div><h2 className="font-bold">{item.role}</h2><p className="mt-1 text-sm text-[#c5a8ff]">{item.company}</p></div><p className="text-sm leading-7 text-[#a8a1b8]">{item.detail}</p></article>)}</div></section>
      <section className="mt-20 grid gap-5 md:grid-cols-2"><article className="card p-8"><p className="eyebrow">Education</p><h2 className="mt-4 text-2xl font-bold">Bachelor of Science in Information Technology</h2><p className="mt-2 text-[#c5a8ff]">Pioneer International University · 2020–Nov 2025</p><p className="mt-4 text-sm leading-7 text-[#a8a1b8]">Specialism: Security and Cryptology. Awarded &quot;Best Innovative Mind&quot; and &quot;Best Project of the Year&quot;.</p></article><article className="card p-8"><p className="eyebrow">Certification</p><h2 className="mt-4 text-2xl font-bold">Professional credentials</h2><p className="mt-4 text-sm leading-7 text-[#a8a1b8]">Additional certificates are included in the downloadable CV document.</p></article></section>
    </main>
  );
}

export default function AboutPage() {
  return <Suspense fallback={<main className="section page-top"><div className="glass h-96 animate-pulse rounded-2xl" /></main>}><AboutContent /></Suspense>;
}
