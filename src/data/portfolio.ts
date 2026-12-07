export const profile = {
  name: "Keith Mutethia Ndege",
  shortName: "Keith Ndege",
  role: "Software Developer",
  location: "Nairobi, Kenya",
  email: "keithtesh@gmail.com",
  phone: "+254 759 604 215",
  github: "https://github.com/KeithTesh",
  summary:
    "Entry-level software developer with a front-end specialism and strong API-integration skills, backed by hands-on experience shipping production web applications for real clients since 2024.",
};

export const skills = [
  { name: "Frontend Development", items: ["React", "Next.js", "Vite", "Tailwind CSS", "TypeScript"], icon: "01" },
  { name: "Backend Development", items: ["Node.js", "Express", "REST APIs", "Resend"], icon: "02" },
  { name: "Database Engineering", items: ["PostgreSQL", "Prisma", "Neon", "Supabase"], icon: "03" },
  { name: "Cloud & DevOps", items: ["Vercel", "Cloudflare DNS", "Upstash Redis", "Turborepo"], icon: "04" },
  { name: "Integrations", items: ["IntaSend", "M-Pesa", "Africa's Talking", "Sanity CMS"], icon: "05" },
  { name: "Tools & Practices", items: ["Git", "GitHub", "i18n", "Structured delivery"], icon: "06" },
];

export const projects = [
  {
    slug: "vroom",
    title: "Vroom",
    category: "Marketplace",
    description: "A unified car marketplace for vendors across Mombasa, with an integrated lead system and admin CRM.",
    stack: ["Next.js", "Supabase", "Prisma", "ImageKit"],
  },
  {
    slug: "propmanager",
    title: "PropManager",
    category: "SaaS",
    description: "A multi-tenant property management platform for owners, agencies, agents, and landlords.",
    stack: ["React", "Express", "PostgreSQL", "IntaSend"],
  },
  {
    slug: "beyond-abroad",
    title: "Beyond Abroad",
    category: "Business Website",
    description: "A fully bilingual English and Kiswahili marketing platform for an international student counseling business.",
    stack: ["Next.js", "Sanity", "next-intl", "Resend"],
  },
  {
    slug: "hope-mutiso",
    title: "Hope Mutiso",
    category: "Research Platform",
    description: "A political-economy analysis and research publication platform with realtime updates.",
    stack: ["Next.js", "Sanity", "Resend"],
  },
];

export const experience = [
  { period: "2025 - Present", role: "Software Developer", company: "SoftVortex Technologies Ltd", detail: "Registered software company delivering SaaS and marketplace products across the full development stack." },
  { period: "2024 - 2025", role: "Software Developer", company: "Terris Technologies", detail: "Contributed to client-facing applications, feature builds, integrations, and day-to-day development." },
  { period: "2024 - Present", role: "Freelance Software Developer", company: "Self-employed", detail: "Build bilingual, CMS-driven websites and end-to-end digital products for independent clients." },
];
