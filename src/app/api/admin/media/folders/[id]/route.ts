import { NextRequest, NextResponse } from "next/server";
import { getPrismaClient } from "@/lib/prisma";
import { recordAdminActivity, requireAdmin, serverErrorResponse, unauthorizedResponse } from "@/lib/admin-api";

type RouteContext = { params: Promise<{ id: string }> };

export async function DELETE(_request: NextRequest, context: RouteContext) {
  const admin = await requireAdmin();
  if (!admin) return unauthorizedResponse();

  const { id } = await context.params;
  try {
    const folder = await getPrismaClient().mediaFolder.findUnique({ where: { id }, select: { name: true } });
    if (!folder) return NextResponse.json({ error: "Media folder not found." }, { status: 404 });

    await getPrismaClient().mediaFolder.delete({ where: { id } });
    await recordAdminActivity(admin.id, "delete", "media folder", id, `Deleted folder ${folder.name}`);
    return NextResponse.json({ ok: true });
  } catch (error) {
    return serverErrorResponse("Could not delete media folder.", error);
  }
}
