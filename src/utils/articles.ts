import fs from 'node:fs';
import path from 'node:path';
import type { CollectionEntry } from 'astro:content';
import { SITE } from '../consts';
import type { Locale } from '../i18n/ui';

export type ArticleEntry = CollectionEntry<'articles'> | CollectionEntry<'articlesEn'>;
export type ArticleCategory = 'research' | 'essay' | 'note';
export type ArticleStatus = 'published' | 'working' | 'revision';

export const CATEGORY_META: Record<
  ArticleCategory,
  { zh: string; en: string; description: string }
> = {
  research: {
    zh: '研究',
    en: 'Research',
    description: '包含数学推导、理论框架或实验分析的长篇研究文章。',
  },
  essay: {
    zh: '随笔',
    en: 'Essay',
    description: '关于科研方法、AI 时代的人文处境与个人阶段性复盘。',
  },
  note: {
    zh: '札记',
    en: 'Note',
    description: '持续生长中的工作笔记与未完稿思考框架。',
  },
};

export const STATUS_META: Record<ArticleStatus, { zh: string; en: string }> = {
  published: { zh: '定稿', en: 'Published' },
  working: { zh: '工作草稿', en: 'Working Note' },
  revision: { zh: '修订中', en: 'In Revision' },
};

/**
 * Normalize a topic string, supporting Obsidian wikilink notation:
 * `[[知识/主题/工程实践|工程实践]]` -> `工程实践`
 */
export function normalizeTopic(raw: string): string {
  const trimmed = raw.trim();
  const wiki = /^\[\[([^\]|]+)(?:\|([^\]]+))?\]\]$/.exec(trimmed);
  if (wiki) {
    if (wiki[2]) return wiki[2].trim();
    const parts = wiki[1].split('/');
    return parts[parts.length - 1].trim();
  }
  return trimmed;
}

export function getArticleTopics(entry: ArticleEntry): string[] {
  const raw = entry.data.topics ?? [];
  const seen = new Set<string>();
  const out: string[] = [];
  for (const item of raw) {
    const label = normalizeTopic(item);
    if (label && !seen.has(label)) {
      seen.add(label);
      out.push(label);
    }
  }
  return out;
}

/**
 * Return public path to pre-generated archival PDF if present under `public/pdf/`.
 */
export function getStaticPdfPath(slug: string, locale: Locale): string | null {
  const filename = locale === 'en' ? `${slug}-en.pdf` : `${slug}-zh.pdf`;
  const rel = locale === 'en' ? path.join('en', filename) : filename;
  const diskPath = path.join(process.cwd(), 'public', 'pdf', rel);
  if (fs.existsSync(diskPath) && fs.statSync(diskPath).size > 0) {
    return locale === 'en' ? `/pdf/en/${filename}` : `/pdf/${filename}`;
  }
  return null;
}

/**
 * Count CJK characters and Latin words accurately from raw Markdown/MDX source.
 */
