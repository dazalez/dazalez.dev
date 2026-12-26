import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const blog = defineCollection({
  loader: glob({ base: './src/content/blog', pattern: '{es,en}/*.md' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    category: z.string(),
    pubDate: z.coerce.date(),
    draft: z.boolean().default(false),
    /** Igual en las dos traducciones de una entrada. Sin ella, se usa el nombre de archivo. */
    translationKey: z.string().optional(),
  }),
});

export const collections = { blog };
