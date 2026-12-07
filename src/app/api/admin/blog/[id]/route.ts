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
import { updateBlogPostSchema } from "../schemas";

type RouteContext = { params: Promise<{ id: string }> };

function nullableUrl(value: string | undefined) {
  return value ? value : null;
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

export async function PATCH(request: NextRequest, context: RouteContext) {
  const admin = await requireAdmin();
  if (!admin) return unauthorizedResponse();

  const { id } = await context.params;
  const body: unknown = await request.json().catch(() => null);
  const parsed = updateBlogPostSchema.safeParse(body);
  if (!parsed.success || Object.keys(parsed.data).length === 0) return invalidRequestResponse();

  const existing = await getPrismaClient().blogPost.findUnique({ where: { id }, select: { title: true } });
  if (!existing) return NextResponse.json({ error: "Article not found." }, { status: 404 });

  const { tags, category, publishedAt, status, ...fields } = parsed.data;
  const publishDate = publishedAt ? new Date(publishedAt) : publishedAt === "" ? null : undefined;
  if (status === "SCHEDULED" && (!publishDate || publishDate <= new Date())) {
    return invalidRequestResponse("Choose a future publication date for scheduled articles.");
  }

  try {
    const post = await getPrismaClient().blogPost.update({
      where: { id },
      data: {
        ...fields,
        ...(fields.coverImage !== undefined ? { coverImage: nullableUrl(fields.coverImage) } : {}),
        ...(fields.canonicalUrl !== undefined ? { canonicalUrl: nullableUrl(fields.canonicalUrl) } : {}),
        ...(fields.openGraphImage !== undefined ? { openGraphImage: nullableUrl(fields.openGraphImage) } : {}),
        ...(category !== undefined
          ? {
              category: category
                ? {
                    connectOrCreate: {
                      where: { slug: slugify(category) },
                      create: { name: category, slug: slugify(category) },
                    },
                  }
                : { disconnect: true },
            }
          : {}),
        ...(tags !== undefined ? { tags: { deleteMany: {}, create: tagWrites(tags) } } : {}),
        ...(status !== undefined ? { status } : {}),
        ...(publishDate !== undefined ? { publishedAt: publishDate } : {}),
        ...(status === "PUBLISHED" && (publishDate === undefined || publishDate === null)
          ? { publishedAt: new Date() }
          : {}),
      },
      include: {
        category: { select: { name: true } },
        tags: { include: { tag: { select: { name: true } } } },
      },
    });
    await recordAdminActivity(admin.id, "update", "blog post", post.id, `Updated article ${post.title}`);
    return NextResponse.json({ post: normalizePost(post) });
  } catch (error) {
    return serverErrorResponse("Could not update article.", error);
  }
}

export async function DELETE(_request: NextRequest, context: RouteContext) {
  const admin = await requireAdmin();
  if (!admin) return unauthorizedResponse();

  const { id } = await context.params;
  try {
    const existing = await getPrismaClient().blogPost.findUnique({ where: { id }, select: { title: true } });
    if (!existing) return NextResponse.json({ error: "Article not found." }, { status: 404 });

    await getPrismaClient().blogPost.delete({ where: { id } });
    await recordAdminActivity(admin.id, "delete", "blog post", id, `Deleted article ${existing.title}`);
    return NextResponse.json({ ok: true });
  } catch (error) {
    return serverErrorResponse("Could not delete article.", error);
  }
}
