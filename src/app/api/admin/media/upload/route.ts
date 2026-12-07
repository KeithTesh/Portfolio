import { NextRequest, NextResponse } from "next/server";
import { getPrismaClient } from "@/lib/prisma";
import {
  invalidRequestResponse,
  requireAdmin,
  serverErrorResponse,
  unauthorizedResponse,
} from "@/lib/admin-api";
import { cloudinarySignature, getCloudinaryConfig } from "@/lib/cloudinary";

const maxFileSize = 10 * 1024 * 1024;
const allowedTypes = new Set([
  "image/avif",
  "image/gif",
  "image/jpeg",
  "image/png",
  "image/webp",
  "application/pdf",
  "video/mp4",
  "video/webm",
]);

export async function POST(request: NextRequest) {
  const admin = await requireAdmin();
  if (!admin) return unauthorizedResponse();

  const cloudinary = getCloudinaryConfig();
  if (!cloudinary) {
    return NextResponse.json(
      { error: "Cloudinary is not configured. Add CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET." },
      { status: 503 },
    );
  }

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return invalidRequestResponse("Choose a valid file to upload.");
  }

  const file = form.get("file");
  const folderId = form.get("folderId");
  const alt = form.get("alt");
  if (!(file instanceof File) || file.size === 0 || file.size > maxFileSize || !allowedTypes.has(file.type)) {
    return invalidRequestResponse("Choose an image, video, or PDF no larger than 10 MB.");
  }
  if (folderId !== null && typeof folderId !== "string") {
    return invalidRequestResponse("Choose a valid folder.");
  }
  if (typeof alt === "string" && alt.length > 300) {
    return invalidRequestResponse("Alt text must be 300 characters or fewer.");
  }

  try {
    if (folderId) {
      const folder = await getPrismaClient().mediaFolder.findUnique({ where: { id: folderId }, select: { id: true } });
      if (!folder) return invalidRequestResponse("The selected folder no longer exists.");
    }

    const timestamp = Math.floor(Date.now() / 1000).toString();
    const params = { folder: "monarch-control-center", timestamp };
    const payload = new FormData();
    payload.set("file", file);
    payload.set("api_key", cloudinary.apiKey);
    payload.set("folder", params.folder);
    payload.set("timestamp", timestamp);
    payload.set("signature", cloudinarySignature(params, cloudinary.apiSecret));

    const response = await fetch(`https://api.cloudinary.com/v1_1/${encodeURIComponent(cloudinary.cloudName)}/auto/upload`, {
      method: "POST",
      body: payload,
      signal: AbortSignal.timeout(30_000),
    });
    const result: unknown = await response.json();
    if (!response.ok || !result || typeof result !== "object" || !("secure_url" in result) || !("public_id" in result)) {
      return NextResponse.json({ error: "Cloudinary rejected the upload. Check the file and Cloudinary configuration." }, { status: 502 });
    }

    const uploaded = result as {
      secure_url: string;
      public_id: string;
      bytes?: number;
      resource_type?: string;
    };
    const asset = await getPrismaClient().mediaAsset.create({
      data: {
        name: file.name.slice(0, 180),
        url: uploaded.secure_url,
        mimeType: file.type,
        size: uploaded.bytes ?? file.size,
        alt: typeof alt === "string" && alt.trim() ? alt.trim() : null,
        provider: "cloudinary",
        providerId: uploaded.public_id,
        folderId: typeof folderId === "string" && folderId ? folderId : null,
      },
    });

    return NextResponse.json({ asset }, { status: 201 });
  } catch (error) {
    return serverErrorResponse("Could not upload media.", error);
  }
}
