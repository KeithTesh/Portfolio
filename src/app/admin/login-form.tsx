"use client";

import { useState, type FormEvent } from "react";
import { Eye, EyeOff, LockKeyhole } from "lucide-react";
import { useRouter } from "next/navigation";

export function AdminLoginForm() {
  const [visible, setVisible] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setLoading(true);
    const form = new FormData(event.currentTarget);
    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: form.get("email"),
          password: form.get("password"),
          remember: form.get("remember") === "on",
        }),
      });
      const result = (await response.json()) as { error?: string };
      if (!response.ok) {
        setError(result.error ?? "Unable to sign in.");
        return;
      }
      router.refresh();
    } catch {
      setError("Unable to reach the sign-in service. Try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="grid min-h-screen place-items-center px-5 pt-24 pb-10">
      <div className="glass w-full max-w-[430px] rounded-[24px] p-7 md:p-9">
        <div className="mb-8 flex items-center gap-3">
          <span className="grid h-11 w-11 place-items-center rounded-xl border border-[#7045b5] bg-[#463671] font-mono font-bold">KN</span>
          <div>
            <p className="text-xs uppercase tracking-[.18em] text-[#c5a8ff]">The Shadow Monarch</p>
            <h1 className="mt-1 font-bold">The Monarch System</h1>
          </div>
        </div>
        <form onSubmit={submit}>
          <label className="text-sm" htmlFor="admin-email">Administrator email
            <input id="admin-email" required type="email" name="email" autoComplete="username" className="mt-2 h-12 w-full rounded-xl border border-[#302843] bg-[#080610]/60 px-4 outline-none focus:border-[#7045b5]" />
          </label>
          <label className="mt-5 block text-sm" htmlFor="admin-password">Password
            <span className="relative block">
              <input id="admin-password" required type={visible ? "text" : "password"} name="password" autoComplete="current-password" className="mt-2 h-12 w-full rounded-xl border border-[#302843] bg-[#080610]/60 px-4 pr-12 outline-none focus:border-[#7045b5]" />
              <button type="button" onClick={() => setVisible(!visible)} className="absolute right-3 top-1/2 -translate-y-1/2 text-[#a8a1b8]" aria-label={visible ? "Hide password" : "Show password"}>
                {visible ? <Eye size={17} /> : <EyeOff size={17} />}
              </button>
            </span>
          </label>
          <div className="mt-5 flex items-center justify-between text-xs text-[#a8a1b8]">
            <label className="flex items-center gap-2"><input name="remember" type="checkbox" className="accent-[#7045b5]" /> Remember me</label>
          </div>
          <button disabled={loading} className="primary-button mt-7 w-full disabled:cursor-wait disabled:opacity-70" type="submit">
            <LockKeyhole size={16} /> {loading ? "Signing in..." : "Sign in securely"}
          </button>
          {error && <p role="alert" className="mt-4 text-sm text-red-300">{error}</p>}
        </form>
      </div>
    </main>
  );
}
