import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getPrismaClient } from "@/lib/prisma";
import { invalidRequestResponse, recordAdminActivity, requireAdmin, serverErrorResponse, unauthorizedResponse } from "@/lib/admin-api";

const folderSchema = z.object({ name: z.string().trim().min(1).max(80) });

export async function POST(request: NextRequest) {
  const admin = await requireAdmin();
  if (!admin) return unauthorizedResponse();

  const body: unknown = await request.json().catch(() => null);
  const parsed = folderSchema.safeParse(body);
  if (!parsed.success) return invalidRequestResponse();

  try {
    const folder = await getPrismaClient().mediaFolder.create({ data: parsed.data });
    await recordAdminActivity(admin.id, "create", "media folder", folder.id, `Created folder ${folder.name}`);
    return NextResponse.json({ folder }, { status: 201 });
  } catch (error) {
    return serverErrorResponse("Could not create media folder. Folder names must be unique.", error);
  }
}
