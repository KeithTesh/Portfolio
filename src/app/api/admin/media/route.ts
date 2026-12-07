import { NextResponse } from "next/server";
import { getPrismaClient } from "@/lib/prisma";
import { getCloudinaryConfig } from "@/lib/cloudinary";
import { requireAdmin, serverErrorResponse, unauthorizedResponse } from "@/lib/admin-api";

export async function GET() {
  const admin = await requireAdmin();
  if (!admin) return unauthorizedResponse();

  try {
    const [assets, folders] = await Promise.all([
      getPrismaClient().mediaAsset.findMany({
        include: { folder: { select: { id: true, name: true } } },
        orderBy: { createdAt: "desc" },
        take: 200,
      }),
      getPrismaClient().mediaFolder.findMany({
        include: { _count: { select: { assets: true } } },
        orderBy: { name: "asc" },
      }),
    ]);

    return NextResponse.json({
      assets,
      folders,
      cloudinary: { configured: Boolean(getCloudinaryConfig()) },
    });
  } catch (error) {
    return serverErrorResponse("Could not load media library.", error);
  }
}
