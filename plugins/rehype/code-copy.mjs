/**
 * Minimal rehype plugin to wrap multi-line code blocks with a copy button.
 * Adapted from Thibaud Frere's `research-article-template` (CC-BY-4.0):
 * https://github.com/tfrere/research-article-template
 */
export default function rehypeCodeCopy() {
  return (tree) => {
    const visit = (node, parent) => {
      if (!node || typeof node !== 'object') return;
      const children = Array.isArray(node.children) ? node.children : [];

      if (node.tagName === 'pre' && children.some((c) => c.tagName === 'code')) {
        const classes = Array.isArray(node.properties?.className)
          ? node.properties.className.map(String)
          : [];
        if (classes.includes('mermaid')) return;

        const code = children.find((c) => c.tagName === 'code');
        const extractText = (n) => {
          if (!n) return '';
          if (n.type === 'text') return String(n.value || '');
          const kids = Array.isArray(n.children) ? n.children : [];
          return kids.map(extractText).join('');
        };
        const raw = extractText(code);
        const nonEmptyLines = raw ? raw.split('\n').filter((line) => /\S/.test(line)).length : 0;
        const isSingleLine = nonEmptyLines <= 1 || raw.trim().length < 6;

        const lang =
          node.properties?.dataLanguage ||
          node.properties?.['data-language'] ||
          '';

        const headerChildren = [];
        if (lang && lang !== 'plaintext' && lang !== 'text') {
          headerChildren.push({
            type: 'element',
            tagName: 'span',
            properties: { className: ['code-lang'] },
            children: [{ type: 'text', value: String(lang) }],
          });
        }
        if (!isSingleLine) {
          headerChildren.push({
            type: 'element',
            tagName: 'button',
            properties: {
              className: ['code-copy'],
              type: 'button',
              'aria-label': '复制代码',
            },
            children: [{ type: 'text', value: 'Copy' }],
          });
        }

        const wrapper = {
          type: 'element',
          tagName: 'div',
          properties: {
            className: ['code-card'].concat(isSingleLine ? ['no-copy'] : []),
          },
          children:
            headerChildren.length > 0
              ? [
                  {
                    type: 'element',
                    tagName: 'div',
                    properties: { className: ['code-card__bar'] },
                    children: headerChildren,
                  },
                  node,
                ]
              : [node],
        };

        if (parent && Array.isArray(parent.children)) {
          const idx = parent.children.indexOf(node);
          if (idx !== -1) parent.children[idx] = wrapper;
        }
        return;
      }

      children.forEach((c) => visit(c, node));
    };

    visit(tree, null);
  };
}
