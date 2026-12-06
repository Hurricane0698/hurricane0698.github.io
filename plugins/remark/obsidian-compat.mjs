/**
 * Obsidian compatibility remark plugin:
 * 1. Converts `![[附件/file.png]]`, `![[file.png|420]]`, `![[file.png|alt|420]]` embeds
 *    into standard Markdown image nodes referencing `src/assets/attachments/`
 *    so Astro optimizes them via sharp.
 * 2. Pairs standalone image paragraphs followed immediately by an italic caption
 *    (`*图 1｜...*` / `*Figure 1...*`) into semantic `<figure class="article-figure">`.
 * 3. Converts `[[path|Label]]` and `[[Label]]` wikilinks into clean inline references.
 * 4. Converts Obsidian callouts (`> [!note] Title`) into semantic `<aside class="callout">`.
 */
import fs from 'node:fs';
import path from 'node:path';
import { visit } from 'unist-util-visit';

function readPngAspect(filePath) {
  try {
    if (!fs.existsSync(filePath)) return null;
    const buf = Buffer.alloc(24);
    const fd = fs.openSync(filePath, 'r');
    try {
      fs.readSync(fd, buf, 0, 24, 0);
    } finally {
      fs.closeSync(fd);
    }
    // PNG signature check
    if (buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47) {
      const w = buf.readUInt32BE(16);
      const h = buf.readUInt32BE(20);
      return h > 0 ? w / h : null;
    }
    return null;
  } catch {
    return null;
  }
}

