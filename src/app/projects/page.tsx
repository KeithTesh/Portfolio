import { Suspense } from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { ArrowUpRight } from "lucide-react";
import { getPublishedProjects } from "@/lib/public-content";

export const metadata: Metadata = {
  alternates: { canonical: "/projects" },
};

async function ProjectsContent() {
  const projects = await getPublishedProjects();
  return (
    <main className="section page-top">
      <p className="eyebrow">Portfolio</p><h1 className="mt-4 max-w-3xl text-[clamp(2.75rem,9vw,4.5rem)] font-bold leading-[1.12] tracking-[-.04em] md:text-7xl">Selected projects and <span className="gradient-text">digital systems.</span></h1>
      {projects.length ? <div className="mt-12 grid gap-5 md:grid-cols-2">{projects.map((project,index)=><Link key={project.slug} href={`/projects/${project.slug}`} className="card group relative min-h-[360px] overflow-hidden p-7"><div className="absolute inset-0 bg-[radial-gradient(circle_at_85%_15%,rgba(112,69,181,.24),transparent_18rem)]" /><div className="relative flex h-full flex-col justify-between"><div className="flex items-center justify-between"><span className="rounded-full border border-[#302843] px-3 py-1 text-xs text-[#c5a8ff]">{project.category}</span><ArrowUpRight className="text-[#7045b5] transition group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-[#c5a8ff]" /></div><div><span className="font-mono text-xs text-[#7045b5]">PROJECT / {String(index + 1).padStart(2, "0")}</span><h2 className="mt-3 text-3xl font-bold">{project.title}</h2><p className="mt-3 max-w-md text-sm leading-7 text-[#a8a1b8]">{project.shortDesc}</p><div className="mt-5 flex flex-wrap gap-3">{project.technologies.map(({ technology })=><span key={technology.name} className="text-xs text-[#c5a8ff]">{technology.name}</span>)}</div></div></div></Link>)}</div> : <div className="card mt-12 p-8 text-center text-sm text-[#a8a1b8]">Published projects will appear here.</div>}
    </main>
  );
}

export default function ProjectsPage() {
  return <Suspense fallback={<main className="section page-top"><div className="glass h-80 animate-pulse rounded-2xl" /></main>}><ProjectsContent /></Suspense>;
}
