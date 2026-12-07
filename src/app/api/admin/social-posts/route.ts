import { NextRequest, NextResponse } from "next/server";
import { getPrismaClient } from "@/lib/prisma";
import { invalidRequestResponse, recordAdminActivity, requireAdmin, serverErrorResponse, unauthorizedResponse } from "@/lib/admin-api";
import { createSocialPostSchema } from "./schemas";

export async function GET() {
  const admin = await requireAdmin();
  if (!admin) return unauthorizedResponse();

  try {
    const [posts, platforms] = await Promise.all([
      getPrismaClient().socialPost.findMany({
        include: { platform: { select: { name: true, slug: true, status: true } } },
        orderBy: [{ scheduledAt: "asc" }, { updatedAt: "desc" }],
        take: 100,
      }),
      getPrismaClient().socialPlatform.findMany({
        include: { account: { select: { handle: true, profileUrl: true, status: true } } },
        orderBy: { name: "asc" },
      }),
    ]);

    return NextResponse.json({ posts, platforms });
  } catch (error) {
    return serverErrorResponse("Could not load social media content.", error);
  }
}

export async function POST(request: NextRequest) {
  const admin = await requireAdmin();
  if (!admin) return unauthorizedResponse();

  const body: unknown = await request.json().catch(() => null);
  const parsed = createSocialPostSchema.safeParse(body);
  if (!parsed.success) return invalidRequestResponse();

  const { platform, scheduledAt, status = "DRAFT", ...fields } = parsed.data;
  const publishDate = scheduledAt ? new Date(scheduledAt) : null;
  if (status === "SCHEDULED" && (!publishDate || publishDate <= new Date())) {
    return invalidRequestResponse("Choose a future date for a scheduled post.");
  }

  try {
    const provider = await getPrismaClient().socialPlatform.findUnique({
      where: { slug: platform.toLowerCase() },
      select: { id: true, name: true },
    });
    if (!provider) return invalidRequestResponse("Choose a supported social platform.");

    const post = await getPrismaClient().socialPost.create({
      data: {
        ...fields,
        platformId: provider.id,
        status,
        scheduledAt: publishDate,
      },
      include: { platform: { select: { name: true, slug: true } } },
    });
    await recordAdminActivity(admin.id, "create", "social post", post.id, `Created ${provider.name} post`);
    return NextResponse.json({ post }, { status: 201 });
  } catch (error) {
    return serverErrorResponse("Could not save social post.", error);
  }
}
