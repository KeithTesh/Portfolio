import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getPrismaClient } from "@/lib/prisma";
import {
  invalidRequestResponse,
  recordAdminActivity,
  requireAdmin,
  serverErrorResponse,
  unauthorizedResponse,
} from "@/lib/admin-api";

type RouteContext = { params: Promise<{ id: string }> };
const updateSchema = z.object({
  read: z.boolean().optional(),
  archived: z.boolean().optional(),
});

export async function PATCH(request: NextRequest, context: RouteContext) {
  const admin = await requireAdmin();
  if (!admin) return unauthorizedResponse();

  const { id } = await context.params;
  const body: unknown = await request.json().catch(() => null);
  const parsed = updateSchema.safeParse(body);
  if (!parsed.success || Object.keys(parsed.data).length === 0) return invalidRequestResponse();

  try {
    const existing = await getPrismaClient().contactSubmission.findUnique({
      where: { id },
      select: { subject: true },
    });
    if (!existing) return NextResponse.json({ error: "Message not found." }, { status: 404 });

    const message = await getPrismaClient().contactSubmission.update({
      where: { id },
      data: parsed.data,
    });
    await recordAdminActivity(admin.id, "update", "contact message", id, `Updated message ${existing.subject}`);
    return NextResponse.json({ message });
  } catch (error) {
    return serverErrorResponse("Could not update contact message.", error);
  }
}

export async function DELETE(_request: NextRequest, context: RouteContext) {
  const admin = await requireAdmin();
  if (!admin) return unauthorizedResponse();

  const { id } = await context.params;
  try {
    const existing = await getPrismaClient().contactSubmission.findUnique({
      where: { id },
      select: { subject: true },
    });
    if (!existing) return NextResponse.json({ error: "Message not found." }, { status: 404 });

    await getPrismaClient().contactSubmission.delete({ where: { id } });
    await recordAdminActivity(admin.id, "delete", "contact message", id, `Deleted message ${existing.subject}`);
    return NextResponse.json({ ok: true });
  } catch (error) {
    return serverErrorResponse("Could not delete contact message.", error);
  }
}
