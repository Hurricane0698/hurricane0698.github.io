/**
 * On-demand Mermaid diagram renderer.
 * Imported ONLY by pages whose Markdown body contains a ```mermaid block,
 * keeping regular prose articles free of Mermaid client JS.
 *
 * Renders sequentially via `mermaid.render()` with unique per-diagram IDs and
 * `htmlLabels: false` (pure SVG `<text>` instead of `<foreignObject>`), which
 * prevents Chromium's multi-page Print-to-PDF compositor bug where `<foreignObject>`
 * layers from one diagram jump onto another diagram's page.
 */
import mermaid from 'mermaid';

async function renderMermaidDiagrams() {
  const blocks = Array.from(document.querySelectorAll<HTMLElement>('pre.mermaid'));
  if (blocks.length === 0) return;

  mermaid.initialize({
    startOnLoad: false,
    securityLevel: 'strict',
    theme: 'base',
    htmlLabels: false,
    fontFamily:
      "'Inter Variable', 'Inter', 'Noto Sans SC', 'PingFang SC', 'Hiragino Sans GB', -apple-system, sans-serif",
    flowchart: {
      curve: 'basis',
      padding: 18,
      nodeSpacing: 34,
      rankSpacing: 46,
      subGraphTitleMargin: { top: 8, bottom: 10 },
      htmlLabels: false,
      useMaxWidth: true,
      wrappingWidth: 260,
    },
    themeVariables: {
      background: '#f5f4ed',
      primaryColor: '#ebe8de',
      primaryTextColor: '#141413',
      primaryBorderColor: '#6d6a5c',
      secondaryColor: '#e9eef3',
      secondaryTextColor: '#141413',
      secondaryBorderColor: '#1f3a5c',
      tertiaryColor: '#f5f4ed',
      tertiaryTextColor: '#141413',
      tertiaryBorderColor: '#c8c5b8',
      lineColor: '#5e5d59',
      textColor: '#141413',
      edgeLabelBackground: '#f5f4ed',
      clusterBkg: '#faf9f5',
      clusterBorder: '#c8c5b8',
      titleColor: '#141413',
      fontSize: '13.5px',
    },
  });

  // Render strictly sequentially with distinct root IDs so markers/clipPaths/nodes never collide
  for (let i = 0; i < blocks.length; i++) {
    const pre = blocks[i];
    const source = (pre.textContent || '').trim();
    if (!source) continue;

    try {
      const renderId = `rj-mermaid-${i + 1}-${Date.now().toString(36)}`;
      const { svg, bindFunctions } = await mermaid.render(renderId, source);
      const host = document.createElement('div');
      host.className = 'mermaid-svg-wrap';
      host.innerHTML = svg;

      const svgEl = host.querySelector('svg');
      if (svgEl) {
        svgEl.removeAttribute('height');
        svgEl.style.maxWidth = '100%';
        svgEl.style.height = 'auto';
        svgEl.setAttribute('role', 'img');
      }

      pre.replaceWith(host);
      bindFunctions?.(host);
    } catch (err) {
      console.error(`[mermaid] Failed to render diagram #${i + 1}:`, err);
    }
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', renderMermaidDiagrams, { once: true });
} else {
  renderMermaidDiagrams();
}
