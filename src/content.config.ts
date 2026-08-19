import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'zod';

// Image reference shape used across content types.
// `src` must always be a production asset URL (R2/CDN), never a Drive link
// or a local /public path pointing at an original. See brief §6, §8.
const imageRef = z.object({
  src: z.url(),
  alt: z.string().min(1, 'alt text is required — see brief §36 accessibility'),
  width: z.number().int().positive().optional(),
  height: z.number().int().positive().optional(),
  blurDataURL: z.string().optional(),
  credit: z.string().optional(),
});

const cta = z.object({
  label: z.string(),
  href: z.url(),
  external: z.boolean().default(true),
  tracking_id: z.string().optional(),
});

const projects = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx,yaml,yml}', base: './src/content/projects' }),
  schema: z.object({
    title: z.string(),
    slug: z.string(),
    description: z.string(),
    status: z.enum(['draft', 'published']).default('draft'),
    featured: z.boolean().default(false),
    date: z.coerce.date(),
    cover: imageRef,
    tags: z.array(z.string()).default([]),
    cta: cta.optional(),
  }),
});

const articles = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx,yaml,yml}', base: './src/content/articles' }),
  schema: z.object({
    title: z.string(),
    slug: z.string(),
    description: z.string(),
    date: z.coerce.date(),
    author: z.string(),
    cover: imageRef,
    tags: z.array(z.string()).default([]),
    status: z.enum(['draft', 'published']).default('draft'),
  }),
});

export const collections = { projects, articles };
