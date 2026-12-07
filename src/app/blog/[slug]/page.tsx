import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ArrowLeft } from "lucide-react";
import { getPublishedArticle } from "@/lib/public-content";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const article = await getPublishedArticle(slug);
  if (!article) notFound();

  const image = article.openGraphImage || article.coverImage;
  return {
    title: article.seoTitle || article.title,
    description: article.seoDescription || article.excerpt,
    alternates: article.canonicalUrl ? { canonical: article.canonicalUrl } : undefined,
    openGraph: {
      title: article.seoTitle || article.title,
      description: article.seoDescription || article.excerpt,
      ...(image ? { images: [image] } : {}),
      type: "article",
    },
  };
}

async function ArticleContent({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const article = await getPublishedArticle(slug);
  if (!article) notFound();

  return (
    <main className="section page-top">
      <Link href="/blog" className="flex items-center gap-2 text-sm text-[#a8a1b8] hover:text-white"><ArrowLeft size={16} /> All articles</Link>
      <article className="mx-auto mt-10 max-w-4xl">
        <p className="eyebrow">{article.category?.name ?? "Journal"} · {article.readingTime} min read</p>
        <h1 className="mt-4 text-[clamp(2.5rem,9vw,5rem)] font-bold leading-[1.08] tracking-tight">{article.title}</h1>
        {article.excerpt && <p className="mt-6 text-xl leading-8 text-[#b7afc7]">{article.excerpt}</p>}
        <p className="mt-4 text-xs text-[#8f879f]">{article.publishedAt ? new Intl.DateTimeFormat(undefined, { dateStyle: "long" }).format(article.publishedAt) : ""}</p>
        <div className="mt-10 whitespace-pre-wrap break-words text-base leading-8 text-[#d0c9d9]">{article.content}</div>
      </article>
    </main>
  );
}

export default function ArticlePage({ params }: { params: Promise<{ slug: string }> }) {
  return <Suspense fallback={<main className="section page-top"><div className="glass h-96 animate-pulse rounded-2xl" /></main>}><ArticleContent params={params} /></Suspense>;
}
