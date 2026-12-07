import { NextRequest, NextResponse } from "next/server";
import { getPrismaClient } from "@/lib/prisma";
import { slugify } from "@/lib/slug";
import {
  invalidRequestResponse,
  recordAdminActivity,
  requireAdmin,
  serverErrorResponse,
  unauthorizedResponse,
} from "@/lib/admin-api";
import { createBlogPostSchema } from "./schemas";

function nullableUrl(value: string | undefined) {
  return value ? value : null;
}

function categoryWrite(name: string | undefined) {
  if (!name) return undefined;
  const slug = slugify(name);
  return {
    connectOrCreate: {
      where: { slug },
      create: { name, slug },
    },
  };
}

function normalizePost<T extends { category: { name: string } | null; tags: { tag: { name: string } }[] }>(post: T) {
  return {
    ...post,
    category: post.category?.name ?? "",
    tags: post.tags.map(({ tag }) => tag.name),
  };
}

function tagWrites(names: string[]) {
  return names.map((name) => {
    const slug = slugify(name);
    return {
      tag: {
        connectOrCreate: {
          where: { slug },
          create: { name, slug },
        },
      },
    };
  });
}

export async function GET(request: NextRequest) {
  const admin = await requireAdmin();
  if (!admin) return unauthorizedResponse();

  const query = request.nextUrl.searchParams.get("q")?.trim();
  const status = request.nextUrl.searchParams.get("status");
  const allowedStatuses = ["DRAFT", "PUBLISHED", "SCHEDULED", "ARCHIVED"] as const;
  const statusFilter = allowedStatuses.find((value) => value === status);

  try {
    const posts = await getPrismaClient().blogPost.findMany({
      where: {
        ...(statusFilter ? { status: statusFilter } : {}),
        ...(query
          ? {
              OR: [
                { title: { contains: query, mode: "insensitive" } },
                { slug: { contains: query, mode: "insensitive" } },
              ],
            }
          : {}),
      },
      include: {
        category: { select: { name: true } },
        tags: { include: { tag: { select: { name: true } } } },
      },
      orderBy: { updatedAt: "desc" },
      take: 100,
    });

    return NextResponse.json({
      posts: posts.map((post) => ({
        ...post,
        category: post.category?.name ?? "",
        tags: post.tags.map(({ tag }) => tag.name),
      })),
    });
  } catch (error) {
    return serverErrorResponse("Could not load articles.", error);
  }
}

export async function POST(request: NextRequest) {
  const admin = await requireAdmin();
  if (!admin) return unauthorizedResponse();

  const body: unknown = await request.json().catch(() => null);
  const parsed = createBlogPostSchema.safeParse(body);
  if (!parsed.success) return invalidRequestResponse();

  const {
    tags = [],
    category,
    publishedAt,
    status = "DRAFT",
    ...fields
  } = parsed.data;
  const publishDate = publishedAt ? new Date(publishedAt) : null;
  if (status === "SCHEDULED" && (!publishDate || publishDate <= new Date())) {
    return invalidRequestResponse("Choose a future publication date for scheduled articles.");
  }

  try {
    const post = await getPrismaClient().blogPost.create({
      data: {
        ...fields,
        coverImage: nullableUrl(fields.coverImage),
        canonicalUrl: nullableUrl(fields.canonicalUrl),
        openGraphImage: nullableUrl(fields.openGraphImage),
        authorName: process.env.ADMIN_NAME?.trim() || "Portfolio Administrator",
        status,
        publishedAt: status === "PUBLISHED" ? publishDate ?? new Date() : publishDate,
        category: categoryWrite(category),
        tags: { create: tagWrites(tags) },
      },
      include: {
        category: { select: { name: true } },
        tags: { include: { tag: { select: { name: true } } } },
      },
    });
    await recordAdminActivity(admin.id, "create", "blog post", post.id, `Created article ${post.title}`);
    return NextResponse.json({ post: normalizePost(post) }, { status: 201 });
  } catch (error) {
    return serverErrorResponse("Could not create article.", error);
  }
}
