import { NextRequest, NextResponse } from "next/server";
import { getPrismaClient } from "@/lib/prisma";
import {
  invalidRequestResponse,
  recordAdminActivity,
  requireAdmin,
  serverErrorResponse,
  unauthorizedResponse,
} from "@/lib/admin-api";
import { updateProjectSchema } from "../schemas";

type RouteContext = { params: Promise<{ id: string }> };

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

export async function PATCH(request: NextRequest, context: RouteContext) {
  const admin = await requireAdmin();
  if (!admin) return unauthorizedResponse();

  const { id } = await context.params;
  const body: unknown = await request.json().catch(() => null);
  const parsed = updateProjectSchema.safeParse(body);
  if (!parsed.success || Object.keys(parsed.data).length === 0) return invalidRequestResponse();

  const existing = await getPrismaClient().project.findUnique({ where: { id }, select: { title: true } });
  if (!existing) return NextResponse.json({ error: "Project not found." }, { status: 404 });

  const { technologies, publicationDate, ...fields } = parsed.data;
  try {
    const project = await getPrismaClient().project.update({
      where: { id },
      data: {
        ...fields,
        ...(fields.coverImage !== undefined ? { coverImage: nullableUrl(fields.coverImage) } : {}),
        ...(fields.demoUrl !== undefined ? { demoUrl: nullableUrl(fields.demoUrl) } : {}),
        ...(fields.githubUrl !== undefined ? { githubUrl: nullableUrl(fields.githubUrl) } : {}),
        ...(fields.canonicalUrl !== undefined ? { canonicalUrl: nullableUrl(fields.canonicalUrl) } : {}),
        ...(fields.openGraphImage !== undefined ? { openGraphImage: nullableUrl(fields.openGraphImage) } : {}),
        ...(publicationDate !== undefined
          ? { publicationDate: publicationDate ? new Date(publicationDate) : null }
          : {}),
        ...(technologies !== undefined
          ? { technologies: { deleteMany: {}, create: technologyWrites(technologies) } }
          : {}),
      },
      include: { technologies: { include: { technology: { select: { name: true } } } } },
    });
    await recordAdminActivity(admin.id, "update", "project", project.id, `Updated project ${project.title}`);
    return NextResponse.json({ project: normalizeProject(project) });
  } catch (error) {
    return serverErrorResponse("Could not update project.", error);
  }
}

export async function DELETE(_request: NextRequest, context: RouteContext) {
  const admin = await requireAdmin();
  if (!admin) return unauthorizedResponse();

  const { id } = await context.params;
  try {
    const existing = await getPrismaClient().project.findUnique({ where: { id }, select: { title: true } });
    if (!existing) return NextResponse.json({ error: "Project not found." }, { status: 404 });

    await getPrismaClient().project.delete({ where: { id } });
    await recordAdminActivity(admin.id, "delete", "project", id, `Deleted project ${existing.title}`);
    return NextResponse.json({ ok: true });
  } catch (error) {
    return serverErrorResponse("Could not delete project.", error);
  }
}
