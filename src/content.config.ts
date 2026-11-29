import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const projects = defineCollection({
  loader: glob({ base: './src/content/projects', pattern: '**/*.{md,mdx}' }),
  schema: z.object({
    title: z.string().max(60),
    // The 10-second rule, enforced: the build fails if a summary runs long.
    summary: z.string().max(140),
    date: z.coerce.date(),
    // Lower numbers come first. Ties fall back to newest first.
    order: z.number().int().default(100),
    tags: z.array(z.string()).default([]),
    links: z
      .object({
        repo: z.url().optional(),
        live: z.url().optional(),
      })
      .default({}),
    draft: z.boolean().default(false),
  }),
});

export const collections = { projects };
