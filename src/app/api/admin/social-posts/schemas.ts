import { z } from "zod";

export const createSocialPostSchema = z.object({
  platform: z.string().trim().min(1).max(40),
  caption: z.string().trim().min(1).max(5000),
  hashtags: z.array(z.string().trim().min(1).max(60)).max(30).optional(),
  mediaUrls: z.array(z.url()).max(10).optional(),
  status: z.enum(["DRAFT", "SCHEDULED"]).optional(),
  scheduledAt: z.union([z.iso.datetime(), z.literal("")]).optional(),
});

export const updateSocialPostSchema = createSocialPostSchema.partial().extend({
  status: z.enum(["DRAFT", "SCHEDULED", "PUBLISHED"]).optional(),
  publishedAt: z.union([z.iso.datetime(), z.literal("")]).optional(),
  publishedUrl: z.union([z.url(), z.literal("")]).optional(),
});
