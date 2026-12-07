"use client";

import { useCallback, useEffect, useId, useMemo, useState } from "react";
import type { FormEvent, ReactNode } from "react";
import Image from "next/image";
import {
  Archive,
  ArrowUpRight,
  BarChart3,
  CalendarDays,
  Check,
  FileImage,
  FolderKanban,
  Globe2,
  Info,
  ImagePlus,
  Inbox,
  LayoutDashboard,
  LoaderCircle,
  LogOut,
  Mail,
  Newspaper,
  Plus,
  Search,
  Send,
  Settings,
  ShieldCheck,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { slugify } from "@/lib/slug";
import { AdminDialogProvider, useAdminDialog } from "./admin-dialog";

type Section =
  | "Overview"
  | "Projects"
  | "Articles"
  | "Media"
  | "Calendar"
  | "Social"
  | "Analytics"
  | "Inbox"
  | "SEO"
  | "Settings"
  | "Profile";

type Project = {
  id: string;
  title: string;
  slug: string;
  shortDesc: string;
  category: string;
  status: "DRAFT" | "PUBLISHED" | "SCHEDULED" | "ARCHIVED";
  featured: boolean;
  technologies: string[];
  fullDesc: string;
  problem: string;
  solution: string;
  features: string[];
  coverImage: string | null;
  demoUrl: string | null;
  githubUrl: string | null;
  seoTitle: string | null;
  seoDescription: string | null;
  canonicalUrl: string | null;
  openGraphImage: string | null;
};

type Article = {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  category: string;
  tags: string[];
  status: "DRAFT" | "PUBLISHED" | "SCHEDULED" | "ARCHIVED";
  publishedAt: string | null;
  updatedAt: string;
  readingTime: number;
  coverImage: string | null;
  seoTitle: string | null;
  seoDescription: string | null;
  canonicalUrl: string | null;
  openGraphImage: string | null;
};

type Message = {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  read: boolean;
  archived: boolean;
  createdAt: string;
};

type Overview = {
  stats: {
    projects: number;
    publishedProjects: number;
    draftProjects: number;
    articles: number;
    publishedArticles: number;
    draftArticles: number;
    mediaAssets: number;
    messages: number;
    unreadMessages: number;
  };
  analytics: { configured: boolean; message: string };
  integrations: {
    database: { status: string; message: string };
    googleAnalytics: { status: string; message: string };
    socialPublishing: { status: string; message: string };
  };
  recentActivity: { id: string; summary: string; createdAt: string }[];
};

type MediaAsset = {
  id: string;
  name: string;
  url: string;
  mimeType: string;
  size: number;
  alt: string | null;
  folderId: string | null;
  folder: { id: string; name: string } | null;
};

type MediaFolder = { id: string; name: string; _count: { assets: number } };
type SocialPlatform = { id: string; slug: string; name: string; status: string };
type SocialPost = {
  id: string;
  caption: string;
  hashtags: string[];
  status: "DRAFT" | "PUBLISHED" | "SCHEDULED" | "FAILED";
  scheduledAt: string | null;
  publishedAt: string | null;
  publishedUrl: string | null;
  platform: { name: string; slug: string };
};
type CalendarEvent = { id: string; type: string; title: string; status: string; date: string };

type SiteSettings = {
  siteTitle: string;
  description: string | null;
  keywords: string | null;
  siteUrl: string | null;
  ogImage: string | null;
  noIndex: boolean;
  verification: string | null;
  headline: string | null;
  heroDescription: string | null;
  profileIntroduction: string | null;
  profileImage: string | null;
  about: string | null;
  cvUrl: string | null;
  contactEmail: string | null;
  footerText: string | null;
  available: boolean;
};

type SocialLink = { label: string; url: string; icon?: string };
type AdminProfile = { id: string; name: string; email: string; createdAt: string };

type DashboardData = {
  overview?: Overview;
  projects?: Project[];
  articles?: Article[];
  messages?: Message[];
  media?: { assets: MediaAsset[]; folders: MediaFolder[]; cloudinary: { configured: boolean } };
  social?: { posts: SocialPost[]; platforms: SocialPlatform[] };
  calendar?: { events: CalendarEvent[] };
  analytics?: { configured: boolean; provider: string; message: string; metrics?: Record<string, string | number>; topPages?: { path: string; views: number }[] };
  settings?: { settings: (SiteSettings & { id: string }) | null; socialLinks: SocialLink[] };
  profile?: AdminProfile;
};

type ProjectForm = {
  title: string;
  slug: string;
  shortDesc: string;
  fullDesc: string;
  problem: string;
  solution: string;
  category: string;
  status: "DRAFT" | "PUBLISHED" | "SCHEDULED" | "ARCHIVED";
  featured: boolean;
  coverImage: string;
  demoUrl: string;
  githubUrl: string;
  technologies: string;
  features: string;
  seoTitle: string;
  seoDescription: string;
  canonicalUrl: string;
  openGraphImage: string;
};

type ArticleForm = {
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  category: string;
  tags: string;
  status: "DRAFT" | "PUBLISHED" | "SCHEDULED" | "ARCHIVED";
  coverImage: string;
  readingTime: number;
  seoTitle: string;
  seoDescription: string;
  canonicalUrl: string;
  openGraphImage: string;
};

const sections: { label: Section; icon: typeof LayoutDashboard; group: string }[] = [
  { label: "Overview", icon: LayoutDashboard, group: "Workspace" },
  { label: "Projects", icon: FolderKanban, group: "Workspace" },
  { label: "Articles", icon: Newspaper, group: "Workspace" },
  { label: "Media", icon: FileImage, group: "Workspace" },
  { label: "Calendar", icon: CalendarDays, group: "Publish" },
  { label: "Social", icon: Send, group: "Publish" },
  { label: "Analytics", icon: BarChart3, group: "Insights" },
  { label: "Inbox", icon: Inbox, group: "Insights" },
  { label: "SEO", icon: Globe2, group: "Site" },
  { label: "Settings", icon: Settings, group: "Site" },
  { label: "Profile", icon: ShieldCheck, group: "Site" },
];

function getSectionFromUrl(search: string): Section {
  const sectionParam = new URLSearchParams(search).get("section")?.toLowerCase();
  return sections.find(({ label }) => label.toLowerCase() === sectionParam)?.label ?? "Overview";
}

const emptyProject: ProjectForm = {
  title: "",
  slug: "",
  shortDesc: "",
  fullDesc: "",
  problem: "",
  solution: "",
  category: "",
  status: "DRAFT",
  featured: false,
  coverImage: "",
  demoUrl: "",
  githubUrl: "",
  technologies: "",
  features: "",
  seoTitle: "",
  seoDescription: "",
  canonicalUrl: "",
  openGraphImage: "",
};

const emptyArticle: ArticleForm = {
  title: "",
  slug: "",
  excerpt: "",
  content: "",
  category: "",
  tags: "",
  status: "DRAFT",
  coverImage: "",
  readingTime: 1,
  seoTitle: "",
  seoDescription: "",
  canonicalUrl: "",
  openGraphImage: "",
};

async function requestJson<T>(url: string, init?: RequestInit): Promise<T> {
  const isFormData = init?.body instanceof FormData;
  const response = await fetch(url, {
    ...init,
    headers: {
      ...(isFormData ? {} : { "Content-Type": "application/json" }),
      ...init?.headers,
    },
  });
  const result: unknown = await response.json().catch(() => null);
  if (!response.ok) {
    const message =
      result && typeof result === "object" && "error" in result && typeof result.error === "string"
        ? result.error
        : "The request could not be completed.";
    throw new Error(message);
  }
  return result as T;
}

function splitList(value: string) {
  return value.split(",").map((item) => item.trim()).filter(Boolean);
}

function formatDate(value: string | null | undefined) {
  if (!value) return "Not scheduled";
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "Not scheduled"
    : new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle: "short" }).format(date);
}

function humanStatus(value: string) {
  return value.toLowerCase().replaceAll("_", " ");
}

function StatusBadge({ value }: { value: string }) {
  return (
    <span className={`inline-flex rounded-full border px-2.5 py-1 text-[11px] font-semibold capitalize ${
      value === "PUBLISHED" || value === "CONNECTED"
        ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-200"
        : value === "SCHEDULED"
          ? "border-sky-500/30 bg-sky-500/10 text-sky-200"
          : value === "FAILED" || value === "ERROR"
            ? "border-rose-500/30 bg-rose-500/10 text-rose-200"
            : "border-[#403552] bg-[#211b2c] text-[#c5bfd0]"
    }`}>
      {humanStatus(value)}
    </span>
  );
}

function FieldLabel({ label, hint }: { label: string; hint?: string }) {
  return (
    <span className="inline-flex items-center gap-1.5">
      {label}
      {hint && <Info size={14} aria-hidden="true" className="shrink-0 cursor-help text-[#9b8cb5]" />}
    </span>
  );
}

