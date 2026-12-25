/**
 * Site-wide identity, author metadata, navigation, and URL helpers.
 */

export const SITE = {
  title: 'Junfeng Yang',
  journalName: 'Research Journal',
  fullTitle: '杨俊峰 · Research Journal',
  description:
    '杨俊峰（Junfeng Yang）的个人研究日志——记录关于人工智能理论、数据与结构学习、语言模型系统、对齐与人文思辨的长文与笔记。',
  tagline: '关于人工智能研究、结构学习、语言模型系统与技术人文的长期笔记。',
  taglineEn:
    'Notes and long-form essays on artificial intelligence, data-centric learning, language model systems, and alignment.',
  defaultLang: 'zh-CN',
  author: {
    name: '杨俊峰',
    nameEn: 'Junfeng Yang',
    bibtexName: 'Yang, Junfeng',
    handle: 'xyuan_issac',
    affiliation: '哈尔滨工业大学',
    affiliationEn: 'Harbin Institute of Technology',
    location: 'Harbin, China',
    email: '2025211813@stu.hit.edu.cn',
    github: 'https://github.com/Hurricane0698',
    x: 'https://x.com/Isaac_X_YUAN',
    xiaohongshu: 'https://xhslink.com/o/6RAXJRNvzkj',
    linuxdo: 'https://linux.do/u/xyuan_issac/summary',
    wechat: 'kmar359',
  },
  defaultLicense: {
    name: 'CC BY 4.0',
    fullName: 'Creative Commons Attribution 4.0 International',
    url: 'https://creativecommons.org/licenses/by/4.0/',
  },
  nav: [
    { label: '文章', labelEn: 'Articles', href: '/articles/' },
    { label: '主题', labelEn: 'Topics', href: '/topics/' },
    { label: '关于', labelEn: 'About', href: '/about/' },
  ],
} as const;

/**
 * Prefix an internal route with Astro's configured `BASE_URL` so GitHub Pages
 * subpath deployments (e.g. `username.github.io/repo/`) work reliably.
 */
export function withBase(path: string): string {
  const base = (import.meta.env.BASE_URL || '/').replace(/\/+$/, '');
  const clean = path.startsWith('/') ? path : `/${path}`;
  return `${base}${clean}`;
}
