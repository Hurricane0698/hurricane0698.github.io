import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { getCollection } from 'astro:content';
import { SITE } from '../../consts';
import { UI } from '../../i18n/ui';
import { getArticleTopics, sortArticles } from '../../utils/articles';

export async function GET(context: APIContext) {
  const entries = sortArticles(
    await getCollection('articlesEn', ({ data }) => !data.draft),
  );
  const base = (import.meta.env.BASE_URL || '/').replace(/\/+$/, '');

  return rss({
    title: UI.en.siteTitle,
    description: UI.en.siteDescription,
    site: context.site ?? 'https://hurricane0698.github.io',
    xmlns: {
      dc: 'http://purl.org/dc/elements/1.1/',
    },
    items: entries.map((entry) => ({
      title: entry.data.subtitle
        ? `${entry.data.title}: ${entry.data.subtitle}`
        : entry.data.title,
      pubDate: entry.data.pubDate,
      description: entry.data.description,
      link: `${base}/en/articles/${entry.id}/`,
      categories: [entry.data.category, ...getArticleTopics(entry)],
      customData: `<dc:creator>${(entry.data.authors?.join(', ') || SITE.author.nameEn)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')}</dc:creator><dc:rights>${entry.data.license}</dc:rights>`,
    })),
    customData: '<language>en</language>',
  });
}
