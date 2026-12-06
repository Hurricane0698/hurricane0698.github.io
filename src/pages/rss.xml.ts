import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { getCollection } from 'astro:content';
import { SITE } from '../consts';
import { getArticleTopics, sortArticles } from '../utils/articles';

export async function GET(context: APIContext) {
  const entries = sortArticles(
    await getCollection('articles', ({ data }) => !data.draft),
  );
  const base = (import.meta.env.BASE_URL || '/').replace(/\/+$/, '');

  return rss({
    title: SITE.fullTitle,
    description: SITE.description,
    site: context.site ?? 'https://hurricane0698.github.io',
    xmlns: {
      dc: 'http://purl.org/dc/elements/1.1/',
    },
    items: entries.map((entry) => ({
      title: entry.data.subtitle
        ? `${entry.data.title}：${entry.data.subtitle}`
        : entry.data.title,
      pubDate: entry.data.pubDate,
      description: entry.data.description,
      link: `${base}/articles/${entry.id}/`,
      categories: [entry.data.category, ...getArticleTopics(entry)],
      customData: `<dc:creator>${(entry.data.authors?.join(', ') || SITE.author.name)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')}</dc:creator><dc:rights>${entry.data.license}</dc:rights>`,
    })),
    customData: `<language>${SITE.defaultLang}</language>`,
  });
}
