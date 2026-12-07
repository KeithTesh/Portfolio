import { Suspense } from "react";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ArrowLeft, ArrowUpRight, Code2 } from "lucide-react";
import { getPublishedProject } from "@/lib/public-content";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const project = await getPublishedProject(slug);
  if (!project) notFound();

  const image = project.openGraphImage || project.coverImage;
  return {
    title: project.seoTitle || project.title,
    description: project.seoDescription || project.shortDesc,
    alternates: project.canonicalUrl ? { canonical: project.canonicalUrl } : undefined,
    openGraph: {
      title: project.seoTitle || project.title,
      description: project.seoDescription || project.shortDesc,
      ...(image ? { images: [image] } : {}),
    },
  };
}

async function ProjectContent({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const project = await getPublishedProject(slug);
  if (!project) notFound();
  const technologies = project.technologies.map(({ technology }) => technology.name);
  return (
    <main className="section page-top">
      <Link href="/projects" className="flex items-center gap-2 text-sm text-[#a8a1b8] hover:text-white"><ArrowLeft size={16}/> All projects</Link>
      <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_320px]"><div><p className="eyebrow">{project.category}</p><h1 className="mt-4 text-[clamp(2.5rem,10vw,4.5rem)] font-bold leading-[1.12] md:text-7xl">{project.title}</h1><p className="mt-6 max-w-2xl text-xl leading-9 text-[#b7afc7]">{project.shortDesc}</p></div><aside className="glass h-fit rounded-2xl p-6"><p className="text-sm text-[#a8a1b8]">Technology stack</p><div className="mt-4 flex flex-wrap gap-2">{technologies.map((item)=><span key={item} className="rounded-lg border border-[#302843] px-3 py-2 text-xs text-[#c5a8ff]">{item}</span>)}</div>{project.demoUrl && <a href={project.demoUrl} target="_blank" rel="noreferrer" className="primary-button mt-6 w-full">Live demo <ArrowUpRight size={16} /></a>}{project.githubUrl && <a href={project.githubUrl} target="_blank" rel="noreferrer" className="secondary-button mt-2 w-full"><Code2 size={16}/> View source</a>}</aside></div>
      {project.coverImage && <div className="card relative mt-12 aspect-[16/9] overflow-hidden"><Image src={project.coverImage} alt={project.title} fill unoptimized sizes="(max-width: 768px) 100vw, 1180px" className="object-cover" /></div>}
      {project.fullDesc && <p className="mt-10 max-w-4xl whitespace-pre-wrap text-lg leading-8 text-[#b7afc7]">{project.fullDesc}</p>}
      {(project.problem || project.solution) && <div className="mt-10 grid gap-5 md:grid-cols-2">{project.problem && <article className="card p-6"><p className="eyebrow">The challenge</p><p className="mt-4 whitespace-pre-wrap leading-7 text-[#c8c1d4]">{project.problem}</p></article>}{project.solution && <article className="card p-6"><p className="eyebrow">The solution</p><p className="mt-4 whitespace-pre-wrap leading-7 text-[#c8c1d4]">{project.solution}</p></article>}</div>}
      {project.features.length > 0 && <section className="mt-10"><p className="eyebrow">Highlights</p><ul className="mt-5 grid gap-3 sm:grid-cols-2">{project.features.map((feature) => <li key={feature} className="card p-4 text-sm text-[#c8c1d4]">{feature}</li>)}</ul></section>}
    </main>
  );
}

export default function ProjectPage({ params }: { params: Promise<{ slug: string }> }) {
  return <Suspense fallback={<main className="section page-top"><div className="glass h-96 animate-pulse rounded-2xl" /></main>}><ProjectContent params={params} /></Suspense>;
}
