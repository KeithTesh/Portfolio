import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getPrismaClient } from "@/lib/prisma";
import { cloudinarySignature, getCloudinaryConfig } from "@/lib/cloudinary";
import { invalidRequestResponse, recordAdminActivity, requireAdmin, serverErrorResponse, unauthorizedResponse } from "@/lib/admin-api";

type RouteContext = { params: Promise<{ id: string }> };
const updateSchema = z.object({
  alt: z.string().max(300).nullable().optional(),
  folderId: z.string().nullable().optional(),
});

export async function PATCH(request: NextRequest, context: RouteContext) {
  const admin = await requireAdmin();
  if (!admin) return unauthorizedResponse();

  const { id } = await context.params;
  const body: unknown = await request.json().catch(() => null);
  const parsed = updateSchema.safeParse(body);
  if (!parsed.success || Object.keys(parsed.data).length === 0) return invalidRequestResponse();

  try {
    if (parsed.data.folderId) {
      const folder = await getPrismaClient().mediaFolder.findUnique({ where: { id: parsed.data.folderId }, select: { id: true } });
      if (!folder) return invalidRequestResponse("The selected folder no longer exists.");
    }

    const asset = await getPrismaClient().mediaAsset.update({
      where: { id },
      data: {
        ...(parsed.data.alt !== undefined ? { alt: parsed.data.alt?.trim() || null } : {}),
        ...(parsed.data.folderId !== undefined ? { folderId: parsed.data.folderId || null } : {}),
      },
      include: { folder: { select: { id: true, name: true } } },
    });
    await recordAdminActivity(admin.id, "update", "media asset", asset.id, `Updated media asset ${asset.name}`);
    return NextResponse.json({ asset });
  } catch (error) {
    return serverErrorResponse("Could not update media asset.", error);
  }
}

export async function DELETE(_request: NextRequest, context: RouteContext) {
  const admin = await requireAdmin();
  if (!admin) return unauthorizedResponse();

  const { id } = await context.params;
  try {
    const asset = await getPrismaClient().mediaAsset.findUnique({ where: { id } });
    if (!asset) return NextResponse.json({ error: "Media asset not found." }, { status: 404 });

    if (asset.provider === "cloudinary" && asset.providerId) {
      const cloudinary = getCloudinaryConfig();
      if (!cloudinary) {
        return NextResponse.json({ error: "Cloudinary credentials are required to delete this remote file." }, { status: 503 });
      }

      const timestamp = Math.floor(Date.now() / 1000).toString();
      const params = { public_id: asset.providerId, timestamp };
      const payload = new FormData();
      payload.set("api_key", cloudinary.apiKey);
      payload.set("public_id", asset.providerId);
      payload.set("timestamp", timestamp);
      payload.set("signature", cloudinarySignature(params, cloudinary.apiSecret));
      const resourceType = asset.mimeType.startsWith("video/")
        ? "video"
        : asset.mimeType === "application/pdf"
          ? "raw"
          : "image";
      const response = await fetch(
        `https://api.cloudinary.com/v1_1/${encodeURIComponent(cloudinary.cloudName)}/${resourceType}/destroy`,
        { method: "POST", body: payload, signal: AbortSignal.timeout(15_000) },
      );
      const result: unknown = await response.json();
      if (!response.ok || !result || typeof result !== "object" || !("result" in result) || result.result !== "ok") {
        return NextResponse.json({ error: "Cloudinary could not confirm deleting this file." }, { status: 502 });
      }
    }

    await getPrismaClient().mediaAsset.delete({ where: { id } });
    await recordAdminActivity(admin.id, "delete", "media asset", id, `Deleted media asset ${asset.name}`);
    return NextResponse.json({ ok: true });
  } catch (error) {
    return serverErrorResponse("Could not delete media asset.", error);
  }
}
