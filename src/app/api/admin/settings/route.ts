import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getPrismaClient } from "@/lib/prisma";
import {
  invalidRequestResponse,
  requireAdmin,
  serverErrorResponse,
  unauthorizedResponse,
} from "@/lib/admin-api";

const settingsSchema = z.object({
  siteTitle: z.string().trim().min(2).max(180).optional(),
  description: z.string().max(320).optional(),
  keywords: z.string().max(500).optional(),
  siteUrl: z.union([z.url(), z.literal("")]).optional(),
  ogImage: z.union([z.url(), z.literal("")]).optional(),
  noIndex: z.boolean().optional(),
  verification: z.string().max(500).optional(),
  headline: z.string().max(240).optional(),
  heroDescription: z.string().max(1200).optional(),
  profileIntroduction: z.string().max(2000).optional(),
  profileImage: z.union([z.url(), z.literal("")]).optional(),
  about: z.string().max(12000).optional(),
  cvUrl: z.union([z.url(), z.literal("")]).optional(),
  contactEmail: z.union([z.email(), z.literal("")]).optional(),
  footerText: z.string().max(300).optional(),
  available: z.boolean().optional(),
  socialLinks: z
    .array(
      z.object({
        label: z.string().trim().min(1).max(40),
        url: z.url(),
        icon: z.string().trim().max(40).optional(),
      }),
    )
    .max(20)
    .optional(),
});

export async function GET() {
  const admin = await requireAdmin();
  if (!admin) return unauthorizedResponse();

  try {
    const [settings, socialLinks] = await Promise.all([
      getPrismaClient().siteSettings.findUnique({ where: { id: "main" } }),
      getPrismaClient().socialLink.findMany({ orderBy: { label: "asc" } }),
    ]);

    return NextResponse.json({ settings, socialLinks });
  } catch (error) {
    return serverErrorResponse("Could not load website settings.", error);
  }
}

export async function PATCH(request: NextRequest) {
  const admin = await requireAdmin();
  if (!admin) return unauthorizedResponse();

  const body: unknown = await request.json().catch(() => null);
  const parsed = settingsSchema.safeParse(body);
  if (!parsed.success || Object.keys(parsed.data).length === 0) return invalidRequestResponse();

  const { socialLinks, siteUrl, ogImage, profileImage, cvUrl, ...fields } = parsed.data;
  const prisma = getPrismaClient();

  try {
    const settings = await prisma.$transaction(async (transaction) => {
      if (socialLinks !== undefined) {
        await transaction.socialLink.deleteMany();
        if (socialLinks.length) await transaction.socialLink.createMany({ data: socialLinks });
      }

      const currentSettings = await transaction.siteSettings.findUnique({ where: { id: "main" } });
      const updatedSettings = await transaction.siteSettings.upsert({
        where: { id: "main" },
        create: {
          ...fields,
          siteUrl: siteUrl || null,
          ogImage: ogImage || null,
          profileImage: profileImage || null,
          cvUrl: cvUrl || null,
        },
        update: {
          ...fields,
          ...(siteUrl !== undefined ? { siteUrl: siteUrl || null } : {}),
          ...(ogImage !== undefined ? { ogImage: ogImage || null } : {}),
          ...(profileImage !== undefined ? { profileImage: profileImage || null } : {}),
          ...(cvUrl !== undefined ? { cvUrl: cvUrl || null } : {}),
        },
      });

      await transaction.auditLog.create({
        data: {
          adminUserId: admin.id,
          action: "update",
          entity: "site settings",
          entityId: updatedSettings.id,
          summary: currentSettings ? "Updated website settings" : "Created website settings",
        },
      });
      return updatedSettings;
    });

    return NextResponse.json({ settings });
  } catch (error) {
    return serverErrorResponse("Could not save website settings.", error);
  }
}
