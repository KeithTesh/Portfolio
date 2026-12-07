import Link from "next/link";
import { ArrowLeft, Code2 } from "lucide-react";
import { projects } from "@/data/portfolio";

export function generateStaticParams() { return projects.map((project) => ({ slug: project.slug })); }

export default async function ProjectPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const project = projects.find((item) => item.slug === slug) ?? projects[0];
  return (
    <main className="section page-top">
      <Link href="/projects" className="flex items-center gap-2 text-sm text-[#a8a1b8] hover:text-white"><ArrowLeft size={16}/> All projects</Link>
      <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_320px]"><div><p className="eyebrow">{project.category}</p><h1 className="mt-4 text-[clamp(2.5rem,10vw,4.5rem)] font-bold leading-[1.12] md:text-7xl">{project.title}</h1><p className="mt-6 max-w-2xl text-xl leading-9 text-[#b7afc7]">{project.description}</p></div><aside className="glass h-fit rounded-2xl p-6"><p className="text-sm text-[#a8a1b8]">Technology stack</p><div className="mt-4 flex flex-wrap gap-2">{project.stack.map((item)=><span key={item} className="rounded-lg border border-[#302843] px-3 py-2 text-xs text-[#c5a8ff]">{item}</span>)}</div><a href="https://github.com/KeithTesh" target="_blank" rel="noreferrer" className="secondary-button mt-6 w-full"><Code2 size={16}/> View source</a></aside></div>
      <div className="card mt-12 grid min-h-[420px] place-items-center overflow-hidden p-8 text-center"><div><div className="mx-auto grid h-24 w-24 place-items-center rounded-full border border-[#7045b5] bg-[#463671]/30 text-2xl font-bold text-[#c5a8ff]">{project.title.slice(0,2).toUpperCase()}</div><p className="mt-6 text-sm text-[#a8a1b8]">Live demo and project media can be configured through the CMS.</p></div></div>
    </main>
  );
}
