"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { useState } from "react";

const links = [
  ["Home", "/"], ["About", "/about"], ["Projects", "/projects"], ["Blog", "/blog"], ["Contact", "/contact"],
];

export function Navigation() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  return (
    <header className="fixed inset-x-0 top-0 z-50 px-4 pt-4">
      <nav className="glass mx-auto flex h-16 max-w-[1180px] items-center justify-between rounded-2xl px-5" aria-label="Main navigation">
        <Link href="/" className="flex items-center gap-3 focus-ring" aria-label="Keith Ndege home">
          <span className="grid h-9 w-9 place-items-center rounded-lg border border-[#7045b5] bg-[#463671] font-mono text-sm font-bold">KN</span>
          <span className="hidden text-sm font-bold sm:block">Keith Ndege</span>
        </Link>
        <div className="hidden items-center gap-7 md:flex">
          {links.map(([label, href]) => (
            <Link key={href} href={href} className={`nav-link text-sm ${pathname === href ? "active" : ""}`}>{label}</Link>
          ))}
        </div>
        <div className="hidden md:block"><Link href="/contact" className="primary-button min-h-10 px-4 text-sm">Let&apos;s talk</Link></div>
        <button className="grid h-10 w-10 place-items-center rounded-lg border border-[#302843] md:hidden" onClick={() => setOpen(!open)} aria-expanded={open} aria-label="Toggle navigation">
          {open ? <X size={18}/> : <Menu size={18}/>}
        </button>
      </nav>
      {open && (
        <div className="glass mx-auto mt-2 max-w-[1180px] rounded-2xl p-3 md:hidden">
          {links.map(([label, href]) => <Link key={href} href={href} onClick={() => setOpen(false)} className="block rounded-xl px-4 py-3 text-sm text-[#c5a8ff]">{label}</Link>)}
        </div>
      )}
    </header>
  );
}
