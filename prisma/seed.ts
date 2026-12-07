import { config } from "dotenv";
import { hash } from "bcryptjs";
import { PrismaNeon } from "@prisma/adapter-neon";
import { PrismaClient } from "../src/generated/prisma/client";
import { profile, projects } from "../src/data/portfolio";

config({ path: [".env.local", ".env"] });

async function seedAdmin() {
  const connectionString = process.env.DATABASE_URL;
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;

  if (!connectionString || !email || !password) {
    throw new Error("Set DATABASE_URL, ADMIN_EMAIL, and ADMIN_PASSWORD before seeding the administrator.");
  }
  if (password.length < 12) {
    throw new Error("ADMIN_PASSWORD must be at least 12 characters. Choose a new password if needed.");
  }

  const prisma = new PrismaClient({ adapter: new PrismaNeon({ connectionString }) });
  try {
    const passwordHash = await hash(password, 12);
    await prisma.adminUser.upsert({
      where: { email },
      create: {
        name: process.env.ADMIN_NAME?.trim() || "Portfolio Administrator",
        email,
        passwordHash,
        role: "ADMIN",
      },
      update: {},
    });
    await prisma.siteSettings.upsert({
      where: { id: "main" },
      create: {
        siteTitle: `${profile.name} | Software Engineer`,
        description: profile.summary,
        siteUrl: process.env.NEXT_PUBLIC_SITE_URL || null,
        headline: "Building digital experiences beyond limits.",
        heroDescription: profile.summary,
        profileIntroduction:
          "I design and ship full-stack products across React, Next.js, Node.js, and PostgreSQL. My approach combines fast execution with careful API design, clear interfaces, and production-ready integrations.",
        contactEmail: profile.email,
      },
      update: {},
    });

    for (const project of projects) {
      await prisma.project.upsert({
        where: { slug: project.slug },
        create: {
          title: project.title,
          slug: project.slug,
          shortDesc: project.description,
          fullDesc: project.description,
          category: project.category,
          status: "PUBLISHED",
          featured: true,
          technologies: {
            create: project.stack.map((name) => ({
              technology: {
                connectOrCreate: {
                  where: { name },
                  create: { name, category: "General" },
                },
              },
            })),
          },
        },
        update: {},
      });
    }

    const platforms = [
      { slug: "instagram", name: "Instagram" },
      { slug: "linkedin", name: "LinkedIn" },
      { slug: "x", name: "X" },
      { slug: "facebook", name: "Facebook" },
      { slug: "tiktok", name: "TikTok" },
      { slug: "threads", name: "Threads" },
      { slug: "youtube", name: "YouTube" },
    ];
    for (const platform of platforms) {
      await prisma.socialPlatform.upsert({
        where: { slug: platform.slug },
        create: platform,
        update: {},
      });
    }

    console.log("CMS administrator and factual portfolio content are ready.");
  } finally {
    await prisma.$disconnect();
  }
}

seedAdmin().catch((error: unknown) => {
  console.error("Administrator seed failed:", error instanceof Error ? error.message : "Unknown error");
  process.exitCode = 1;
});
