import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { projects } from "@/data/portfolio";

export default function ProjectsPage() {
  return (
    <main className="section page-top">
      <p className="eyebrow">Portfolio</p><h1 className="mt-4 max-w-3xl text-[clamp(2.75rem,9vw,4.5rem)] font-bold leading-[1.12] tracking-[-.04em] md:text-7xl">Selected projects and <span className="gradient-text">digital systems.</span></h1>
      <div className="mt-12 grid gap-5 md:grid-cols-2">{projects.map((project,index)=><Link key={project.slug} href={`/projects/${project.slug}`} className="card group relative min-h-[360px] overflow-hidden p-7"><div className="absolute inset-0 bg-[radial-gradient(circle_at_85%_15%,rgba(112,69,181,.24),transparent_18rem)]" /><div className="relative flex h-full flex-col justify-between"><div className="flex items-center justify-between"><span className="rounded-full border border-[#302843] px-3 py-1 text-xs text-[#c5a8ff]">{project.category}</span><ArrowUpRight className="text-[#7045b5] transition group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-[#c5a8ff]" /></div><div><span className="font-mono text-xs text-[#7045b5]">PROJECT / 0{index+1}</span><h2 className="mt-3 text-3xl font-bold">{project.title}</h2><p className="mt-3 max-w-md text-sm leading-7 text-[#a8a1b8]">{project.description}</p><div className="mt-5 flex flex-wrap gap-3">{project.stack.map((item)=><span key={item} className="text-xs text-[#c5a8ff]">{item}</span>)}</div></div></div></Link>)}</div>
    </main>
  );
}
