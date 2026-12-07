import { compare, hash } from "bcryptjs";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getPrismaClient } from "@/lib/prisma";
import { invalidRequestResponse, requireAdmin, serverErrorResponse, unauthorizedResponse } from "@/lib/admin-api";

const profileSchema = z.object({
  name: z.string().trim().min(2).max(100).optional(),
  email: z.email().trim().max(254).optional(),
  currentPassword: z.string().min(1).max(128).optional(),
  newPassword: z.string().min(12).max(128).optional(),
}).refine(
  (value) => (value.email === undefined && value.newPassword === undefined) || Boolean(value.currentPassword),
  { message: "Enter your current password to change your email or password." },
);

export async function GET() {
  const admin = await requireAdmin();
  if (!admin) return unauthorizedResponse();

  try {
    const profile = await getPrismaClient().adminUser.findUnique({
      where: { id: admin.id },
      select: { id: true, name: true, email: true, createdAt: true },
    });
    if (!profile) return unauthorizedResponse();
    return NextResponse.json({ profile });
  } catch (error) {
    return serverErrorResponse("Could not load administrator profile.", error);
  }
}

export async function PATCH(request: NextRequest) {
  const admin = await requireAdmin();
  if (!admin) return unauthorizedResponse();

  const body: unknown = await request.json().catch(() => null);
  const parsed = profileSchema.safeParse(body);
  if (!parsed.success || Object.keys(parsed.data).length === 0) return invalidRequestResponse();

  const { currentPassword, newPassword, email, ...fields } = parsed.data;
  const prisma = getPrismaClient();

  try {
    const existing = await prisma.adminUser.findUnique({ where: { id: admin.id } });
    if (!existing) return unauthorizedResponse();

    if (email !== undefined || newPassword !== undefined) {
      if (!currentPassword || !(await compare(currentPassword, existing.passwordHash))) {
        return invalidRequestResponse("Your current password is incorrect.");
      }
    }

    const updated = await prisma.$transaction(async (transaction) => {
      if (newPassword) {
        await transaction.adminPasswordResetToken.deleteMany({ where: { adminUserId: admin.id } });
      }
      const profile = await transaction.adminUser.update({
        where: { id: admin.id },
        data: {
          ...fields,
          ...(email !== undefined ? { email: email.trim().toLowerCase() } : {}),
          ...(newPassword ? { passwordHash: await hash(newPassword, 12) } : {}),
        },
        select: { id: true, name: true, email: true, createdAt: true },
      });
      await transaction.auditLog.create({
        data: {
          adminUserId: admin.id,
          action: "update",
          entity: "administrator profile",
          entityId: admin.id,
          summary: newPassword ? "Updated administrator profile and password" : "Updated administrator profile",
        },
      });
      return profile;
    });

    return NextResponse.json({ profile: updated });
  } catch (error) {
    return serverErrorResponse("Could not save administrator profile.", error);
  }
}
