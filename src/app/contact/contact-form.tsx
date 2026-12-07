"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import { Mail, MapPin, Send } from "lucide-react";
import { profile } from "@/data/portfolio";

export function ContactForm({ email, available }: { email: string; available: boolean }) {
  const [status, setStatus] = useState<"idle" | "success" | "error" | "loading">("idle");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formElement = event.currentTarget;
    setStatus("loading");
    const form = new FormData(formElement);
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(Object.fromEntries(form)),
      });
      if (response.ok) {
        formElement.reset();
        setStatus("success");
      } else {
        setStatus("error");
      }
    } catch {
      setStatus("error");
    }
  }

  return (
    <main className="section page-top">
      <p className="eyebrow">Contact</p><h1 className="mt-4 max-w-3xl text-[clamp(2.6rem,9vw,4.5rem)] font-bold leading-[1.12] tracking-tight md:text-7xl">Let&apos;s build something <span className="gradient-text">remarkable.</span></h1>
      <div className="mt-12 grid gap-6 lg:grid-cols-[360px_1fr]">
        <aside className="glass h-fit rounded-2xl p-7"><div className="flex items-center gap-3"><span className={`status-dot ${available ? "" : "!bg-[#a8a1b8] !shadow-none"}`} /><p className="text-sm text-[#c5a8ff]">{available ? "Available for opportunities" : "Not currently available"}</p></div><div className="mt-8 space-y-5"><a className="flex items-start gap-3 break-all text-sm" href={`mailto:${email}`}><Mail size={18} className="mt-.5 shrink-0 text-[#7045b5]"/><span><span className="block text-[#a8a1b8]">Email</span>{email}</span></a><p className="flex items-start gap-3 text-sm"><MapPin size={18} className="mt-.5 shrink-0 text-[#7045b5]"/><span><span className="block text-[#a8a1b8]">Location</span>{profile.location}</span></p></div></aside>
        <form onSubmit={submit} className="card p-7 md:p-9">
          <div className="grid gap-5 md:grid-cols-2"><label className="text-sm">Name<input required name="name" className="mt-2 h-12 w-full rounded-xl border border-[#302843] bg-[#080610]/60 px-4 outline-none focus:border-[#7045b5]" /></label><label className="text-sm">Email<input required type="email" name="email" className="mt-2 h-12 w-full rounded-xl border border-[#302843] bg-[#080610]/60 px-4 outline-none focus:border-[#7045b5]" /></label></div>
          <label className="mt-5 block text-sm">Subject<input required name="subject" className="mt-2 h-12 w-full rounded-xl border border-[#302843] bg-[#080610]/60 px-4 outline-none focus:border-[#7045b5]" /></label>
          <label className="mt-5 block text-sm">Message<textarea required name="message" rows={7} className="mt-2 w-full resize-y rounded-xl border border-[#302843] bg-[#080610]/60 px-4 py-3 outline-none focus:border-[#7045b5]" /></label>
          <button disabled={status === "loading"} className="primary-button mt-6" type="submit">{status === "loading" ? "Sending..." : "Send message"} <Send size={16}/></button>
          {status === "success" && <p className="mt-4 text-sm text-emerald-300" role="status">Message sent successfully.</p>}
          {status === "error" && <p className="mt-4 text-sm text-red-300" role="alert">Unable to send the message. Please try again.</p>}
        </form>
      </div>
    </main>
  );
}