const EMBED_RE = /!\[\[([^\]|#]+?)(?:#[^\]|]+)?(?:\|([^\]]+))?\]\]/g;
const WIKILINK_RE = /(?<!!)\[\[([^\]|#]+?)(?:#[^\]|]+)?(?:\|([^\]]+))?\]\]/g;
const CALLOUT_RE = /^\[!([a-zA-Z0-9_-]+)\]([+-])?(?:\s+(.*))?$/;
const SIZE_RE = /^(\d+)(?:x(\d+))?$/;
const CAPTION_HINT_RE = /^(图|表|Figure|Fig\.|Table|封面|来源)/i;

const CALLOUT_TITLES = {
  note: '注记',
  abstract: '摘要',
  summary: '摘要',
  info: '说明',
  tip: '提示',
  important: '要点',
  warning: '注意',
  caution: '警示',
  question: '问题',
  quote: '引文',
  example: '示例',
  theorem: '定理',
  definition: '定义',
  remark: '备注',
};

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function resolveAttachmentUrl(rawTarget) {
  const normalized = rawTarget.trim().replace(/\\/g, '/').replace(/^\.\//, '');
  const baseName = normalized.startsWith('附件/')
    ? normalized.slice('附件/'.length)
    : path.basename(normalized);
  // Keep UTF-8 characters intact for Astro's local asset resolver; encode only spaces
  return `../../assets/attachments/${baseName.replace(/ /g, '%20')}`;
}

function parseEmbedToken(inner) {
  const parts = inner.split('|').map((s) => s.trim()).filter(Boolean);
  const target = (parts[0] || '').split('#')[0].trim();
  const fallbackAlt = path.basename(target, path.extname(target));

  let widthPx = null;
  let alt = fallbackAlt;

  if (parts.length === 2) {
    const sizeMatch = SIZE_RE.exec(parts[1]);
    if (sizeMatch) {
      widthPx = Number(sizeMatch[1]);
    } else {
      alt = parts[1];
    }
  } else if (parts.length >= 3) {
    const lastSize = SIZE_RE.exec(parts[parts.length - 1]);
    if (lastSize) {
      widthPx = Number(lastSize[1]);
      alt = parts.slice(1, -1).join(' | ');
    } else {
      alt = parts.slice(1).join(' | ');
    }
  }

  const node = {
    type: 'image',
    url: resolveAttachmentUrl(target),
    alt,
    title: null,
  };

  if (widthPx && Number.isFinite(widthPx) && widthPx > 0) {
    node.data = {
      hProperties: {
        style: `max-width: min(${widthPx}px, 100%);`,
        'data-obs-width': String(widthPx),
      },
    };
  }
  return node;
}

function splitInlineTokens(value) {
  const nodes = [];
  const combined = new RegExp(`(${EMBED_RE.source}|${WIKILINK_RE.source})`, 'g');
  let lastIndex = 0;
  let match;

  while ((match = combined.exec(value)) !== null) {
    if (match.index > lastIndex) {
      nodes.push({ type: 'text', value: value.slice(lastIndex, match.index) });
    }
    const token = match[0];
    if (token.startsWith('![[')) {
      nodes.push(parseEmbedToken(token.slice(3, -2)));
    } else {
      const inner = token.slice(2, -2);
      const [rawPath, rawLabel] = inner.split('|');
      const target = (rawPath || '').split('#')[0].trim();
      const label = (rawLabel || path.basename(target)).trim();
      nodes.push({
        type: 'html',
        value: `<span class="wiki-ref" title="${escapeHtml(target)}">${escapeHtml(label)}</span>`,
      });
    }
    lastIndex = combined.lastIndex;
  }

  if (lastIndex < value.length) {
    nodes.push({ type: 'text', value: value.slice(lastIndex) });
  }
  return nodes;
}

function extractText(node) {
  if (!node) return '';
  if (typeof node.value === 'string') return node.value;
  if (Array.isArray(node.children)) return node.children.map(extractText).join('');
  return '';
}

function isStandaloneImageParagraph(node) {
  if (!node || node.type !== 'paragraph' || !Array.isArray(node.children)) return false;
  const meaningful = node.children.filter(
    (c) => !(c.type === 'text' && !c.value.trim()),
  );
  return meaningful.length === 1 && meaningful[0].type === 'image';
}

function isItalicCaptionParagraph(node) {
  if (!node || node.type !== 'paragraph' || !Array.isArray(node.children)) return false;
  const meaningful = node.children.filter(
    (c) => !(c.type === 'text' && !c.value.trim()),
  );
  if (meaningful.length !== 1 || meaningful[0].type !== 'emphasis') return false;
  const txt = extractText(meaningful[0]).trim();
  return CAPTION_HINT_RE.test(txt);
}

export default function remarkObsidianCompat() {
  return (tree) => {
    // 1. Expand inline ![[...]] embeds and [[...]] wikilinks inside text nodes
    visit(tree, 'text', (node, index, parent) => {
      if (!parent || typeof index !== 'number') return;
      if (parent.type === 'code' || parent.type === 'inlineCode' || parent.type === 'link') return;
      if (!node.value || !node.value.includes('[[')) return;

      const replacement = splitInlineTokens(node.value);
      if (replacement.length === 1 && replacement[0].type === 'text') return;
      parent.children.splice(index, 1, ...replacement);
      return index + replacement.length;
    });

    // 2. Pair standalone image paragraph + italic `*图 N｜...*` paragraph into semantic <figure>
    if (Array.isArray(tree.children)) {
      const next = [];
      for (let i = 0; i < tree.children.length; i++) {
        const cur = tree.children[i];
        const following = tree.children[i + 1];
        if (isStandaloneImageParagraph(cur) && isItalicCaptionParagraph(following)) {
          const imgNode = cur.children.find((c) => c.type === 'image');
          const emNode = following.children.find((c) => c.type === 'emphasis');
          const captionText = extractText(emNode).trim();
          const hasCustomWidth = Boolean(imgNode.data?.hProperties?.['data-obs-width']);
          const localAssetPath = imgNode?.url?.startsWith('../../assets/attachments/')
            ? path.resolve(
                process.cwd(),
                'src/assets/attachments',
                decodeURIComponent(imgNode.url.slice('../../assets/attachments/'.length)),
              )
            : null;
          const aspect = localAssetPath ? readPngAspect(localAssetPath) : null;
          const isWide = !hasCustomWidth && aspect !== null && aspect >= 2.2;
          // Use figure caption as improved alt text when current alt is just filename
          if (imgNode && captionText && (!imgNode.alt || imgNode.alt.includes('学习何以可能-'))) {
            imgNode.alt = captionText.split('。')[0];
          }
          next.push({
            type: 'paragraph',
            data: {
              hName: 'figure',
              hProperties: {
                className: [
                  'article-figure',
                  hasCustomWidth
                    ? 'article-figure--constrained'
                    : isWide
                      ? 'article-figure--wide'
                      : 'article-figure--auto',
                ],
                'data-zoomable-figure': 'true',
              },
            },
            children: [
              {
                type: 'paragraph',
                data: {
                  hName: 'div',
                  hProperties: { className: ['article-figure__surface'] },
                },
                children: [imgNode],
              },
              {
                type: 'paragraph',
                data: {
                  hName: 'figcaption',
                  hProperties: {},
                },
                children: emNode.children,
              },
            ],
          });
          i += 1; // consumed caption
          continue;
        }
        next.push(cur);
      }
      tree.children = next;
    }

    // 3. Transform Obsidian callouts in blockquotes
    visit(tree, 'blockquote', (node) => {
      const first = node.children?.[0];
      if (!first || first.type !== 'paragraph' || !first.children?.length) return;
      const firstChild = first.children[0];
      if (!firstChild || firstChild.type !== 'text') return;

      const lines = firstChild.value.split('\n');
      const m = CALLOUT_RE.exec(lines[0].trim());
      if (!m) return;

      const rawType = m[1].toLowerCase();
      const customTitle = (m[3] || '').trim();
      const title = customTitle || CALLOUT_TITLES[rawType] || rawType.toUpperCase();

      if (lines.length > 1) {
        firstChild.value = lines.slice(1).join('\n').replace(/^\s+/, '');
      } else {
        first.children.shift();
        if (first.children[0]?.type === 'break') first.children.shift();
      }
      if (first.children.length === 0) {
        node.children.shift();
      }

      node.children.unshift({
        type: 'paragraph',
        data: {
          hName: 'div',
          hProperties: { className: ['callout-title'] },
        },
        children: [{ type: 'text', value: title }],
      });
      node.data = {
        ...node.data,
        hName: 'aside',
        hProperties: {
          className: ['callout', `callout--${rawType}`],
          'data-callout': rawType,
        },
      };
    });
  };
}
