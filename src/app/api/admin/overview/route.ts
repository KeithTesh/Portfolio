import { NextResponse } from "next/server";
import { getPrismaClient } from "@/lib/prisma";
import { requireAdmin, serverErrorResponse, unauthorizedResponse } from "@/lib/admin-api";

export async function GET() {
  const admin = await requireAdmin();
  if (!admin) return unauthorizedResponse();

  try {
    const prisma = getPrismaClient();
    const [
      projects,
      publishedProjects,
      draftProjects,
      articles,
      publishedArticles,
      draftArticles,
      mediaAssets,
      messages,
      unreadMessages,
      recentActivity,
    ] = await prisma.$transaction([
      prisma.project.count(),
      prisma.project.count({ where: { status: "PUBLISHED" } }),
      prisma.project.count({ where: { status: "DRAFT" } }),
      prisma.blogPost.count(),
      prisma.blogPost.count({ where: { status: "PUBLISHED" } }),
      prisma.blogPost.count({ where: { status: "DRAFT" } }),
      prisma.mediaAsset.count(),
      prisma.contactSubmission.count({ where: { archived: false } }),
      prisma.contactSubmission.count({ where: { archived: false, read: false } }),
      prisma.auditLog.findMany({
        orderBy: { createdAt: "desc" },
        take: 8,
        select: { id: true, action: true, entity: true, summary: true, createdAt: true },
      }),
    ]);

    return NextResponse.json({
      stats: {
        projects,
        publishedProjects,
        draftProjects,
        articles,
        publishedArticles,
        draftArticles,
        mediaAssets,
        messages,
        unreadMessages,
      },
      analytics: {
        configured: Boolean(
          process.env.GA4_PROPERTY_ID &&
            process.env.GOOGLE_SERVICE_ACCOUNT_CLIENT_EMAIL &&
            process.env.GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY,
        ),
        message: "Connect Google Analytics to view real traffic metrics.",
      },
      recentActivity,
    });
  } catch (error) {
    return serverErrorResponse("Could not load control center overview.", error);
  }
}
