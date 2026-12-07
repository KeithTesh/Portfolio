import Link from "next/link";

export default function BlogPage() {
  return (
    <main className="section page-top">
      <p className="eyebrow">Journal</p><h1 className="mt-4 text-5xl font-bold tracking-tight md:text-7xl">Notes from the <span className="gradient-text">build.</span></h1>
      <article className="card mt-12 grid min-h-[360px] place-items-center p-8 text-center"><div><p className="eyebrow">Coming soon</p><h2 className="mt-4 text-3xl font-bold">No published articles yet</h2><p className="mx-auto mt-3 max-w-md text-sm leading-7 text-[#a8a1b8]">Technical articles can be created and published from The Monarch System CMS.</p><Link href="/admin" className="secondary-button mt-7">Open CMS</Link></div></article>
    </main>
  );
}
