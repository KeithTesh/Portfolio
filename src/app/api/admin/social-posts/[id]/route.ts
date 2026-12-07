import { NextRequest, NextResponse } from "next/server";
import { getPrismaClient } from "@/lib/prisma";
import { invalidRequestResponse, recordAdminActivity, requireAdmin, serverErrorResponse, unauthorizedResponse } from "@/lib/admin-api";
import { updateSocialPostSchema } from "../schemas";

type RouteContext = { params: Promise<{ id: string }> };

export async function PATCH(request: NextRequest, context: RouteContext) {
  const admin = await requireAdmin();
  if (!admin) return unauthorizedResponse();

  const { id } = await context.params;
  const body: unknown = await request.json().catch(() => null);
  const parsed = updateSocialPostSchema.safeParse(body);
  if (!parsed.success || Object.keys(parsed.data).length === 0) return invalidRequestResponse();

  const existing = await getPrismaClient().socialPost.findUnique({
    where: { id },
    include: { platform: { select: { name: true } } },
  });
  if (!existing) return NextResponse.json({ error: "Social post not found." }, { status: 404 });

  const { platform, scheduledAt, publishedAt, publishedUrl, status, ...fields } = parsed.data;
  const scheduledDate = scheduledAt ? new Date(scheduledAt) : scheduledAt === "" ? null : undefined;
  const publishedDate = publishedAt ? new Date(publishedAt) : publishedAt === "" ? null : undefined;
  const finalStatus = status ?? existing.status;
  if (finalStatus === "SCHEDULED" && (!scheduledDate || scheduledDate <= new Date())) {
    return invalidRequestResponse("Choose a future date for a scheduled post.");
  }

  try {
    const platformRecord = platform
      ? await getPrismaClient().socialPlatform.findUnique({ where: { slug: platform.toLowerCase() }, select: { id: true, name: true } })
      : null;
    if (platform && !platformRecord) return invalidRequestResponse("Choose a supported social platform.");
    if (finalStatus === "PUBLISHED" && !publishedDate && !existing.publishedAt) {
      return invalidRequestResponse("Confirm the post was published manually and provide its publication time.");
    }

    const post = await getPrismaClient().socialPost.update({
      where: { id },
      data: {
        ...fields,
        ...(platformRecord ? { platformId: platformRecord.id } : {}),
        ...(scheduledDate !== undefined ? { scheduledAt: scheduledDate } : {}),
        ...(status !== undefined ? { status } : {}),
        ...(publishedDate !== undefined ? { publishedAt: publishedDate } : {}),
        ...(publishedUrl !== undefined ? { publishedUrl: publishedUrl || null } : {}),
        ...(status === "PUBLISHED" && publishedDate === undefined ? { publishedAt: new Date() } : {}),
      },
      include: { platform: { select: { name: true, slug: true } } },
    });
    await recordAdminActivity(admin.id, "update", "social post", post.id, `Updated ${post.platform.name} post`);
    return NextResponse.json({ post });
  } catch (error) {
    return serverErrorResponse("Could not update social post.", error);
  }
}

export async function DELETE(_request: NextRequest, context: RouteContext) {
  const admin = await requireAdmin();
  if (!admin) return unauthorizedResponse();

  const { id } = await context.params;
  try {
    const existing = await getPrismaClient().socialPost.findUnique({
      where: { id },
      include: { platform: { select: { name: true } } },
    });
    if (!existing) return NextResponse.json({ error: "Social post not found." }, { status: 404 });

    await getPrismaClient().socialPost.delete({ where: { id } });
    await recordAdminActivity(admin.id, "delete", "social post", id, `Deleted ${existing.platform.name} post`);
    return NextResponse.json({ ok: true });
  } catch (error) {
    return serverErrorResponse("Could not delete social post.", error);
  }
}