export function countBilingualStats(rawBody = ''): {
  cjkChars: number;
  latinWords: number;
  totalUnits: number;
  readingMinutes: number;
} {
  const cleaned = rawBody
    .replace(/^(import|export)\s.+$/gm, ' ')
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/\$\$[\s\S]*?\$\$/g, ' mathblock ')
    .replace(/\$[^$\n]+\$/g, ' eq ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/!\[\[[^\]]+\]\]/g, ' ')
    .replace(/\[\[[^\]|]+\|([^\]]+)\]\]/g, '$1')
    .replace(/!\[([^\]]*)\]\([^)]+\)/g, ' ')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/[#>*_`~|]/g, ' ');

  const cjkMatches = cleaned.match(/[\u4E00-\u9FFF\u3400-\u4DBF\uF900-\uFAFF]/g);
  const cjkChars = cjkMatches ? cjkMatches.length : 0;

  const withoutCjk = cleaned.replace(/[\u4E00-\u9FFF\u3400-\u4DBF\uF900-\uFAFF]/g, ' ');
  const latinMatches = withoutCjk.match(/[A-Za-z0-9]+(?:['’-][A-Za-z0-9]+)*/g);
  const latinWords = latinMatches ? latinMatches.length : 0;

  // 420 CJK chars/min (careful research reading), 220 English words/min
  const minutes = cjkChars / 420 + latinWords / 220;
  const readingMinutes = Math.max(1, Math.round(minutes));

  return {
    cjkChars,
    latinWords,
    totalUnits: cjkChars + latinWords,
    readingMinutes,
  };
}

export function formatReadingTime(minutes: number, lang = 'zh-CN'): string {
  if (lang.startsWith('en')) return `${minutes} min read`;
  return `约 ${minutes} 分钟`;
}

export function formatWordCount(
  stats: { cjkChars: number; latinWords: number },
  lang = 'zh-CN',
): string {
  if (lang.startsWith('en')) {
    return `${stats.latinWords.toLocaleString('en-US')} words`;
  }
  const total = stats.cjkChars + stats.latinWords;
  if (total >= 1000) {
    return `${(total / 1000).toFixed(1)}k 字`;
  }
  return `${total} 字`;
}

export function formatDateISO(date: Date): string {
  return date.toISOString().slice(0, 10);
}

export function formatDateCompact(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}.${m}.${d}`;
}

export function formatDateEditorial(date: Date, lang = 'zh-CN'): string {
  if (lang.startsWith('en')) {
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  }
  return `${date.getFullYear()} 年 ${date.getMonth() + 1} 月 ${date.getDate()} 日`;
}

export function formatRevisionDateShort(
  date: Date,
  referenceDate: Date,
  lang = 'zh-CN',
): string {
  const sameYear = date.getFullYear() === referenceDate.getFullYear();
  if (lang.startsWith('en')) {
    return date.toLocaleDateString('en-US', {
      ...(sameYear ? {} : { year: 'numeric' }),
      month: 'short',
      day: 'numeric',
    });
  }
  if (sameYear) {
    return `${date.getMonth() + 1} 月 ${date.getDate()} 日`;
  }
  return formatDateCompact(date);
}

export function sortArticles<T extends ArticleEntry>(entries: T[]): T[] {
  return [...entries].sort((a, b) => {
    const diff = b.data.pubDate.valueOf() - a.data.pubDate.valueOf();
    if (diff !== 0) return diff;
    return a.id.localeCompare(b.id);
  });
}

export function getRelatedArticles<T extends ArticleEntry>(
  current: T,
  all: T[],
  limit = 2,
): T[] {
  const currentTopics = new Set(getArticleTopics(current));
  return sortArticles(all.filter((e) => e.id !== current.id))
    .map((candidate) => {
      const topics = getArticleTopics(candidate);
      const overlap = topics.filter((t) => currentTopics.has(t)).length;
      const sameCategory = candidate.data.category === current.data.category ? 0.5 : 0;
      return { candidate, score: overlap * 2 + sameCategory };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((x) => x.candidate);
}

export function buildCiteKey(entry: ArticleEntry): string {
  if (entry.data.citationKey) return entry.data.citationKey;
  const year = entry.data.pubDate.getFullYear();
  const slugPart = entry.id
    .replace(/[^a-zA-Z0-9]+/g, '')
    .toLowerCase()
    .slice(0, 18);
  return `yang${year}${slugPart || 'article'}`;
}

export function buildBibTeX(entry: ArticleEntry, canonicalUrl: string): string {
  const key = buildCiteKey(entry);
  const year = entry.data.pubDate.getFullYear();
  const month = entry.data.pubDate.toLocaleDateString('en-US', { month: 'short' }).toLowerCase();
  const isEn = entry.data.lang === 'en';
  const sep = isEn ? ': ' : '：';
  const fullTitle = entry.data.subtitle
    ? `${entry.data.title}${sep}${entry.data.subtitle}`
    : entry.data.title;
  const author = entry.data.authors?.length
    ? entry.data.authors.join(' and ')
    : SITE.author.bibtexName;

  const lines = [
    `@article{${key},`,
    `  author  = {${author}},`,
    `  title   = {{${fullTitle}}},`,
    `  journal = {${SITE.author.nameEn} ${SITE.journalName}},`,
    `  year    = {${year}},`,
    `  month   = {${month}},`,
    `  url     = {${canonicalUrl}},`,
  ];
  if (entry.data.doi) {
    lines.push(`  doi     = {${entry.data.doi}},`);
  }
  lines.push(`}`);
  return lines.join('\n');
}

export function buildPlainCitation(entry: ArticleEntry, canonicalUrl: string): string {
  const year = entry.data.pubDate.getFullYear();
  const isEn = entry.data.lang === 'en';
  const sep = isEn ? ': ' : '：';
  const fullTitle = entry.data.subtitle
    ? `${entry.data.title}${sep}${entry.data.subtitle}`
    : entry.data.title;
  const author = entry.data.authors?.length
    ? entry.data.authors.join(', ')
    : isEn
      ? SITE.author.nameEn
      : `${SITE.author.name} (${SITE.author.nameEn})`;
  const doiPart = entry.data.doi ? ` https://doi.org/${entry.data.doi}` : ` ${canonicalUrl}`;
  return `${author} (${year}). ${fullTitle}. ${SITE.author.nameEn} ${SITE.journalName}.${doiPart}`;
}