function Field({
  label,
  hint,
  value,
  onChange,
  placeholder,
  type = "text",
  required = false,
}: {
  label: string;
  hint?: string;
  value: string | number;
  onChange: (value: string) => void;
  placeholder?: string;
  type?: string;
  required?: boolean;
}) {
  const hintId = useId();

  return (
    <label title={hint} className="block min-w-0 space-y-2 text-sm text-[#c8c1d4]">
      <FieldLabel label={label} hint={hint} />
      <input
        className="admin-input"
        type={type}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        required={required}
        title={hint}
        aria-describedby={hint ? hintId : undefined}
      />
      {hint && <span id={hintId} className="sr-only">{hint}</span>}
    </label>
  );
}

function TextArea({
  label,
  hint,
  value,
  onChange,
  rows = 4,
  placeholder,
}: {
  label: string;
  hint?: string;
  value: string;
  onChange: (value: string) => void;
  rows?: number;
  placeholder?: string;
}) {
  const hintId = useId();

  return (
    <label title={hint} className="block min-w-0 space-y-2 text-sm text-[#c8c1d4]">
      <FieldLabel label={label} hint={hint} />
      <textarea
        className="admin-input resize-y"
        rows={rows}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        title={hint}
        aria-describedby={hint ? hintId : undefined}
      />
      {hint && <span id={hintId} className="sr-only">{hint}</span>}
    </label>
  );
}

function SectionHeading({
  eyebrow,
  title,
  description,
  action,
}: {
  eyebrow: string;
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        <p className="eyebrow">{eyebrow}</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">{title}</h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-[#a8a1b8]">{description}</p>
      </div>
      {action}
    </div>
  );
}

export function AdminDashboard() {
  return (
    <AdminDialogProvider>
      <AdminDashboardContent />
    </AdminDialogProvider>
  );
}

