import { connection } from "next/server";
import { getPrismaClient } from "@/lib/prisma";

export async function getSiteSettings() {
  await connection();
  return getPrismaClient().siteSettings.findUnique({ where: { id: "main" } });
}

export async function getPublishedProjects(featuredOnly = false) {
  await connection();
  return getPrismaClient().project.findMany({
    where: {
      status: "PUBLISHED",
      ...(featuredOnly ? { featured: true } : {}),
    },
    include: {
      technologies: { include: { technology: { select: { name: true } } } },
      images: true,
    },
    orderBy: [{ publicationDate: "desc" }, { updatedAt: "desc" }],
  });
}

export async function getPublishedProject(slug: string) {
  await connection();
  return getPrismaClient().project.findFirst({
    where: { slug, status: "PUBLISHED" },
    include: {
      technologies: { include: { technology: { select: { name: true } } } },
      images: true,
    },
  });
}

export async function getPublishedArticles() {
  await connection();
  return getPrismaClient().blogPost.findMany({
    where: { status: "PUBLISHED" },
    include: { category: { select: { name: true } }, tags: { include: { tag: { select: { name: true } } } } },
    orderBy: [{ publishedAt: "desc" }, { updatedAt: "desc" }],
  });
}

export async function getPublishedArticle(slug: string) {
  await connection();
  return getPrismaClient().blogPost.findFirst({
    where: { slug, status: "PUBLISHED" },
    include: { category: { select: { name: true } }, tags: { include: { tag: { select: { name: true } } } } },
  });
}
