import { NextRequest, NextResponse } from "next/server";
import { getPrismaClient } from "@/lib/prisma";
import { createProjectSchema } from "./schemas";
import {
  invalidRequestResponse,
  recordAdminActivity,
  requireAdmin,
  serverErrorResponse,
  unauthorizedResponse,
} from "@/lib/admin-api";

function nullableUrl(value: string | undefined) {
  return value ? value : null;
}

function technologyWrites(names: string[]) {
  return names.map((name) => ({
    technology: {
      connectOrCreate: {
        where: { name },
        create: { name, category: "General" },
      },
    },
  }));
}

function normalizeProject<T extends { technologies: { technology: { name: string } }[] }>(project: T) {
  return {
    ...project,
    technologies: project.technologies.map(({ technology }) => technology.name),
  };
}

export async function GET(request: NextRequest) {
  const admin = await requireAdmin();
  if (!admin) return unauthorizedResponse();

  const query = request.nextUrl.searchParams.get("q")?.trim();
  const status = request.nextUrl.searchParams.get("status");
  const allowedStatuses = ["DRAFT", "PUBLISHED", "SCHEDULED", "ARCHIVED"] as const;
  const statusFilter = allowedStatuses.find((value) => value === status);

  try {
    const projects = await getPrismaClient().project.findMany({
      where: {
        ...(statusFilter ? { status: statusFilter } : {}),
        ...(query
          ? {
              OR: [
                { title: { contains: query, mode: "insensitive" } },
                { slug: { contains: query, mode: "insensitive" } },
              ],
            }
          : {}),
      },
      include: {
        technologies: { include: { technology: { select: { name: true } } } },
        images: true,
      },
      orderBy: { updatedAt: "desc" },
      take: 100,
    });

    return NextResponse.json({
      projects: projects.map((project) => ({
        ...project,
        technologies: project.technologies.map((item) => item.technology.name),
      })),
    });
  } catch (error) {
    return serverErrorResponse("Could not load projects.", error);
  }
}

export async function POST(request: NextRequest) {
  const admin = await requireAdmin();
  if (!admin) return unauthorizedResponse();

  const body: unknown = await request.json().catch(() => null);
  const parsed = createProjectSchema.safeParse(body);
  if (!parsed.success) return invalidRequestResponse();

  const { technologies = [], publicationDate, ...fields } = parsed.data;
  try {
    const project = await getPrismaClient().project.create({
      data: {
        ...fields,
        coverImage: nullableUrl(fields.coverImage),
        demoUrl: nullableUrl(fields.demoUrl),
        githubUrl: nullableUrl(fields.githubUrl),
        canonicalUrl: nullableUrl(fields.canonicalUrl),
        openGraphImage: nullableUrl(fields.openGraphImage),
        publicationDate: publicationDate ? new Date(publicationDate) : null,
        technologies: { create: technologyWrites(technologies) },
      },
      include: { technologies: { include: { technology: { select: { name: true } } } } },
    });
    await recordAdminActivity(admin.id, "create", "project", project.id, `Created project ${project.title}`);
    return NextResponse.json({ project: normalizeProject(project) }, { status: 201 });
  } catch (error) {
    return serverErrorResponse("Could not create project.", error);
  }
}
