// @ts-check
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import { defineConfig } from 'astro/config';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import rehypeSlug from 'rehype-slug';
import rehypeAutolinkHeadings from 'rehype-autolink-headings';

import remarkObsidianCompat from './plugins/remark/obsidian-compat.mjs';
import remarkArticleStructure from './plugins/remark/article-structure.mjs';
import rehypeCodeCopy from './plugins/rehype/code-copy.mjs';
import rehypeWrapTables from './plugins/rehype/wrap-tables.mjs';
import { headingAnchorOptions } from './plugins/rehype/heading-anchors.mjs';

const site = process.env.SITE_URL || 'https://hurricane0698.github.io';
const base = process.env.BASE_PATH || '/';

export default defineConfig({
  site,
  base,
  output: 'static',
  trailingSlash: 'ignore',
  devToolbar: {
    enabled: false,
  },
  integrations: [mdx(), sitemap()],
  markdown: {
    syntaxHighlight: {
      type: 'shiki',
      excludeLangs: ['mermaid'],
    },
    shikiConfig: {
      theme: 'github-light',
      wrap: false,
    },
    remarkPlugins: [
      remarkObsidianCompat,
      remarkArticleStructure,
      remarkMath,
    ],
    rehypePlugins: [
      rehypeSlug,
      [rehypeAutolinkHeadings, headingAnchorOptions],
      [rehypeKatex, { strict: false, trust: true }],
      rehypeWrapTables,
      rehypeCodeCopy,
    ],
  },
});
