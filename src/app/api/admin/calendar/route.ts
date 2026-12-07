import { NextResponse } from "next/server";
import { getPrismaClient } from "@/lib/prisma";
import { requireAdmin, serverErrorResponse, unauthorizedResponse } from "@/lib/admin-api";

export async function GET() {
  const admin = await requireAdmin();
  if (!admin) return unauthorizedResponse();

  try {
    const [posts, articles] = await Promise.all([
      getPrismaClient().socialPost.findMany({
        where: { status: { in: ["DRAFT", "SCHEDULED", "PUBLISHED"] } },
        include: { platform: { select: { name: true } } },
        orderBy: [{ scheduledAt: "asc" }, { createdAt: "desc" }],
        take: 100,
      }),
      getPrismaClient().blogPost.findMany({
        where: { status: { in: ["DRAFT", "SCHEDULED", "PUBLISHED"] } },
        select: { id: true, title: true, status: true, publishedAt: true, createdAt: true },
        orderBy: [{ publishedAt: "asc" }, { createdAt: "desc" }],
        take: 100,
      }),
    ]);

    return NextResponse.json({
      events: [
        ...posts.map((post) => ({
          id: post.id,
          type: "social",
          title: `${post.platform.name}: ${post.caption.slice(0, 100)}`,
          status: post.status,
          date: post.scheduledAt ?? post.publishedAt ?? post.createdAt,
        })),
        ...articles.map((article) => ({
          id: article.id,
          type: "article",
          title: article.title,
          status: article.status,
          date: article.publishedAt ?? article.createdAt,
        })),
      ].sort((a, b) => a.date.getTime() - b.date.getTime()),
    });
  } catch (error) {
    return serverErrorResponse("Could not load the content calendar.", error);
  }
}