function AdminDashboardContent() {
  const searchParams = useSearchParams();
  const activeSection = getSectionFromUrl(searchParams.toString());
  const [data, setData] = useState<DashboardData>({});
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [signingOut, setSigningOut] = useState(false);
  const router = useRouter();

  const fetchSectionData = useCallback(async (section: Section): Promise<Partial<DashboardData>> => {
    if (section === "Overview") {
      return { overview: await requestJson<Overview>("/api/admin/overview") };
    }
    if (section === "Projects") {
      const result = await requestJson<{ projects: Project[] }>("/api/admin/projects");
      return { projects: result.projects };
    }
    if (section === "Articles") {
      const result = await requestJson<{ posts: Article[] }>("/api/admin/blog");
      return { articles: result.posts };
    }
    if (section === "Media") {
      return { media: await requestJson<NonNullable<DashboardData["media"]>>("/api/admin/media") };
    }
    if (section === "Calendar") {
      return { calendar: await requestJson<NonNullable<DashboardData["calendar"]>>("/api/admin/calendar") };
    }
    if (section === "Social") {
      return { social: await requestJson<NonNullable<DashboardData["social"]>>("/api/admin/social-posts") };
    }
    if (section === "Analytics") {
      return { analytics: await requestJson<NonNullable<DashboardData["analytics"]>>("/api/admin/analytics") };
    }
    if (section === "Inbox") {
      const result = await requestJson<{ messages: Message[] }>("/api/admin/messages");
      return { messages: result.messages };
    }
    if (section === "SEO" || section === "Settings") {
      return { settings: await requestJson<NonNullable<DashboardData["settings"]>>("/api/admin/settings") };
    }
    if (section === "Profile") {
      const result = await requestJson<{ profile: AdminProfile }>("/api/admin/profile");
      return { profile: result.profile };
    }
    return {};
  }, []);

  const loadSection = useCallback(async (section: Section) => {
    if (section === "Overview") {
      setData((current) => ({ ...current, overview: undefined }));
    }

    try {
      const result = await fetchSectionData(section);
      setData((current) => ({ ...current, ...result }));
    } catch (loadError) {
      if (section === "Overview") {
        setData((current) => ({ ...current, overview: undefined }));
      }
      setError(loadError instanceof Error ? loadError.message : "Could not load this section.");
    } finally {
      setLoading(false);
    }
  }, [fetchSectionData]);

  useEffect(() => {
    let active = true;
    void fetchSectionData(activeSection)
      .then((result) => {
        if (active) setData((current) => ({ ...current, ...result }));
      })
      .catch((loadError: unknown) => {
        if (!active) return;
        if (activeSection === "Overview") {
          setData((current) => ({ ...current, overview: undefined }));
        }
        setError(loadError instanceof Error ? loadError.message : "Could not load this section.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, [activeSection, fetchSectionData]);

  async function mutate<T>(url: string, method: string, payload?: unknown) {
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const result = await requestJson<T>(url, {
        method,
        ...(payload !== undefined ? { body: JSON.stringify(payload) } : {}),
      });
      setNotice("Changes saved.");
      await loadSection(activeSection);
      return result;
    } catch (mutationError) {
      setError(mutationError instanceof Error ? mutationError.message : "The request could not be completed.");
      return null;
    } finally {
      setBusy(false);
    }
  }

  function navigateToSection(section: Section) {
    const nextSearchParams = new URLSearchParams(window.location.search);
    if (section === "Overview") nextSearchParams.delete("section");
    else nextSearchParams.set("section", section.toLowerCase());
    const query = nextSearchParams.toString();
    const nextUrl = query ? `/admin?${query}` : "/admin";
    const currentUrl = `${window.location.pathname}${window.location.search}`;

    setNotice("");
    setError("");
    setLoading(true);
    if (activeSection === section) {
      if (currentUrl !== nextUrl) router.push(nextUrl, { scroll: false });
      void loadSection(section);
      return;
    }
    router.push(nextUrl, { scroll: false });
  }

  async function logout() {
    setSigningOut(true);
    try {
      const response = await fetch("/api/auth/logout", { method: "POST" });
      if (!response.ok) throw new Error("Could not sign out. Try again.");
      router.refresh();
    } catch (logoutError) {
      setSigningOut(false);
      setError(logoutError instanceof Error ? logoutError.message : "Could not sign out.");
    }
  }

  const groupedSections = useMemo(
    () => Array.from(new Set(sections.map((item) => item.group))).map((group) => ({
      group,
      items: sections.filter((item) => item.group === group),
    })),
    [],
  );

  const unreadCount = data.overview?.stats.unreadMessages ?? 0;

  return (
    <main className="min-h-screen px-3 pb-8 pt-20 sm:px-5 lg:px-7 lg:pt-8">
      <div className="mx-auto max-w-[1500px]">
        <header className="mb-5 flex items-center justify-between gap-3 rounded-2xl border border-[#302843] bg-[#100c19]/90 px-4 py-3 lg:hidden">
          <div className="min-w-0">
            <p className="eyebrow">Monarch Control Center</p>
            <p className="mt-1 truncate text-sm font-bold">Keith Ndege</p>
          </div>
          <button onClick={logout} disabled={signingOut} className="icon-button cursor-pointer" aria-label="Sign out">
            {signingOut ? <LoaderCircle className="animate-spin" size={18} /> : <LogOut size={18} />}
          </button>
        </header>

        <div className="grid gap-5 lg:grid-cols-[245px_minmax(0,1fr)]">
          <aside className="glass h-fit rounded-2xl p-3 lg:sticky lg:top-6">
            <div className="hidden px-3 pb-5 pt-3 lg:block">
              <p className="eyebrow">Monarch</p>
              <p className="mt-2 text-lg font-bold">Control Center</p>
              <p className="mt-1 text-xs text-[#8f879f]">Single-admin workspace</p>
            </div>
            <nav aria-label="Control center sections" className="flex gap-1 overflow-x-auto pb-1 lg:block lg:space-y-5 lg:overflow-visible">
              {groupedSections.map(({ group, items }) => (
                <div key={group} className="shrink-0 lg:space-y-1">
                  <p className="hidden px-3 pb-1 text-[10px] font-semibold uppercase tracking-[.18em] text-[#756c84] lg:block">{group}</p>
                  <div className="flex gap-1 lg:block lg:space-y-1">
                    {items.map(({ label, icon: Icon }) => (
                      <button
                        key={label}
                        onClick={() => {
                          navigateToSection(label);
                        }}
                        className={`flex min-h-10 cursor-pointer items-center gap-2 whitespace-nowrap rounded-xl px-3 text-left text-xs font-semibold transition sm:text-sm lg:w-full ${
                          activeSection === label
                            ? "bg-[#493871] text-white shadow-[0_8px_24px_rgba(70,55,113,.35)]"
                            : "text-[#a8a1b8] hover:bg-white/5 hover:text-white"
                        }`}
                      >
                        <Icon size={16} aria-hidden="true" />
                        {label}
                        {label === "Inbox" && unreadCount > 0 && (
                          <span className="ml-auto rounded-full bg-[#a477ff] px-1.5 py-0.5 text-[10px] text-white">{unreadCount}</span>
                        )}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </nav>
            <div className="mt-5 hidden border-t border-[#302843] pt-4 lg:block">
              <a href="/" target="_blank" rel="noreferrer" className="flex min-h-10 items-center gap-2 rounded-xl px-3 text-sm text-[#a8a1b8] hover:bg-white/5 hover:text-white">
                <ArrowUpRight size={16} /> View portfolio
              </a>
              <button onClick={logout} disabled={signingOut} className="flex min-h-10 w-full cursor-pointer items-center gap-2 rounded-xl px-3 text-sm text-[#a8a1b8] hover:bg-white/5 hover:text-white">
                {signingOut ? <LoaderCircle size={16} className="animate-spin" /> : <LogOut size={16} />} Sign out
              </button>
            </div>
          </aside>

          <section className="min-w-0">
            {(error || notice) && (
              <div role={error ? "alert" : "status"} className={`mb-4 flex items-start justify-between gap-3 rounded-xl border px-4 py-3 text-sm ${
                error ? "border-rose-500/30 bg-rose-500/10 text-rose-100" : "border-emerald-500/30 bg-emerald-500/10 text-emerald-100"
              }`}>
                <span>{error || notice}</span>
                <button onClick={() => { setError(""); setNotice(""); }} aria-label="Dismiss message"><X size={16} /></button>
              </div>
            )}
            {loading ? (
              <div className="glass grid min-h-[420px] place-items-center rounded-2xl">
                <div className="text-center text-sm text-[#aaa2b9]"><LoaderCircle className="mx-auto mb-3 animate-spin text-[#c5a8ff]" />Loading {activeSection.toLowerCase()}…</div>
              </div>
            ) : (
              <>
                {activeSection === "Overview" && <OverviewPanel overview={data.overview} onNavigate={navigateToSection} />}
                {activeSection === "Projects" && <ProjectsPanel projects={data.projects ?? []} busy={busy} onMutate={mutate} />}
                {activeSection === "Articles" && <ArticlesPanel articles={data.articles ?? []} busy={busy} onMutate={mutate} />}
                {activeSection === "Media" && <MediaPanel media={data.media} onRefresh={() => loadSection("Media")} setError={setError} setNotice={setNotice} />}
                {activeSection === "Calendar" && <CalendarPanel events={data.calendar?.events ?? []} />}
                {activeSection === "Social" && <SocialPanel social={data.social} busy={busy} onMutate={mutate} />}
                {activeSection === "Analytics" && <AnalyticsPanel analytics={data.analytics} error={error} />}
                {activeSection === "Inbox" && <InboxPanel messages={data.messages ?? []} busy={busy} onMutate={mutate} />}
                {activeSection === "SEO" && <SeoPanel settings={data.settings} busy={busy} onMutate={mutate} />}
                {activeSection === "Settings" && <SettingsPanel settings={data.settings} busy={busy} onMutate={mutate} />}
                {activeSection === "Profile" && <ProfilePanel profile={data.profile} busy={busy} onMutate={mutate} />}
              </>
            )}
          </section>
        </div>
      </div>
    </main>
  );
}

function OverviewPanel({ overview, onNavigate }: { overview?: Overview; onNavigate: (section: Section) => void }) {
  const stats = overview?.stats;
  const cards = [
    { label: "Projects", value: stats?.projects ?? 0, note: `${stats?.publishedProjects ?? 0} published`, icon: FolderKanban, target: "Projects" as Section },
    { label: "Articles", value: stats?.articles ?? 0, note: `${stats?.publishedArticles ?? 0} published`, icon: Newspaper, target: "Articles" as Section },
    { label: "Messages", value: stats?.messages ?? 0, note: `${stats?.unreadMessages ?? 0} unread`, icon: Mail, target: "Inbox" as Section },
    { label: "Media assets", value: stats?.mediaAssets ?? 0, note: "In your library", icon: FileImage, target: "Media" as Section },
  ];

  return (
    <>
      <SectionHeading eyebrow="Workspace" title="Command overview" description="A clear view of your portfolio content, messages, and integrations." />
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map(({ label, value, note, icon: Icon, target }) => (
          <button key={label} onClick={() => onNavigate(target)} className="glass rounded-2xl p-5 text-left transition hover:border-[#7045b5]">
            <div className="flex items-center justify-between"><Icon size={18} className="text-[#c5a8ff]" /><span className="text-2xl font-bold tabular-nums">{value}</span></div>
            <p className="mt-5 text-sm font-semibold">{label}</p><p className="mt-1 text-xs text-[#a8a1b8]">{note}</p>
          </button>
        ))}
      </div>
      <div className="mt-4 grid gap-4 xl:grid-cols-[minmax(0,1.3fr)_minmax(280px,.7fr)]">
        <section className="glass min-w-0 rounded-2xl p-5 sm:p-6">
          <div className="flex items-center justify-between gap-3"><div><h2 className="font-bold">Recent activity</h2><p className="mt-1 text-xs text-[#9991a9]">Changes recorded in the control center</p></div><ShieldCheck size={18} className="text-[#c5a8ff]" /></div>
          {overview?.recentActivity.length ? (
            <ul className="mt-5 divide-y divide-[#302843]">
              {overview.recentActivity.map((item) => <li key={item.id} className="flex flex-col gap-1 py-3 sm:flex-row sm:items-center sm:justify-between"><span className="text-sm">{item.summary}</span><time className="shrink-0 text-xs text-[#8f879f]">{formatDate(item.createdAt)}</time></li>)}
            </ul>
          ) : <div className="mt-5 rounded-xl border border-dashed border-[#403552] px-4 py-10 text-center text-sm text-[#9991a9]">Activity will appear here as you manage your content.</div>}
        </section>
        <section className="glass rounded-2xl p-5 sm:p-6">
          <h2 className="font-bold">Integrations</h2>
          <div className="mt-4 space-y-3">
            <IntegrationRow
              name="Neon database"
              status={overview?.integrations.database.status ?? "UNKNOWN"}
              note={overview?.integrations.database.message ?? "The database connection could not be verified."}
            />
            <IntegrationRow
              name="Google Analytics"
              status={overview?.integrations.googleAnalytics.status ?? "UNKNOWN"}
              note={overview?.integrations.googleAnalytics.message ?? "Analytics configuration could not be verified."}
            />
            <IntegrationRow
              name="Social publishing"
              status={overview?.integrations.socialPublishing.status ?? "UNKNOWN"}
              note={overview?.integrations.socialPublishing.message ?? "Social account status could not be verified."}
            />
          </div>
        </section>
      </div>
    </>
  );
}

function IntegrationRow({ name, status, note }: { name: string; status: string; note: string }) {
  return <div className="rounded-xl border border-[#302843] bg-[#100c19]/60 p-3"><div className="flex items-center justify-between gap-2"><p className="text-sm font-semibold">{name}</p><StatusBadge value={status} /></div><p className="mt-1 text-xs leading-5 text-[#9991a9]">{note}</p></div>;
}

function ProjectsPanel({
  projects,
  busy,
  onMutate,
}: {
  projects: Project[];
  busy: boolean;
  onMutate: <T>(url: string, method: string, payload?: unknown) => Promise<T | null>;
}) {
  const { confirm } = useAdminDialog();
  const [form, setForm] = useState<ProjectForm | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [slugEdited, setSlugEdited] = useState(false);
  const [query, setQuery] = useState("");
  const filtered = projects.filter((project) => `${project.title} ${project.category}`.toLowerCase().includes(query.toLowerCase()));
  const setField = (key: keyof ProjectForm, value: string | boolean) => setForm((current) => current ? { ...current, [key]: value } : current);

  function edit(project: Project) {
    setSlugEdited(false);
    setEditingId(project.id);
    setForm({
      ...emptyProject,
      ...project,
      fullDesc: project.fullDesc,
      problem: project.problem,
      solution: project.solution,
      technologies: project.technologies.join(", "),
      features: project.features.join(", "),
      coverImage: project.coverImage ?? "",
      demoUrl: project.demoUrl ?? "",
      githubUrl: project.githubUrl ?? "",
      seoTitle: project.seoTitle ?? "",
      seoDescription: project.seoDescription ?? "",
      canonicalUrl: project.canonicalUrl ?? "",
      openGraphImage: project.openGraphImage ?? "",
    });
  }

  function changeTitle(value: string) {
    setForm((current) => current
      ? { ...current, title: value, slug: slugEdited ? current.slug : slugify(value) }
      : current);
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!form) return;
    const payload = {
      ...form,
      technologies: splitList(form.technologies),
      features: splitList(form.features),
      embedEnabled: false,
    };
    const result = await onMutate(editingId ? `/api/admin/projects/${editingId}` : "/api/admin/projects", editingId ? "PATCH" : "POST", payload);
    if (result) { setForm(null); setEditingId(null); setSlugEdited(false); }
  }

  return (
    <>
      <SectionHeading eyebrow="Portfolio" title="Projects" description="Manage the case studies and work shown on your portfolio." action={<button className="primary-button" onClick={() => { setEditingId(null); setSlugEdited(false); setForm({ ...emptyProject }); }}><Plus size={16} /> New project</button>} />
      <div className="glass overflow-hidden rounded-2xl">
        <div className="flex flex-col gap-3 border-b border-[#302843] p-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-[#aaa2b9]">{projects.length} projects · {projects.filter((item) => item.status === "DRAFT").length} drafts</p>
          <label className="relative block w-full sm:max-w-xs"><Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#8f879f]" /><input className="admin-input !min-h-10 !pl-9" placeholder="Search projects" value={query} onChange={(event) => setQuery(event.target.value)} /></label>
        </div>
        <div className="divide-y divide-[#302843]">
          {filtered.map((project) => (
            <article key={project.id} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
              <div className="min-w-0"><div className="flex flex-wrap items-center gap-2"><h2 className="font-semibold">{project.title}</h2><StatusBadge value={project.status} /></div><p className="mt-1 line-clamp-2 text-sm text-[#9e96ad]">{project.shortDesc}</p><p className="mt-2 text-xs text-[#81788f]">{project.category} · {project.technologies.join(", ") || "No technologies tagged"}</p></div>
              <div className="flex shrink-0 gap-2"><button className="secondary-button !min-h-9 !px-3 text-xs" onClick={() => edit(project)}>Edit</button><button disabled={busy} className="icon-button danger-button" aria-label={`Delete ${project.title}`} onClick={async () => { if (await confirm({ title: "Delete project?", message: `Delete “${project.title}”? This cannot be undone.`, confirmLabel: "Delete", intent: "danger" })) await onMutate(`/api/admin/projects/${project.id}`, "DELETE"); }}><Trash2 size={16} /></button></div>
            </article>
          ))}
          {!filtered.length && <EmptyState title="No projects found" message={query ? "Try another search." : "Create a project to start adding portfolio work."} />}
        </div>
      </div>
      {form && (
        <EditorModal title={editingId ? "Edit project" : "Create project"} onClose={() => { setForm(null); setEditingId(null); setSlugEdited(false); }}>
          <form onSubmit={save} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field required label="Project title" hint="The name displayed on the project card and detail page." value={form.title} onChange={changeTitle} />
              <Field required label="URL slug" hint="The project URL ending. It follows the title automatically until you edit this field." value={form.slug} onChange={(value) => { setSlugEdited(true); setField("slug", slugify(value)); }} />
              <Field required label="Category" hint="A short grouping label, such as Web App or Data Engineering." value={form.category} onChange={(value) => setField("category", value)} />
              <label title="Drafts stay private. Published projects appear on your public portfolio." className="block space-y-2 text-sm text-[#c8c1d4]">
                <FieldLabel label="Status" hint="Drafts stay private. Published projects appear on your public portfolio." />
                <select className="admin-input" value={form.status} onChange={(event) => setField("status", event.target.value)} title="Drafts stay private. Published projects appear on your public portfolio." aria-describedby="project-status-hint"><StatusOptions /></select>
                <span id="project-status-hint" className="sr-only">Drafts stay private. Published projects appear on your public portfolio.</span>
              </label>
              <Field label="Cover image URL" hint="An image URL used for the project card and detail page." value={form.coverImage} onChange={(value) => setField("coverImage", value)} />
              <Field label="Live demo URL" hint="Link to the deployed version people can try." value={form.demoUrl} onChange={(value) => setField("demoUrl", value)} />
              <Field label="Repository URL" hint="Link to the source repository for this project." value={form.githubUrl} onChange={(value) => setField("githubUrl", value)} />
              <Field label="Technologies (comma separated)" hint="List the main tools or languages, separated by commas." value={form.technologies} onChange={(value) => setField("technologies", value)} />
            </div>
            <TextArea label="Short description" hint="A concise summary shown on the project card." rows={3} value={form.shortDesc} onChange={(value) => setField("shortDesc", value)} />
            <TextArea label="Full description" hint="The complete project overview shown on its detail page." rows={4} value={form.fullDesc} onChange={(value) => setField("fullDesc", value)} />
            <div className="grid gap-4 sm:grid-cols-2">
              <TextArea label="Problem" hint="Describe the need or challenge this project addressed." value={form.problem} onChange={(value) => setField("problem", value)} />
              <TextArea label="Solution" hint="Explain how the project addressed that challenge." value={form.solution} onChange={(value) => setField("solution", value)} />
            </div>
            <TextArea label="Features (comma separated)" hint="List notable features, separated by commas." rows={2} value={form.features} onChange={(value) => setField("features", value)} />
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="SEO title" hint="The title search engines and link previews should use." value={form.seoTitle} onChange={(value) => setField("seoTitle", value)} />
              <Field label="SEO description" hint="A short search-result and sharing summary for this project." value={form.seoDescription} onChange={(value) => setField("seoDescription", value)} />
              <Field label="Canonical URL" hint="Use only if this content's preferred public URL differs from its normal project URL." type="url" value={form.canonicalUrl} onChange={(value) => setField("canonicalUrl", value)} />
              <Field label="Open Graph image URL" hint="The image shown when this project link is shared." type="url" value={form.openGraphImage} onChange={(value) => setField("openGraphImage", value)} />
            </div>
            <label title="Show this project in featured areas of the portfolio." className="flex items-center gap-2 text-sm text-[#c8c1d4]">
              <input type="checkbox" checked={form.featured} onChange={(event) => setField("featured", event.target.checked)} aria-describedby="project-featured-hint" />
              <FieldLabel label="Feature this project" hint="Show this project in featured areas of the portfolio." />
              <span id="project-featured-hint" className="sr-only">Show this project in featured areas of the portfolio.</span>
            </label>
            <FormActions busy={busy} onCancel={() => { setForm(null); setEditingId(null); setSlugEdited(false); }} />
          </form>
        </EditorModal>
      )}
    </>
  );
}

function ArticlesPanel({
  articles,
  busy,
  onMutate,
}: {
  articles: Article[];
  busy: boolean;
  onMutate: <T>(url: string, method: string, payload?: unknown) => Promise<T | null>;
}) {
  const { confirm } = useAdminDialog();
  const [form, setForm] = useState<ArticleForm | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [slugEdited, setSlugEdited] = useState(false);
  const [query, setQuery] = useState("");
  const filtered = articles.filter((article) => `${article.title} ${article.category}`.toLowerCase().includes(query.toLowerCase()));
  const setField = (key: keyof ArticleForm, value: string | number) => setForm((current) => current ? { ...current, [key]: value } : current);

  function edit(article: Article) {
    setSlugEdited(false);
    setEditingId(article.id);
    setForm({
      ...emptyArticle,
      ...article,
      category: article.category ?? "",
      tags: article.tags.join(", "),
      coverImage: article.coverImage ?? "",
      seoTitle: article.seoTitle ?? "",
      seoDescription: article.seoDescription ?? "",
      canonicalUrl: article.canonicalUrl ?? "",
      openGraphImage: article.openGraphImage ?? "",
    });
  }

  function changeTitle(value: string) {
    setForm((current) => current
      ? { ...current, title: value, slug: slugEdited ? current.slug : slugify(value) }
      : current);
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!form) return;
    const payload = { ...form, tags: splitList(form.tags) };
    const result = await onMutate(editingId ? `/api/admin/blog/${editingId}` : "/api/admin/blog", editingId ? "PATCH" : "POST", payload);
    if (result) { setForm(null); setEditingId(null); setSlugEdited(false); }
  }

  return (
    <>
      <SectionHeading eyebrow="Publishing" title="Articles" description="Draft, publish, and optimize articles. Nothing is published until you choose a published status." action={<button className="primary-button" onClick={() => { setEditingId(null); setSlugEdited(false); setForm({ ...emptyArticle }); }}><Plus size={16} /> Write article</button>} />
      <div className="glass overflow-hidden rounded-2xl">
        <div className="flex flex-col gap-3 border-b border-[#302843] p-4 sm:flex-row sm:items-center sm:justify-between"><p className="text-sm text-[#aaa2b9]">{articles.length} articles</p><label className="relative block w-full sm:max-w-xs"><Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#8f879f]" /><input className="admin-input !min-h-10 !pl-9" placeholder="Search articles" value={query} onChange={(event) => setQuery(event.target.value)} /></label></div>
        <div className="divide-y divide-[#302843]">
          {filtered.map((article) => <article key={article.id} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5"><div className="min-w-0"><div className="flex flex-wrap items-center gap-2"><h2 className="font-semibold">{article.title}</h2><StatusBadge value={article.status} /></div><p className="mt-1 line-clamp-2 text-sm text-[#9e96ad]">{article.excerpt || "No excerpt set."}</p><p className="mt-2 text-xs text-[#81788f]">{article.category || "Uncategorized"} · Updated {formatDate(article.updatedAt)}</p></div><div className="flex shrink-0 gap-2"><button className="secondary-button !min-h-9 !px-3 text-xs" onClick={() => edit(article)}>Edit</button><button disabled={busy} className="icon-button danger-button" aria-label={`Delete ${article.title}`} onClick={async () => { if (await confirm({ title: "Delete article?", message: `Delete “${article.title}”? This cannot be undone.`, confirmLabel: "Delete", intent: "danger" })) await onMutate(`/api/admin/blog/${article.id}`, "DELETE"); }}><Trash2 size={16} /></button></div></article>)}
          {!filtered.length && <EmptyState title="No articles found" message={query ? "Try another search." : "No articles yet. Draft content here when you are ready."} />}
        </div>
      </div>
      {form && <EditorModal title={editingId ? "Edit article" : "Write an article"} onClose={() => { setForm(null); setEditingId(null); setSlugEdited(false); }}>
        <form onSubmit={save} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field required label="Title" hint="The article heading shown on its page and in the article list." value={form.title} onChange={changeTitle} />
            <Field required label="URL slug" hint="The article URL ending. It follows the title automatically until you edit this field." value={form.slug} onChange={(value) => { setSlugEdited(true); setField("slug", slugify(value)); }} />
            <Field label="Category" hint="A topic or grouping label for this article." value={form.category} onChange={(value) => setField("category", value)} />
            <label title="Drafts stay private. Published articles appear on your public blog." className="block space-y-2 text-sm text-[#c8c1d4]">
              <FieldLabel label="Status" hint="Drafts stay private. Published articles appear on your public blog." />
              <select className="admin-input" value={form.status} onChange={(event) => setField("status", event.target.value)} title="Drafts stay private. Published articles appear on your public blog." aria-describedby="article-status-hint"><StatusOptions /></select>
              <span id="article-status-hint" className="sr-only">Drafts stay private. Published articles appear on your public blog.</span>
            </label>
            <Field label="Cover image URL" hint="An image used at the top of the article and in previews." value={form.coverImage} onChange={(value) => setField("coverImage", value)} />
            <Field label="Tags (comma separated)" hint="Add topic labels, separated by commas." value={form.tags} onChange={(value) => setField("tags", value)} />
            <Field label="Reading time (minutes)" hint="The estimated number of minutes to read this article." type="number" value={form.readingTime} onChange={(value) => setField("readingTime", Number(value))} />
          </div>
          <TextArea label="Excerpt" hint="A brief summary shown in the article list and previews." rows={3} value={form.excerpt} onChange={(value) => setField("excerpt", value)} />
          <TextArea label="Article content (plain text / Markdown)" hint="Write the article body. Markdown formatting is supported." rows={12} value={form.content} onChange={(value) => setField("content", value)} />
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="SEO title" hint="The title search engines and link previews should use." value={form.seoTitle} onChange={(value) => setField("seoTitle", value)} />
            <Field label="SEO description" hint="A short search-result and sharing summary for this article." value={form.seoDescription} onChange={(value) => setField("seoDescription", value)} />
            <Field label="Canonical URL" hint="Use only if this content's preferred public URL differs from its normal article URL." type="url" value={form.canonicalUrl} onChange={(value) => setField("canonicalUrl", value)} />
            <Field label="Open Graph image URL" hint="The image shown when this article link is shared." type="url" value={form.openGraphImage} onChange={(value) => setField("openGraphImage", value)} />
          </div>
          <FormActions busy={busy} onCancel={() => { setForm(null); setEditingId(null); setSlugEdited(false); }} />
        </form>
      </EditorModal>}
    </>
  );
}

function MediaPanel({
  media,
  onRefresh,
  setError,
  setNotice,
}: {
  media?: DashboardData["media"];
  onRefresh: () => void;
  setError: (value: string) => void;
  setNotice: (value: string) => void;
}) {
  const { confirm, prompt } = useAdminDialog();
  const [folderId, setFolderId] = useState("");
  const [uploading, setUploading] = useState(false);
  const [creatingFolder, setCreatingFolder] = useState(false);
  const assets = (media?.assets ?? []).filter((asset) => !folderId || asset.folderId === folderId);

  async function upload(file?: File) {
    if (!file) return;
    setUploading(true);
    setError("");
    setNotice("");
    const formData = new FormData();
    formData.set("file", file);
    if (folderId) formData.set("folderId", folderId);
    try {
      await requestJson("/api/admin/media/upload", { method: "POST", body: formData });
      setNotice("Media uploaded.");
      onRefresh();
    } catch (uploadError) {
      setError(uploadError instanceof Error ? uploadError.message : "Upload failed.");
    } finally {
      setUploading(false);
    }
  }

  async function createFolder() {
    const name = await prompt({
      title: "Create a media folder",
      message: "Choose a name to organize your uploaded files.",
      fieldLabel: "Folder name",
      placeholder: "e.g. Portfolio images",
      submitLabel: "Create folder",
    });
    if (!name?.trim()) return;
    setCreatingFolder(true);
    try {
      await requestJson("/api/admin/media/folders", { method: "POST", body: JSON.stringify({ name: name.trim() }) });
      setNotice("Folder created.");
      onRefresh();
    } catch (folderError) {
      setError(folderError instanceof Error ? folderError.message : "Could not create folder.");
    } finally {
      setCreatingFolder(false);
    }
  }

  async function deleteAsset(asset: MediaAsset) {
    if (!await confirm({
      title: "Delete media file?",
      message: `Delete “${asset.name}” from the media library and storage? This cannot be undone.`,
      confirmLabel: "Delete",
      intent: "danger",
    })) return;
    try {
      await requestJson(`/api/admin/media/${asset.id}`, { method: "DELETE" });
      setNotice("Media deleted.");
      onRefresh();
    } catch (deleteError) {
      setError(deleteError instanceof Error ? deleteError.message : "Could not delete this file.");
    }
  }

  return (
    <>
      <SectionHeading eyebrow="Assets" title="Media library" description="Store portfolio images and files in Cloudinary, and organize them into folders." action={<div className="flex flex-wrap gap-2"><button className="secondary-button" disabled={creatingFolder} onClick={() => void createFolder()}><Plus size={16} /> New folder</button><label className={`primary-button cursor-pointer ${uploading ? "pointer-events-none opacity-60" : ""}`}><input className="sr-only" type="file" accept="image/*,video/mp4,video/webm,application/pdf" disabled={uploading} onChange={(event) => { void upload(event.target.files?.[0]); event.currentTarget.value = ""; }} />{uploading ? <LoaderCircle className="animate-spin" size={16} /> : <Upload size={16} />}{uploading ? "Uploading…" : "Upload file"}</label></div>} />
      {!media?.cloudinary.configured && <div className="mb-4 rounded-xl border border-amber-400/20 bg-amber-400/5 p-4 text-sm leading-6 text-amber-100"><strong>Cloudinary is not connected.</strong> Add <code>CLOUDINARY_CLOUD_NAME</code>, <code>CLOUDINARY_API_KEY</code>, and <code>CLOUDINARY_API_SECRET</code> to enable uploads. Existing library records remain available.</div>}
      <div className="mb-4 flex gap-2 overflow-x-auto pb-1"><button onClick={() => setFolderId("")} className={`secondary-button !min-h-9 shrink-0 !px-3 text-xs ${!folderId ? "!border-[#7045b5] !text-white" : ""}`}>All files ({media?.assets.length ?? 0})</button>{media?.folders.map((folder) => <span key={folder.id} className="group relative flex shrink-0"><button onClick={() => setFolderId(folder.id)} className={`secondary-button !min-h-9 !px-3 text-xs ${folderId === folder.id ? "!border-[#7045b5] !text-white" : ""}`}>{folder.name} ({folder._count.assets})</button><button aria-label={`Delete ${folder.name} folder`} onClick={async () => { if (!await confirm({ title: "Delete folder?", message: `Delete “${folder.name}”? Its files will be kept.`, confirmLabel: "Delete folder", intent: "danger" })) return; try { await requestJson(`/api/admin/media/folders/${folder.id}`, { method: "DELETE" }); onRefresh(); } catch (folderError) { setError(folderError instanceof Error ? folderError.message : "Could not delete folder."); } }} className="ml-1 rounded-lg px-2 text-[#aaa2b9] hover:bg-rose-500/10 hover:text-rose-200"><X size={14} /></button></span>)}</div>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {assets.map((asset) => <article key={asset.id} className="glass min-w-0 overflow-hidden rounded-2xl">
          {asset.mimeType.startsWith("image/") ? <a href={asset.url} target="_blank" rel="noreferrer" className="relative block aspect-[16/10] bg-black/30"><Image src={asset.url} alt={asset.alt ?? asset.name} fill unoptimized sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 33vw" className="object-cover" /></a> : <a href={asset.url} target="_blank" rel="noreferrer" className="grid aspect-[16/10] place-items-center bg-black/20 text-[#c5a8ff]"><FileImage size={34} /></a>}
          <div className="flex items-start justify-between gap-3 p-4"><div className="min-w-0"><p className="truncate text-sm font-semibold" title={asset.name}>{asset.name}</p><p className="mt-1 text-xs text-[#8f879f]">{asset.folder?.name ?? "Unsorted"} · {formatBytes(asset.size)}</p><a className="mt-2 inline-flex items-center gap-1 text-xs text-[#c5a8ff]" href={asset.url} target="_blank" rel="noreferrer">Open file <ArrowUpRight size={12} /></a></div><button className="icon-button danger-button" aria-label={`Delete ${asset.name}`} onClick={() => void deleteAsset(asset)}><Trash2 size={15} /></button></div>
        </article>)}
        {!assets.length && <div className="glass col-span-full rounded-2xl"><EmptyState title="Your media library is empty" message={media?.cloudinary.configured ? "Upload a file or create a folder to organize your assets." : "Connect Cloudinary to upload and store assets."} icon={<ImagePlus size={24} />} /></div>}
      </div>
    </>
  );
}

function CalendarPanel({ events }: { events: CalendarEvent[] }) {
  const sorted = [...events].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  return <><SectionHeading eyebrow="Publishing" title="Content calendar" description="A timeline of your article and social drafts, scheduled items, and confirmed publications." /><div className="glass rounded-2xl p-4 sm:p-6"><div className="divide-y divide-[#302843]">{sorted.map((event) => <article key={`${event.type}-${event.id}`} className="flex flex-col gap-2 py-4 sm:flex-row sm:items-center sm:justify-between"><div className="flex min-w-0 items-start gap-3"><span className="mt-1 rounded-lg bg-[#493871]/30 p-2 text-[#c5a8ff]">{event.type === "article" ? <Newspaper size={16} /> : <Send size={16} />}</span><div className="min-w-0"><p className="break-words text-sm font-semibold">{event.title}</p><p className="mt-1 text-xs capitalize text-[#8f879f]">{event.type}</p></div></div><div className="flex items-center gap-3 pl-11 sm:pl-0"><StatusBadge value={event.status} /><time className="text-xs text-[#aaa2b9]">{formatDate(event.date)}</time></div></article>)}{!sorted.length && <EmptyState title="Nothing on your calendar" message="Scheduled content and saved drafts will appear here." icon={<CalendarDays size={24} />} />}</div></div></>;
}

function SocialPanel({
  social,
  busy,
  onMutate,
}: {
  social?: DashboardData["social"];
  busy: boolean;
  onMutate: <T>(url: string, method: string, payload?: unknown) => Promise<T | null>;
}) {
  const { confirm } = useAdminDialog();
  const platforms = useMemo(() => social?.platforms ?? [], [social?.platforms]);
  const [platform, setPlatform] = useState("");
  const [caption, setCaption] = useState("");
  const [hashtags, setHashtags] = useState("");
  const [schedule, setSchedule] = useState("");

  async function createPost(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!caption.trim()) return;
    const scheduledAt = schedule ? new Date(schedule).toISOString() : "";
    const result = await onMutate("/api/admin/social-posts", "POST", {
      platform,
      caption,
      hashtags: splitList(hashtags),
      status: scheduledAt ? "SCHEDULED" : "DRAFT",
      scheduledAt,
    });
    if (result) { setCaption(""); setHashtags(""); setSchedule(""); }
  }

  return (
    <>
      <SectionHeading eyebrow="Publishing" title="Social studio" description="Prepare drafts and schedules. This workspace does not publish to social networks without their official API integration." />
      <div className="grid gap-4 xl:grid-cols-[minmax(0,.8fr)_minmax(0,1.2fr)]">
        <section className="glass rounded-2xl p-5 sm:p-6">
          <h2 className="font-bold">Create a post draft</h2><p className="mt-1 text-xs leading-5 text-[#9991a9]">Choose a platform, write a caption, and optionally set a reminder time.</p>
          <form onSubmit={createPost} className="mt-5 space-y-4">
            <label className="block space-y-2 text-sm text-[#c8c1d4]">Platform<select className="admin-input" required value={platform || platforms[0]?.slug || ""} onChange={(event) => setPlatform(event.target.value)}>{platforms.map((item) => <option key={item.id} value={item.slug}>{item.name}</option>)}</select></label>
            <TextArea label="Caption" value={caption} onChange={setCaption} rows={6} />
            <Field label="Hashtags (comma separated)" value={hashtags} onChange={setHashtags} />
            <Field label="Schedule reminder (optional)" type="datetime-local" value={schedule} onChange={setSchedule} />
            {!platforms.length && <p className="text-sm text-amber-100">No social platforms are set up yet. Seed the supported platforms or check the database migration.</p>}
            <button disabled={busy || !platforms.length} className="primary-button w-full"><Plus size={16} /> Save {schedule ? "scheduled draft" : "draft"}</button>
          </form>
          <div className="mt-5 border-t border-[#302843] pt-4"><p className="text-xs font-semibold uppercase tracking-wide text-[#9991a9]">Publishing connections</p><div className="mt-3 flex flex-wrap gap-2">{platforms.map((item) => <span key={item.id} className="inline-flex items-center gap-2 rounded-full border border-[#403552] px-3 py-1.5 text-xs"><span>{item.name}</span><StatusBadge value={item.status} /></span>)}</div></div>
        </section>
        <section className="glass min-w-0 rounded-2xl p-5 sm:p-6"><div className="flex items-center justify-between"><h2 className="font-bold">Drafts and schedule</h2><span className="text-xs text-[#9991a9]">{social?.posts.length ?? 0} posts</span></div>
          <div className="mt-4 space-y-3">{social?.posts.map((post) => <article key={post.id} className="rounded-xl border border-[#302843] bg-[#100c19]/50 p-4"><div className="flex flex-wrap items-center justify-between gap-2"><p className="text-sm font-semibold">{post.platform.name}</p><StatusBadge value={post.status} /></div><p className="mt-3 whitespace-pre-wrap break-words text-sm leading-6 text-[#c4bdcf]">{post.caption}</p>{post.hashtags.length > 0 && <p className="mt-2 break-words text-xs text-[#a477ff]">{post.hashtags.map((tag) => tag.startsWith("#") ? tag : `#${tag}`).join(" ")}</p>}<div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#302843] pt-3"><span className="text-xs text-[#8f879f]">{post.scheduledAt ? `Reminder: ${formatDate(post.scheduledAt)}` : post.publishedAt ? `Marked published: ${formatDate(post.publishedAt)}` : "Saved draft"}</span><div className="flex gap-2">{post.status !== "PUBLISHED" && <button className="secondary-button !min-h-8 !px-2.5 text-xs" disabled={busy} title="Use only after publishing manually on the platform" onClick={async () => { if (await confirm({ title: "Mark this post as published?", message: "Confirm that you have already published this post on the selected platform.", confirmLabel: "Mark published" })) await onMutate(`/api/admin/social-posts/${post.id}`, "PATCH", { status: "PUBLISHED", publishedAt: new Date().toISOString() }); }}>Mark manually published</button>}<button className="icon-button danger-button" aria-label="Delete social draft" onClick={async () => { if (await confirm({ title: "Delete social draft?", message: "This will permanently remove the saved draft.", confirmLabel: "Delete", intent: "danger" })) await onMutate(`/api/admin/social-posts/${post.id}`, "DELETE"); }}><Trash2 size={14} /></button></div></div></article>)}</div>
          {!social?.posts.length && <EmptyState title="No posts yet" message="Saved captions and scheduled reminders will appear here." icon={<Send size={24} />} />}
        </section>
      </div>
    </>
  );
}

function AnalyticsPanel({ analytics, error }: { analytics?: DashboardData["analytics"]; error: string }) {
  return <>
    <SectionHeading eyebrow="Insights" title="Analytics" description="Only provider-reported figures are displayed. No traffic numbers are estimated or fabricated." />
    <div className="glass rounded-2xl p-5 sm:p-7">
      {error ? (
        <div className="max-w-2xl">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-lg font-bold">Analytics report unavailable</h2>
            <StatusBadge value="ERROR" />
          </div>
          <p className="mt-4 text-sm leading-6 text-rose-100">{error}</p>
        </div>
      ) : analytics?.configured ? <><div className="flex flex-wrap items-center justify-between gap-3"><div><p className="text-lg font-bold">Google Analytics 4</p><p className="mt-1 text-sm text-[#aaa2b9]">Last 28 days · Google Analytics Data API</p></div><StatusBadge value="CONNECTED" /></div>
        {analytics.metrics ? <div className="mt-6 grid gap-3 sm:grid-cols-3">{Object.entries(analytics.metrics).map(([label, value]) => <div key={label} className="rounded-xl border border-[#302843] bg-[#100c19]/50 p-4"><p className="text-xs capitalize text-[#9991a9]">{label.replaceAll("_", " ")}</p><p className="mt-2 text-2xl font-bold">{Number(value).toLocaleString()}</p></div>)}</div> : <p className="mt-5 text-sm text-[#aaa2b9]">{analytics.message}</p>}
        {analytics.topPages?.length ? <div className="mt-6"><h2 className="font-semibold">Top pages</h2><div className="mt-3 divide-y divide-[#302843]">{analytics.topPages.map((page) => <div key={page.path} className="flex items-center justify-between gap-3 py-3 text-sm"><span className="break-all text-[#c8c1d4]">{page.path}</span><span className="shrink-0 tabular-nums text-[#aaa2b9]">{page.views.toLocaleString()} views</span></div>)}</div></div> : null}
      </> : <div className="max-w-2xl"><div className="flex items-center gap-3"><span className="rounded-xl bg-[#493871]/30 p-3 text-[#c5a8ff]"><BarChart3 size={22} /></span><div><h2 className="text-lg font-bold">Analytics not configured</h2><StatusBadge value="NOT_CONFIGURED" /></div></div><p className="mt-4 text-sm leading-6 text-[#aaa2b9]">{analytics?.message ?? "Add the GA4 property and service account credentials to enable real reports."} No sample values are shown.</p><div className="mt-4 rounded-xl border border-[#302843] bg-[#100c19] p-4 font-mono text-xs leading-6 text-[#c8c1d4]">GA4_PROPERTY_ID<br />GOOGLE_SERVICE_ACCOUNT_CLIENT_EMAIL<br />GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY</div></div>}
    </div>
  </>;
}

function InboxPanel({
  messages,
  busy,
  onMutate,
}: {
  messages: Message[];
  busy: boolean;
  onMutate: <T>(url: string, method: string, payload?: unknown) => Promise<T | null>;
}) {
  const { confirm } = useAdminDialog();
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<Message | null>(null);
  const [archived, setArchived] = useState(false);
  const filtered = messages.filter((message) => `${message.name} ${message.email} ${message.subject}`.toLowerCase().includes(query.toLowerCase()) && message.archived === archived);

  return <>
    <SectionHeading eyebrow="Messages" title="Inbox" description="Review contact form messages and keep the inbox organized." />
    <div className="glass overflow-hidden rounded-2xl">
      <div className="flex flex-col gap-3 border-b border-[#302843] p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex gap-2"><button onClick={() => setArchived(false)} className={`secondary-button !min-h-9 !px-3 text-xs ${!archived ? "!border-[#7045b5]" : ""}`}>Inbox</button><button onClick={() => setArchived(true)} className={`secondary-button !min-h-9 !px-3 text-xs ${archived ? "!border-[#7045b5]" : ""}`}>Archived</button></div>
        <label className="relative block w-full sm:max-w-xs"><Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#8f879f]" /><input className="admin-input !min-h-10 !pl-9" placeholder="Search messages" value={query} onChange={(event) => setQuery(event.target.value)} /></label>
      </div>
      <div className="divide-y divide-[#302843]">
        {filtered.map((message) => (
          <article key={message.id} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
            <button
              className="min-w-0 text-left"
              onClick={() => {
                setSelected(message);
                if (!message.read) void onMutate(`/api/admin/messages/${message.id}`, "PATCH", { read: true });
              }}
            >
              <div className="flex flex-wrap items-center gap-2">
                <span className={`h-2 w-2 rounded-full ${message.read ? "bg-[#554a68]" : "bg-[#a477ff]"}`} />
                <span className="font-semibold">{message.name}</span>
                <span className="text-xs text-[#8f879f]">{message.email}</span>
              </div>
              <p className="mt-1 truncate text-sm text-[#c8c1d4]">{message.subject}</p>
              <p className="mt-1 line-clamp-1 text-xs text-[#8f879f]">{message.message}</p>
            </button>
            <div className="flex items-center justify-between gap-3 sm:justify-end">
              <time className="shrink-0 text-xs text-[#8f879f]">{formatDate(message.createdAt)}</time>
              <button
                className="secondary-button !min-h-8 !px-2.5 text-xs"
                disabled={busy}
                onClick={() => void onMutate(`/api/admin/messages/${message.id}`, "PATCH", { archived: !archived })}
              >
                {archived ? <Inbox size={13} /> : <Archive size={13} />}
                {archived ? "Restore" : "Archive"}
              </button>
              <button
                className="secondary-button !min-h-8 !border-rose-500/40 !bg-rose-500/10 !px-2.5 text-xs !text-rose-100 hover:!bg-rose-500/20"
                aria-label={`Delete message from ${message.name}`}
                title="Delete message"
                disabled={busy}
                onClick={async () => {
                  if (await confirm({
                    title: "Delete message?",
                    message: "Permanently delete this message? This cannot be undone.",
                    confirmLabel: "Delete",
                    intent: "danger",
                  })) {
                    await onMutate(`/api/admin/messages/${message.id}`, "DELETE");
                  }
                }}
              >
                <Trash2 size={14} />
                Delete
              </button>
            </div>
          </article>
        ))}
        {!filtered.length && (
          <EmptyState
            title={archived ? "No archived messages" : "Your inbox is clear"}
            message={query ? "Try another search." : "Contact form submissions will appear here."}
            icon={<Inbox size={24} />}
          />
        )}
      </div>
    </div>
    {selected && (
      <EditorModal title={selected.subject} onClose={() => setSelected(null)}>
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
            <div>
              <p className="font-semibold">{selected.name}</p>
              <a className="text-[#c5a8ff]" href={`mailto:${selected.email}`}>{selected.email}</a>
            </div>
            <time className="text-xs text-[#8f879f]">{formatDate(selected.createdAt)}</time>
          </div>
          <p className="whitespace-pre-wrap break-words rounded-xl border border-[#302843] bg-[#100c19] p-4 text-sm leading-6 text-[#d3cddd]">{selected.message}</p>
          <div className="grid gap-2 sm:grid-cols-2">
            <a
              className="primary-button w-full"
              href={`https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(selected.email)}&su=${encodeURIComponent(`Re: ${selected.subject}`)}`}
              target="_blank"
              rel="noreferrer"
            >
              <Mail size={16} /> Reply in Gmail
            </a>
            <a
              className="secondary-button w-full"
              href={`mailto:${selected.email}?subject=${encodeURIComponent(`Re: ${selected.subject}`)}`}
            >
              <Mail size={16} /> Use default email app
            </a>
          </div>
        </div>
      </EditorModal>
    )}
  </>;
}

function SeoPanel({
  settings,
  busy,
  onMutate,
}: {
  settings?: DashboardData["settings"];
  busy: boolean;
  onMutate: <T>(url: string, method: string, payload?: unknown) => Promise<T | null>;
}) {
  const configured = settings?.settings;
  const [siteTitle, setSiteTitle] = useState(configured?.siteTitle ?? "Keith Mutethia Ndege | Software Engineer");
  const [description, setDescription] = useState(configured?.description ?? "");
  const [keywords, setKeywords] = useState(configured?.keywords ?? "");
  const [siteUrl, setSiteUrl] = useState(configured?.siteUrl ?? "");
  const [ogImage, setOgImage] = useState(configured?.ogImage ?? "");
  const [verification, setVerification] = useState(configured?.verification ?? "");
  const [noIndex, setNoIndex] = useState(configured?.noIndex ?? false);

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    await onMutate("/api/admin/settings", "PATCH", { siteTitle, description, keywords, siteUrl, ogImage, verification, noIndex });
  }

  const baseUrl = siteUrl || process.env.NEXT_PUBLIC_SITE_URL || "https://your-domain.example";
  return <>
    <SectionHeading eyebrow="Discoverability" title="SEO & indexing" description="Edit the global metadata used by search engines and social link previews." />
    <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_320px]">
      <form onSubmit={save} className="glass space-y-4 rounded-2xl p-5 sm:p-6">
        <Field label="Site title" value={siteTitle} onChange={setSiteTitle} />
        <TextArea label="Meta description" rows={3} value={description} onChange={setDescription} />
        <Field label="Keywords (comma separated)" value={keywords} onChange={setKeywords} />
        <Field label="Canonical site URL" type="url" value={siteUrl} onChange={setSiteUrl} />
        <Field label="Open Graph image URL" type="url" value={ogImage} onChange={setOgImage} />
        <Field label="Search verification token" value={verification} onChange={setVerification} />
        <label className="flex items-center gap-3 rounded-xl border border-[#302843] p-4 text-sm"><input type="checkbox" checked={noIndex} onChange={(event) => setNoIndex(event.target.checked)} /><span><strong>Discourage search indexing</strong><span className="mt-1 block text-xs text-[#9991a9]">Use for private previews only. This setting adds a no-index signal.</span></span></label>
        <button disabled={busy} className="primary-button"><Check size={16} /> Save SEO settings</button>
      </form>
      <aside className="glass h-fit rounded-2xl p-5"><h2 className="font-bold">Search preview</h2><div className="mt-4 rounded-xl border border-[#302843] bg-[#100c19] p-4"><p className="truncate text-sm text-[#b8a0f5]">{siteTitle || "Your portfolio title"}</p><p className="mt-1 break-all text-xs text-emerald-200">{baseUrl}</p><p className="mt-2 line-clamp-3 text-xs leading-5 text-[#aaa2b9]">{description || "Add a clear summary of your portfolio for search results."}</p></div><div className="mt-4 space-y-2 text-xs text-[#9991a9]"><a className="flex items-center justify-between rounded-lg border border-[#302843] p-3 hover:text-white" href={`${baseUrl}/sitemap.xml`} target="_blank" rel="noreferrer">XML sitemap <ArrowUpRight size={14} /></a><a className="flex items-center justify-between rounded-lg border border-[#302843] p-3 hover:text-white" href={`${baseUrl}/robots.txt`} target="_blank" rel="noreferrer">Robots.txt <ArrowUpRight size={14} /></a></div></aside>
    </div>
  </>;
}

function SettingsPanel({
  settings,
  busy,
  onMutate,
}: {
  settings?: DashboardData["settings"];
  busy: boolean;
  onMutate: <T>(url: string, method: string, payload?: unknown) => Promise<T | null>;
}) {
  const saved = settings?.settings;
  const [form, setForm] = useState({
    headline: saved?.headline ?? "",
    heroDescription: saved?.heroDescription ?? "",
    profileIntroduction: saved?.profileIntroduction ?? "",
    profileImage: saved?.profileImage ?? "",
    about: saved?.about ?? "",
    cvUrl: saved?.cvUrl ?? "",
    contactEmail: saved?.contactEmail ?? "",
    footerText: saved?.footerText ?? "",
    available: saved?.available ?? true,
  });
  const [socialLinksText, setSocialLinksText] = useState(
    (settings?.socialLinks ?? []).map((link) => `${link.label} | ${link.url}`).join("\n"),
  );

  const change = (key: keyof typeof form, value: string | boolean) => setForm((current) => ({ ...current, [key]: value }));
  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const socialLinks = socialLinksText
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean)
      .map((line) => {
        const [label = "", ...urlParts] = line.split("|");
        return { label: label.trim(), url: urlParts.join("|").trim() };
      });
    await onMutate("/api/admin/settings", "PATCH", { ...form, socialLinks });
  }

  return <>
    <SectionHeading eyebrow="Portfolio content" title="Site settings" description="Update the site’s public profile, availability, and contact details." />
    <form onSubmit={save} className="glass space-y-4 rounded-2xl p-5 sm:p-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Hero headline" value={form.headline} onChange={(value) => change("headline", value)} />
        <Field label="Profile image URL" type="url" value={form.profileImage} onChange={(value) => change("profileImage", value)} />
        <Field label="Contact email" type="email" value={form.contactEmail} onChange={(value) => change("contactEmail", value)} />
        <Field label="CV / résumé URL" type="url" value={form.cvUrl} onChange={(value) => change("cvUrl", value)} />
      </div>
      <TextArea label="Hero description" value={form.heroDescription} onChange={(value) => change("heroDescription", value)} rows={3} />
      <TextArea label="Profile introduction" value={form.profileIntroduction} onChange={(value) => change("profileIntroduction", value)} rows={4} />
      <TextArea label="About section" value={form.about} onChange={(value) => change("about", value)} rows={6} />
      <Field label="Footer text" value={form.footerText} onChange={(value) => change("footerText", value)} />
      <TextArea label="Social links (one per line: label | URL)" value={socialLinksText} onChange={setSocialLinksText} rows={4} placeholder={"GitHub | https://github.com/KeithTesh"} />
      <label className="flex items-center gap-3 rounded-xl border border-[#302843] p-4 text-sm"><input type="checkbox" checked={form.available} onChange={(event) => change("available", event.target.checked)} /><span><strong>Available for work</strong><span className="mt-1 block text-xs text-[#9991a9]">Show current availability in the portfolio.</span></span></label>
      <button disabled={busy} className="primary-button"><Check size={16} /> Save site settings</button>
    </form>
  </>;
}

function ProfilePanel({
  profile,
  busy,
  onMutate,
}: {
  profile?: AdminProfile;
  busy: boolean;
  onMutate: <T>(url: string, method: string, payload?: unknown) => Promise<T | null>;
}) {
  const [name, setName] = useState(profile?.name ?? "");
  const [email, setEmail] = useState(profile?.email ?? "");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (newPassword && newPassword !== confirmPassword) return;
    const result = await onMutate<{ profile: AdminProfile }>("/api/admin/profile", "PATCH", {
      name,
      email,
      currentPassword,
      ...(newPassword ? { newPassword } : {}),
    });
    if (result) {
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setName(result.profile.name);
      setEmail(result.profile.email);
    }
  }

  return <>
    <SectionHeading eyebrow="Administrator" title="Profile & security" description="Manage the single administrator account. Password changes require your current password." />
    <form onSubmit={save} className="glass max-w-3xl space-y-4 rounded-2xl p-5 sm:p-6">
      <div className="grid gap-4 sm:grid-cols-2"><Field required label="Display name" value={name} onChange={setName} /><Field required label="Login email" type="email" value={email} onChange={setEmail} /></div>
      <div className="border-t border-[#302843] pt-4"><p className="mb-4 text-sm font-semibold">Verify this change</p><Field required label="Current password" type="password" value={currentPassword} onChange={setCurrentPassword} /></div>
      <div className="grid gap-4 sm:grid-cols-2"><Field label="New password (optional)" type="password" value={newPassword} onChange={setNewPassword} /><Field label="Confirm new password" type="password" value={confirmPassword} onChange={setConfirmPassword} /></div>
      <p className="text-xs leading-5 text-[#9991a9]">Use at least 12 characters. Passwords are securely hashed and never returned to the browser. Changing your password invalidates unused reset links.</p>
      {newPassword && newPassword !== confirmPassword && <p className="text-sm text-rose-200" role="alert">The new passwords do not match.</p>}
      <button disabled={busy || (Boolean(newPassword) && newPassword !== confirmPassword)} className="primary-button"><ShieldCheck size={16} /> Save profile</button>
    </form>
  </>;
}

function StatusOptions() {
  return <><option value="DRAFT">Draft</option><option value="PUBLISHED">Published</option><option value="SCHEDULED">Scheduled</option><option value="ARCHIVED">Archived</option></>;
}

function EditorModal({ title, children, onClose }: { title: string; children: ReactNode; onClose: () => void }) {
  return <div className="fixed inset-0 z-[100] grid place-items-center overflow-y-auto bg-black/75 p-3 backdrop-blur-sm sm:p-6" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
    <section role="dialog" aria-modal="true" aria-label={title} className="my-auto max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-[#403552] bg-[#151020] p-5 shadow-2xl sm:p-7">
      <div className="mb-5 flex items-start justify-between gap-3"><div><p className="eyebrow">Control center</p><h2 className="mt-1 text-xl font-bold">{title}</h2></div><button className="icon-button" onClick={onClose} aria-label="Close editor"><X size={18} /></button></div>{children}
    </section>
  </div>;
}

function FormActions({ busy, onCancel }: { busy: boolean; onCancel: () => void }) {
  return <div className="flex flex-col-reverse gap-2 border-t border-[#302843] pt-4 sm:flex-row sm:justify-end"><button type="button" className="secondary-button" onClick={onCancel}>Cancel</button><button disabled={busy} className="primary-button">{busy ? <LoaderCircle className="animate-spin" size={16} /> : <Check size={16} />} Save changes</button></div>;
}

function EmptyState({ title, message, icon }: { title: string; message: string; icon?: ReactNode }) {
  return <div className="grid min-h-48 place-items-center px-5 py-10 text-center"><div>{icon && <div className="mb-3 flex justify-center text-[#8b6ac8]">{icon}</div>}<h3 className="font-semibold">{title}</h3><p className="mt-2 text-sm text-[#9991a9]">{message}</p></div></div>;
}

function formatBytes(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
