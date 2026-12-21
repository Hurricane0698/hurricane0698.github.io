import { defineCollection, type SchemaContext } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const referenceSchema = z.object({
  id: z.number().int().positive(),
  authors: z.string(),
  title: z.string(),
  venue: z.string().optional(),
  year: z.union([z.number(), z.string()]).optional(),
  url: z.url().optional(),
  doi: z.string().optional(),
  note: z.string().optional(),
});

const revisionJumpSchema = z.object({
  label: z.string(),
  href: z.string(),
});

const revisionSchema = z.object({
  date: z.coerce.date(),
  summary: z.string(),
  jumps: z.array(revisionJumpSchema).optional(),
});

const createArticleSchema = ({ image }: SchemaContext) =>
  z.object({
    title: z.string(),
    subtitle: z.string().optional(),
    description: z.string(),
    abstract: z.string().optional(),
    pubDate: z.coerce.date(),
    updatedDate: z.coerce.date().optional(),
    lang: z.enum(['zh-CN', 'en']).default('zh-CN'),
    category: z.enum(['research', 'essay', 'note']).default('essay'),
    status: z.enum(['published', 'working', 'revision']).default('published'),
    featured: z.boolean().default(false),
    draft: z.boolean().default(false),
    /** Supports both plain strings and Obsidian wikilinks like `[[知识/主题/工程实践|工程实践]]` */
    topics: z.array(z.string()).default([]),
    authors: z.array(z.string()).optional(),
    /** Optional local cover artwork processed by Astro's image pipeline */
    cover: image().optional(),
    coverAlt: z.string().optional(),
    coverCaption: z.string().optional(),
    coverAspect: z.enum(['auto', '16/9', '3/2', '4/3', '5/4']).default('auto'),
    /** Academic metadata */
    doi: z.string().optional(),
    citationKey: z.string().optional(),
    license: z.string().default('CC BY 4.0'),
    licenseUrl: z
      .url()
      .default('https://creativecommons.org/licenses/by/4.0/'),
    licenseNote: z.string().optional(),
    /** AI collaboration disclosure */
    aiStatement: z.string().optional(),
    aiCollaborators: z.array(z.string()).optional(),
    /** TOC behaviour for long-form papers */
    toc: z.boolean().default(true),
    tocExpanded: z.boolean().default(true),
    /** Optional structured references powering inline `[n]` hover popovers + appendix list */
    references: z.array(referenceSchema).optional(),
    /** Optional substantive revision milestones powering collapsible top revision drawer */
    revisions: z.array(revisionSchema).optional(),
    /** Optional outline preview displayed for featured lead essays on homepage */
    outline: z
      .array(
        z.object({
          part: z.string(),
          label: z.string(),
        }),
      )
      .optional(),
    /** Flag for pages containing interactive experiments */
    interactive: z.boolean().default(false),
  });

const articles = defineCollection({
  loader: glob({ base: './src/content/articles', pattern: '**/*.{md,mdx}' }),
  schema: createArticleSchema,
});

const articlesEn = defineCollection({
  loader: glob({ base: './src/content/articles-en', pattern: '**/*.{md,mdx}' }),
  schema: createArticleSchema,
});

export const collections = { articles, articlesEn };
