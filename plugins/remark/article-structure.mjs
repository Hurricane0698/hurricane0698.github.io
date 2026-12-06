/**
 * Article structure remark plugin:
 * 1. Converts fenced ```mermaid blocks into static `<div class="mermaid-figure"><pre class="mermaid">`
 *    containers before Shiki runs, so Mermaid renders strictly on demand on pages that use it.
 * 2. Normalizes Obsidian body H1 headings so every article page has strictly ONE `<h1>` (the hero title):
 *    - Drops a leading `# Title` if it duplicates the frontmatter title.
 *    - Recognizes `# Part I · Title` / `# 第一部分 · Title` part dividers and turns them into
 *      `<h2 class="part-heading" data-part="true">` with structured kicker + title spans.
 *    - Shifts remaining body headings down by 1 level if raw H1 section headings remain.
 */
import { visit } from 'unist-util-visit';

const PART_RE = /^(Part\s+[IVX0-9]+|第[一二三四五六七八九十0-9]+[部分篇卷])\s*[·•：:—–-]\s*(.+)$/i;

function extractPlainText(node) {
  if (!node) return '';
  if (typeof node.value === 'string') return node.value;
  if (Array.isArray(node.children)) return node.children.map(extractPlainText).join('');
  return '';
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function normalizeTitleCompare(str) {
  return String(str || '')
    .toLowerCase()
    .replace(/[\s：:？?！!，,。.·—–-]/g, '');
}

export default function remarkArticleStructure() {
  return (tree, file) => {
    const fm = file?.data?.astro?.frontmatter || {};
    const fmTitle = normalizeTitleCompare(fm.title);

    // 1. Convert ```mermaid code blocks before Shiki syntax highlighting
    visit(tree, 'code', (node, index, parent) => {
      if (!parent || typeof index !== 'number') return;
      if (String(node.lang || '').toLowerCase() !== 'mermaid') return;
      const meta = String(node.meta || '').trim();
      const captionMatch = meta.match(/caption="([^"]+)"/);
      const caption = captionMatch ? captionMatch[1] : '';
      const figCaption = caption
        ? `<figcaption>${escapeHtml(caption)}</figcaption>`
        : '';
      parent.children[index] = {
        type: 'html',
        value: `<figure class="mermaid-figure" data-mermaid-figure><pre class="mermaid">${escapeHtml(node.value)}</pre>${figCaption}</figure>`,
      };
    });

    // 2. Drop leading duplicate `# Title` if present as first element
    if (tree.children.length > 0) {
      const first = tree.children[0];
      if (first.type === 'heading' && first.depth === 1) {
        const headingText = normalizeTitleCompare(extractPlainText(first));
        if (fmTitle && (headingText === fmTitle || headingText.startsWith(fmTitle))) {
          tree.children.shift();
        }
      }
    }

    // 3. Inspect remaining depth-1 headings
    const bodyH1s = [];
    visit(tree, 'heading', (node) => {
      if (node.depth === 1) bodyH1s.push(node);
    });

    if (bodyH1s.length === 0) return;

    const allParts = bodyH1s.every((h) => PART_RE.test(extractPlainText(h).trim()));

    if (allParts) {
      for (const h of bodyH1s) {
        const text = extractPlainText(h).trim();
        const m = PART_RE.exec(text);
        if (!m) continue;
        const kicker = m[1].trim();
        const title = m[2].trim();
        h.depth = 2;
        h.data = {
          ...h.data,
          hProperties: {
            ...(h.data?.hProperties || {}),
            className: ['part-heading'],
            'data-part': 'true',
            'data-part-kicker': kicker,
          },
        };
        h.children = [
          {
            type: 'html',
            value: `<span class="part-kicker">${escapeHtml(kicker)}</span>`,
          },
          {
            type: 'text',
            value: title,
          },
        ];
      }
    } else {
      // Shift every heading down one level (h1->h2, h2->h3, ...) so there is only one <h1>
      visit(tree, 'heading', (node) => {
        node.depth = Math.min(6, node.depth + 1);
      });
    }
  };
}
