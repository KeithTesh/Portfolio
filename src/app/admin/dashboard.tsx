"use client";

import { useState } from "react";
import { BarChart3, FolderKanban, Mail, Newspaper } from "lucide-react";
import { useRouter } from "next/navigation";

export function AdminDashboard() {
  const [signingOut, setSigningOut] = useState(false);
  const router = useRouter();

  async function logout() {
    setSigningOut(true);
    await fetch("/api/auth/logout", { method: "POST" });
    router.refresh();
  }

  return (
    <main className="min-h-screen px-4 pt-24 pb-10 md:px-7">
      <div className="mx-auto max-w-[1180px]">
        <div className="mb-8 flex items-center justify-between gap-4">
          <div><p className="eyebrow">Monarch System</p><h1 className="mt-2 text-3xl font-bold">Command overview</h1></div>
          <button onClick={logout} disabled={signingOut} className="secondary-button">{signingOut ? "Signing out..." : "Sign out"}</button>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[{ label: "Projects", value: "4", icon: FolderKanban }, { label: "Articles", value: "0", icon: Newspaper }, { label: "Messages", value: "0", icon: Mail }, { label: "Page views", value: "—", icon: BarChart3 }].map(({ label, value, icon: Icon }) => (
            <article key={label} className="glass rounded-2xl p-5"><div className="flex items-center justify-between"><Icon size={18} className="text-[#c5a8ff]" /><span className="text-2xl font-bold">{value}</span></div><p className="mt-5 text-sm text-[#a8a1b8]">{label}</p></article>
          ))}
        </div>
        <div className="mt-5 grid gap-5 lg:grid-cols-[1fr_320px]">
          <section className="glass rounded-2xl p-6"><div className="flex items-center justify-between"><h2 className="font-bold">Recent activity</h2><span className="text-xs text-[#a8a1b8]">Today</span></div><div className="mt-8 grid min-h-[260px] place-items-center rounded-xl border border-dashed border-[#302843] text-center"><div><BarChart3 className="mx-auto text-[#7045b5]" /><p className="mt-3 text-sm text-[#a8a1b8]">Analytics appear when the database is connected.</p></div></div></section>
          <aside className="glass rounded-2xl p-6"><h2 className="font-bold">Quick actions</h2><div className="mt-5 space-y-2"><button className="secondary-button w-full justify-start">Add project</button><button className="secondary-button w-full justify-start">Write article</button><button className="secondary-button w-full justify-start">Manage media</button></div></aside>
        </div>
      </div>
    </main>
  );
}
