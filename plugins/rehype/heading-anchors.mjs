/**
 * Options for `rehype-autolink-headings`: appends a quiet link anchor icon on h2–h4.
 * Adapted from Thibaud Frere's `research-article-template` (CC-BY-4.0):
 * https://github.com/tfrere/research-article-template
 */
const path = (d) => ({ type: 'element', tagName: 'path', properties: { d }, children: [] });

const linkIcon = {
  type: 'element',
  tagName: 'svg',
  properties: {
    viewBox: '0 0 16 16',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: '1.5',
    strokeLinecap: 'round',
    ariaHidden: 'true',
    focusable: 'false',
  },
  children: [
    path('M6.8 9.2a2.8 2.8 0 0 0 4 0l2.2-2.2a2.8 2.8 0 0 0-4-4l-.9.9'),
    path('M9.2 6.8a2.8 2.8 0 0 0-4 0L3 9a2.8 2.8 0 0 0 4 4l.9-.9'),
  ],
};

export const headingAnchorOptions = {
  behavior: 'append',
  test: (node) => {
    if (!['h2', 'h3', 'h4'].includes(node.tagName)) return false;
    const cls = node.properties?.className;
    const arr = Array.isArray(cls) ? cls : cls ? [cls] : [];
    return !arr.includes('part-heading');
  },
  properties: {
    className: ['h-anchor'],
    ariaLabel: '复制本节链接',
  },
  content: linkIcon,
};
