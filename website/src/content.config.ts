import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

/**
 * INSIGHTS (blog / journal)
 * Add a new article by creating a Markdown file in src/content/insights/.
 * The file name becomes the URL: my-article.md → /insights/my-article
 */
const insights = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/insights' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    date: z.coerce.date(),
    /** Path inside src/assets/images, e.g. "insights/seismic-design.jpg" */
    cover: z.string(),
    category: z.string().default('Engineering'),
    author: z.string().default('Aricon Editorial'),
    draft: z.boolean().default(false),
  }),
});

export const collections = { insights };
