import { Suspense } from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight, Code2, Download, Mail } from "lucide-react";
import { EnergySphere } from "@/components/energy-sphere";
import { experience, profile, skills } from "@/data/portfolio";
import { getPublishedProjects, getSiteSettings } from "@/lib/public-content";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

async function HomeContent() {
  const [settings, publishedProjects] = await Promise.all([getSiteSettings(), getPublishedProjects()]);
  const selectedProjects = [
    ...publishedProjects.filter((project) => project.featured),
    ...publishedProjects.filter((project) => !project.featured),
  ].slice(0, 4);
  const contactEmail = settings?.contactEmail || profile.email;
  const cvUrl = settings?.cvUrl || "/Keith_Ndege_CV_with_Certificates.pdf";

  return (
    <main>
      <section className="relative mx-auto grid min-h-0 max-w-[1180px] items-center gap-5 px-5 pt-28 pb-10 sm:gap-8 sm:px-6 sm:pb-16 lg:min-h-[760px] lg:grid-cols-[1.08fr_.92fr]">
        <div className="grid-noise absolute inset-0 -z-10" />
        <div className="relative z-10">
          <div className="mb-7 flex items-center gap-3"><span className={`status-dot ${settings?.available === false ? "!bg-[#a8a1b8] !shadow-none" : ""}`} /><span className="eyebrow">{settings?.available === false ? "Not currently available" : "Available for opportunities"}</span></div>
          <h1 className="max-w-[760px] text-[clamp(2.5rem,7vw,6rem)] font-bold leading-[1.08] tracking-[-.045em] sm:leading-[1.02]">
            {settings?.headline || <>Building digital <span className="gradient-text">experiences</span> beyond limits.</>}
          </h1>
          <p className="mt-7 max-w-xl text-lg leading-8 text-[#a8a1b8]">{settings?.heroDescription || profile.summary}</p>
          <div className="mt-9 flex flex-wrap gap-3">
            <Link href="/projects" className="primary-button">View projects <ArrowRight size={17}/></Link>
            <Link href="/contact" className="secondary-button">Contact me</Link>
            <a href={cvUrl} download className="secondary-button"><Download size={16}/> Download CV</a>
          </div>
          <div className="mt-10 flex items-center gap-5 text-sm text-[#a8a1b8]">
            <a href={profile.github} target="_blank" rel="noreferrer" className="flex items-center gap-2 hover:text-white"><Code2 size={16}/> GitHub</a>
            <a href={`mailto:${contactEmail}`} className="flex items-center gap-2 hover:text-white"><Mail size={16}/> Email</a>
          </div>
        </div>
        <div className="relative min-w-0"><div className="absolute inset-[18%] rounded-full bg-[#7045b5]/20 blur-[70px]" /><EnergySphere /></div>
      </section>

      <section className="section pt-20">
        <div className="mb-10 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end sm:gap-6">
          <div><p className="eyebrow">About the engineer</p><h2 className="mt-3 text-4xl font-bold tracking-tight md:text-5xl">Practical by nature.<br/><span className="text-[#c5a8ff]">Creative by design.</span></h2></div>
          <Link href="/about" className="nav-link hidden items-center gap-2 md:flex">Full profile <ArrowRight size={16}/></Link>
        </div>
        <div className="card grid gap-8 p-7 md:grid-cols-[1fr_.8fr] md:p-10">
          <p className="text-xl leading-8 text-[#f5f2fc]">{settings?.profileIntroduction || settings?.about || "I design and ship full-stack products across React, Next.js, Node.js, and PostgreSQL. My approach combines fast execution with careful API design, clear interfaces, and production-ready integrations."}</p>
          <div className="grid grid-cols-2 gap-3"><div className="rounded-xl border border-[#302843] p-5"><strong className="text-3xl text-[#c5a8ff]">2024</strong><p className="mt-1 text-sm text-[#a8a1b8]">Shipping since</p></div><div className="rounded-xl border border-[#302843] p-5"><strong className="text-3xl text-[#c5a8ff]">Full</strong><p className="mt-1 text-sm text-[#a8a1b8]">Stack delivery</p></div></div>
        </div>
      </section>

      <section className="section">
        <p className="eyebrow">Technical expertise</p><h2 className="mt-3 text-4xl font-bold tracking-tight">The stack behind the work.</h2>
        <div className="mt-9 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{skills.map((skill) => (
          <article key={skill.name} className="card p-6"><div className="mb-8 flex items-center justify-between"><span className="font-mono text-xs text-[#7045b5]">{skill.icon}</span><span className="h-px w-16 bg-gradient-to-r from-[#7045b5] to-transparent" /></div><h3 className="text-lg font-bold">{skill.name}</h3><p className="mt-4 text-sm leading-7 text-[#a8a1b8]">{skill.items.join(" · ")}</p></article>
        ))}</div>
      </section>

      <section className="section">
        <div className="mb-9 flex items-end justify-between gap-4"><div><p className="eyebrow">Selected work</p><h2 className="mt-3 text-4xl font-bold tracking-tight">Featured projects.</h2></div><Link href="/projects" className="secondary-button hidden shrink-0 md:inline-flex">All projects</Link></div>
        <div className="grid gap-5 md:grid-cols-2">{selectedProjects.map((project, index) => (
          <Link key={project.slug} href={`/projects/${project.slug}`} className="card group relative min-h-[300px] overflow-hidden p-7"><div className="absolute inset-0 bg-[radial-gradient(circle_at_85%_20%,rgba(112,69,181,.22),transparent_16rem)] opacity-70" /><div className="relative flex h-full flex-col justify-between"><div className="flex items-center justify-between"><span className="rounded-full border border-[#302843] px-3 py-1 text-xs text-[#c5a8ff]">{project.category}</span><span className="font-mono text-xs text-[#7045b5]">{String(index + 1).padStart(2, "0")}</span></div><div><h3 className="text-3xl font-bold">{project.title}</h3><p className="mt-3 max-w-md text-sm leading-7 text-[#a8a1b8]">{project.shortDesc}</p><div className="mt-5 flex flex-wrap gap-2">{project.technologies.slice(0,4).map(({ technology }) => <span key={technology.name} className="text-xs text-[#c5a8ff]">{technology.name}</span>)}</div></div></div></Link>
        ))}</div>
      </section>

      <section className="section">
        <p className="eyebrow">Experience</p><h2 className="mt-3 text-4xl font-bold tracking-tight">Professional journey.</h2>
        <div className="mt-9 space-y-3">{experience.map((item) => <article key={item.company} className="card grid gap-4 p-6 md:grid-cols-[180px_220px_1fr]"><span className="font-mono text-xs text-[#7045b5]">{item.period}</span><div><h3 className="font-bold">{item.role}</h3><p className="mt-1 text-sm text-[#c5a8ff]">{item.company}</p></div><p className="text-sm leading-7 text-[#a8a1b8]">{item.detail}</p></article>)}</div>
      </section>

      <section className="mx-3 mb-5 mt-8 sm:mx-4 md:mx-auto md:max-w-[1132px]">
        <div className="card relative overflow-hidden px-5 py-12 text-center sm:px-7 md:px-12"><div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(112,69,181,.18),transparent_20rem)]" /><p className="eyebrow relative">Start a conversation</p><h2 className="relative mx-auto mt-4 max-w-2xl text-3xl font-bold tracking-tight sm:text-4xl md:text-6xl">Have a project in mind?</h2><p className="relative mx-auto mt-5 max-w-xl text-[#a8a1b8]">Let&apos;s turn an idea into a reliable, polished digital product.</p><Link href="/contact" className="primary-button relative mt-8">Contact me <ArrowRight size={17}/></Link></div>
      </section>
    </main>
  );
}

export default function Home() {
  return <Suspense fallback={<main className="section"><div className="glass h-[70vh] animate-pulse rounded-2xl" /></main>}><HomeContent /></Suspense>;
}
