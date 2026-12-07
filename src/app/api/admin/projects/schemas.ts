import { z } from "zod";

const projectFields = {
  title: z.string().trim().min(2).max(120),
  slug: z.string().trim().min(2).max(140).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  shortDesc: z.string().trim().min(5).max(500),
  fullDesc: z.string().max(20000).optional(),
  problem: z.string().max(8000).optional(),
  solution: z.string().max(8000).optional(),
  features: z.array(z.string().trim().min(1).max(180)).max(30).optional(),
  coverImage: z.union([z.url(), z.literal("")]).optional(),
  demoUrl: z.union([z.url(), z.literal("")]).optional(),
  githubUrl: z.union([z.url(), z.literal("")]).optional(),
  embedEnabled: z.boolean().optional(),
  category: z.string().trim().min(2).max(80),
  status: z.enum(["DRAFT", "PUBLISHED", "SCHEDULED", "ARCHIVED"]).optional(),
  featured: z.boolean().optional(),
  seoTitle: z.string().max(180).optional(),
  seoDescription: z.string().max(320).optional(),
  canonicalUrl: z.union([z.url(), z.literal("")]).optional(),
  openGraphImage: z.union([z.url(), z.literal("")]).optional(),
  publicationDate: z.union([z.iso.datetime(), z.literal("")]).optional(),
  technologies: z.array(z.string().trim().min(1).max(60)).max(30).optional(),
};

export const createProjectSchema = z.object(projectFields);
export const updateProjectSchema = createProjectSchema.partial();
