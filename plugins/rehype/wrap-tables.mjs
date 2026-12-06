/**
 * Wrap bare `<table>` elements in a `<div class="table-scroll">` container
 * so wide academic tables scroll smoothly on narrow screens.
 * Adapted from Thibaud Frere's `research-article-template` (CC-BY-4.0):
 * https://github.com/tfrere/research-article-template
 */
export default function rehypeWrapTables() {
  return (tree) => {
    const isElement = (n) => n && typeof n === 'object' && n.type === 'element';
    const getChildren = (n) => (Array.isArray(n?.children) ? n.children : []);
    const hasClass = (el, name) => {
      const cls = el?.properties?.className;
      const arr = Array.isArray(cls) ? cls : cls != null ? [cls] : [];
      return arr.map(String).includes(name);
    };

    const walk = (node, parent) => {
      if (!node || typeof node !== 'object') return;
      if (isElement(node) && node.tagName === 'table') {
        if (parent && Array.isArray(parent.children) && !(parent.tagName === 'div' && hasClass(parent, 'table-scroll'))) {
          const idx = parent.children.indexOf(node);
          if (idx >= 0) {
            parent.children.splice(idx, 1, {
              type: 'element',
              tagName: 'div',
              properties: { className: ['table-scroll'] },
              children: [node],
            });
          }
        }
        return;
      }
      for (const child of [...getChildren(node)]) {
        walk(child, node);
      }
    };

    walk(tree, null);
  };
}
