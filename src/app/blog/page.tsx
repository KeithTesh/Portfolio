import { Suspense } from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { ArrowUpRight } from "lucide-react";
import { getPublishedArticles } from "@/lib/public-content";

export const metadata: Metadata = {
  alternates: { canonical: "/blog" },
};

async function BlogContent() {
  const articles = await getPublishedArticles();
  return (
    <main className="section page-top">
      <p className="eyebrow">Journal</p><h1 className="mt-4 text-5xl font-bold tracking-tight md:text-7xl">Notes from the <span className="gradient-text">build.</span></h1>
      {articles.length ? <div className="mt-12 grid gap-5 md:grid-cols-2">{articles.map((article) => <Link key={article.id} href={`/blog/${article.slug}`} className="card group flex min-h-64 flex-col justify-between p-6 sm:p-8"><div><div className="flex flex-wrap items-center gap-2"><span className="eyebrow">{article.category?.name ?? "Article"}</span><span className="text-xs text-[#8f879f]">{article.readingTime} min read</span></div><h2 className="mt-5 text-2xl font-bold leading-snug">{article.title}</h2><p className="mt-3 line-clamp-3 text-sm leading-7 text-[#a8a1b8]">{article.excerpt}</p></div><span className="mt-6 inline-flex items-center gap-2 text-sm text-[#c5a8ff]">Read article <ArrowUpRight size={16} className="transition group-hover:translate-x-1 group-hover:-translate-y-1" /></span></Link>)}</div> : <article className="card mt-12 grid min-h-[300px] place-items-center p-8 text-center"><div><p className="eyebrow">Journal</p><h2 className="mt-4 text-3xl font-bold">No published articles yet</h2><p className="mx-auto mt-3 max-w-md text-sm leading-7 text-[#a8a1b8]">Articles will appear here after they are published from the control center.</p></div></article>}
    </main>
  );
}

export default function BlogPage() {
  return <Suspense fallback={<main className="section page-top"><div className="glass h-80 animate-pulse rounded-2xl" /></main>}><BlogContent /></Suspense>;
}
