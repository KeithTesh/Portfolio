import { z } from "zod";

const fields = {
  title: z.string().trim().min(2).max(180),
  slug: z.string().trim().min(2).max(180).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  excerpt: z.string().max(800).optional(),
  content: z.string().trim().min(1).max(200000),
  coverImage: z.union([z.url(), z.literal("")]).optional(),
  category: z.string().trim().max(80).optional(),
  tags: z.array(z.string().trim().min(1).max(40)).max(20).optional(),
  status: z.enum(["DRAFT", "PUBLISHED", "SCHEDULED", "ARCHIVED"]).optional(),
  readingTime: z.number().int().min(1).max(240).optional(),
  seoTitle: z.string().max(180).optional(),
  seoDescription: z.string().max(320).optional(),
  canonicalUrl: z.union([z.url(), z.literal("")]).optional(),
  openGraphImage: z.union([z.url(), z.literal("")]).optional(),
  publishedAt: z.union([z.iso.datetime(), z.literal("")]).optional(),
};

export const createBlogPostSchema = z.object(fields);
export const updateBlogPostSchema = createBlogPostSchema.partial();
