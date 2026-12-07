import { Code2, Mail } from "lucide-react";
import { profile } from "@/data/portfolio";

export function Footer({
  settings,
}: {
  settings: {
    contactEmail: string | null;
    footerText: string | null;
    socialLinks: { label: string; url: string }[];
  };
}) {
  const links = settings.socialLinks.length
    ? settings.socialLinks
    : [{ label: "GitHub", url: profile.github }];

  return (
    <footer className="border-t border-[#302843]/70">
      <div className="mx-auto flex max-w-[1180px] flex-col gap-6 px-6 py-10 md:flex-row md:items-center md:justify-between">
        <div><p className="font-bold">Keith Mutethia Ndege</p><p className="mt-1 text-sm text-[#a8a1b8]">{settings.footerText || "Software Engineer · Nairobi, Kenya"}</p></div>
        <div className="flex items-center gap-3">
          {links.map((link) => <a key={`${link.label}-${link.url}`} className="grid h-10 min-w-10 place-items-center rounded-lg border border-[#302843] px-2 text-xs text-[#a8a1b8] hover:border-[#7045b5] hover:text-white" href={link.url} target="_blank" rel="noreferrer" aria-label={link.label}>{link.label === "GitHub" ? <Code2 size={17} /> : link.label}</a>)}
          <a className="grid h-10 w-10 place-items-center rounded-lg border border-[#302843] text-[#a8a1b8] hover:border-[#7045b5] hover:text-white" href={`mailto:${settings.contactEmail || profile.email}`} aria-label="Email"><Mail size={17}/></a>
        </div>
        <p className="text-sm text-[#a8a1b8]">© 2026 Keith Ndege</p>
      </div>
    </footer>
  );
}
