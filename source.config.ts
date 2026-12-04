import { defineConfig, defineDocs } from 'fumadocs-mdx/config';
import { pageSchema } from 'fumadocs-core/source/schema';
import { z } from 'zod';

export const docs = defineDocs({
  dir: 'content/docs',
  docs: {
    schema: pageSchema.extend({
      orcaVersion: z.string().optional(),
      updatedAt: z.string().optional(),
      readingTime: z.string().optional(),
      level: z
        .enum(['beginner', 'daily', 'advanced', 'playbook', 'reference'])
        .optional(),
    }),
  },
});

export default defineConfig();
