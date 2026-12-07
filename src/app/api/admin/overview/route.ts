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
      socialPlatforms,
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
      prisma.socialPlatform.findMany({
        select: { status: true, account: { select: { status: true } } },
      }),
    ]);

    const connectedSocialPlatforms = socialPlatforms.filter(
      (platform) => platform.status === "CONNECTED" && platform.account?.status === "CONNECTED",
    ).length;
    const socialPlatformErrors = socialPlatforms.filter(
      (platform) => platform.status === "ERROR" || platform.account?.status === "ERROR",
    ).length;
    const socialPublishingMessage = socialPlatforms.length === 0
      ? "No social platforms are set up. Posts remain manual drafts."
      : socialPlatformErrors > 0
        ? `${socialPlatformErrors} platform or account records report an error. Automated publishing is not configured.`
        : `${connectedSocialPlatforms} of ${socialPlatforms.length} platforms have connected account records. Automated publishing is not configured; posts remain manual drafts.`;
    const analyticsConfigured = Boolean(
      process.env.GA4_PROPERTY_ID &&
        process.env.GOOGLE_SERVICE_ACCOUNT_CLIENT_EMAIL &&
        process.env.GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY,
    );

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
        configured: analyticsConfigured,
        message: analyticsConfigured
          ? "Credentials are present. Live report access is checked in Analytics."
          : "Add the GA4 property and service account credentials to enable reports.",
      },
      integrations: {
        database: {
          status: "CONNECTED",
          message: "Verified by the successful control-center database query.",
        },
        googleAnalytics: {
          status: analyticsConfigured ? "CONFIGURED" : "NOT_CONFIGURED",
          message: analyticsConfigured
            ? "Credentials are present. Open Analytics to verify Data API access."
            : "Required Google Analytics credentials are missing.",
        },
        socialPublishing: {
          status: socialPlatformErrors > 0
            ? "ERROR"
            : connectedSocialPlatforms > 0
              ? "ACCOUNTS_RECORDED"
              : "DRAFT_ONLY",
          message: socialPublishingMessage,
        },
      },
      recentActivity,
    });
  } catch (error) {
    return serverErrorResponse("Could not load control center overview.", error);
  }
}
