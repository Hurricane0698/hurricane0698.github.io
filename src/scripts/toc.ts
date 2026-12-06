/**
 * Table of contents ("line" rail + slim sticky topbar drawer) & heading anchors.
 * Adapted from Thibaud Frere's `research-article-template` (CC-BY-4.0):
 * https://github.com/tfrere/research-article-template
 * Extended with:
 * - Bilingual CJK + Latin reading-time estimation
 * - Unicode-safe heading slugs
 * - Multi-part monograph dividers (`h2.part-heading[data-part="true"]`)
 */

type Head = {
  el: HTMLElement;
  id: string;
  level: 2 | 3;
  isPart: boolean;
  kicker: string;
  label: string;
  top: number;
};

type Section = Head & {
  subs: Head[];
  start: number;
  end: number;
};

const OUTLINE_SKIP = '.sr-only, .footnotes, .lab-figure, [data-no-toc], footer';

const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const docTop = (el: Element) => el.getBoundingClientRect().top + window.scrollY;
const prefersReducedMotion = () =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function slugifyUnicode(s: string): string {
  return (
    s
      .normalize('NFKC')
      .toLowerCase()
      .replace(/[^\p{L}\p{N}\s-]/gu, '')
      .trim()
      .replace(/[\s-]+/g, '-') || 'section'
  );
}

function headingLabel(h: HTMLElement): string {
  const clone = h.cloneNode(true) as HTMLElement;
  clone
    .querySelectorAll('.h-anchor, .katex-mathml, .part-kicker')
    .forEach((n) => n.remove());
  return (clone.textContent || '').replace(/\s+/g, ' ').trim();
}

function getArticleHeadings(root: HTMLElement, selector = 'h2, h3'): HTMLElement[] {
  const used = new Set(Array.from(document.querySelectorAll('[id]'), (el) => el.id));
  return Array.from(root.querySelectorAll<HTMLElement>(selector))
    .filter((h) => !h.closest(OUTLINE_SKIP))
    .map((h) => {
      if (!h.id) {
        const base = slugifyUnicode(headingLabel(h));
        let id = base;
        let n = 1;
        while (used.has(id)) id = `${base}-${n++}`;
        h.id = id;
        used.add(id);
      }
      return h;
    });
}

function onLayoutChange(main: HTMLElement, cb: () => void) {
  let raf = 0;
  const run = () => {
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(cb);
  };
  window.addEventListener('resize', run, { passive: true });
  window.addEventListener('load', run, { once: true });
  document.fonts?.ready.then(run);
  if ('ResizeObserver' in window) {
    new ResizeObserver(run).observe(main);
  }
  run();
}

function formatMeta(overall: number, totalMins: number, isEn: boolean, atTop: boolean): string {
  if (overall >= 0.99) return isEn ? 'Finished' : '已读完';
  if (atTop) return isEn ? `${totalMins} min read` : `约 ${totalMins} 分钟`;
  const left = Math.max(1, Math.ceil(totalMins * (1 - overall)));
  return isEn ? `${left} min left` : `剩余 ${left} 分钟`;
}

export function initHeadingAnchors() {
  const main = document.querySelector<HTMLElement>('[data-article-prose]');
  if (!main) return;

  main.addEventListener('click', async (e) => {
    const anchor = (e.target as Element | null)?.closest?.<HTMLAnchorElement>('a.h-anchor');
    const heading = anchor?.parentElement;
    if (!anchor || !heading?.id) return;

    e.preventDefault();
    const url = `${location.origin}${location.pathname}#${heading.id}`;
    history.replaceState(null, '', `#${heading.id}`);
    heading.scrollIntoView({
      behavior: prefersReducedMotion() ? 'auto' : 'smooth',
      block: 'start',
    });

    try {
      await navigator.clipboard.writeText(url);
      anchor.classList.remove('is-copied');
      void anchor.offsetWidth;
      anchor.classList.add('is-copied');
      clearTimeout(Number(anchor.dataset.copiedTimer));
      anchor.dataset.copiedTimer = String(
        window.setTimeout(() => anchor.classList.remove('is-copied'), 1400),
      );
    } catch {
      // Clipboard unavailable; URL hash was already updated.
    }
  });
}

export function initToc() {
  const nav = document.getElementById('toc');
  const main = document.querySelector<HTMLElement>('[data-article-prose]');
  if (!nav || !main) return;

  const root = document.documentElement;
  const lang = main.getAttribute('lang') || 'zh-CN';
  const isEn = lang.startsWith('en');
  const totalMins = Math.max(1, Number(nav.dataset.readingMinutes || '5'));

  const listHost = nav.querySelector<HTMLElement>('[data-toc-list]');
  const topbar = document.querySelector<HTMLElement>('[data-toc-topbar]');
  const openBtn = topbar?.querySelector<HTMLButtonElement>('[data-toc-open]') ?? null;
  const closeBtn = nav.querySelector<HTMLButtonElement>('[data-toc-close]') ?? null;
  const backdrop = document.querySelector<HTMLElement>('[data-toc-backdrop]');

  const rawHeads = getArticleHeadings(main, 'h2, h3');
  const heads: Head[] = rawHeads.map((el) => ({
    el,
    id: el.id,
    level: el.tagName === 'H2' ? 2 : 3,
    isPart: el.dataset.part === 'true',
    kicker: el.dataset.partKicker || '',
    label: headingLabel(el),
    top: 0,
  }));

  const hasNonPartH2 = heads.some((h) => h.level === 2 && !h.isPart);
  const topLevel = hasNonPartH2 ? 2 : 3;

  const items: Array<{ kind: 'part'; head: Head } | { kind: 'sec'; sec: Section; idx: number }> = [];
  const secs: Section[] = [];

  for (const h of heads) {
    if (h.isPart) {
      items.push({ kind: 'part', head: h });
    } else if (h.level === topLevel) {
      const sec: Section = Object.assign(h, { subs: [], start: 0, end: 0 });
      items.push({ kind: 'sec', sec, idx: secs.length });
      secs.push(sec);
    } else if (secs.length > 0) {
      secs[secs.length - 1].subs.push(h);
    }
  }

  // Also include appendix references in TOC if present
  const refSection = document.getElementById('references');
  if (refSection) {
    const refHead: Head = {
      el: refSection,
      id: 'references',
      level: 2,
      isPart: false,
      kicker: '',
      label: isEn ? 'References' : '参考资料',
      top: 0,
    };
    const sec: Section = Object.assign(refHead, { subs: [], start: 0, end: 0 });
    heads.push(refHead);
    items.push({ kind: 'sec', sec, idx: secs.length });
    secs.push(sec);
  }

  if (secs.length < 2 || !listHost) {
    nav.hidden = true;
    if (topbar) topbar.hidden = true;
    return;
  }

  listHost.innerHTML = items
    .map((item) => {
      if (item.kind === 'part') {
        const display = item.head.kicker || item.head.label;
        return `<li class="toc-part"><a href="#${esc(item.head.id)}" title="${esc(item.head.label)}">${esc(display)}</a></li>`;
      }
      const { sec, idx } = item;
      const subHtml =
        sec.subs.length > 0
          ? `<div class="toc-sub"><ol>${sec.subs
              .map((h) => `<li><a href="#${esc(h.id)}">${esc(h.label)}</a></li>`)
              .join('')}</ol></div>`
          : '';
      return `<li class="toc-sec" data-sec="${idx}"><a href="#${esc(sec.id)}">${esc(sec.label)}</a>${subHtml}</li>`;
    })
    .join('');

  const list = nav.querySelector<HTMLElement>('.toc-list');
  const scroller = nav.querySelector<HTMLElement>('[data-toc-scroll]');
  const indicator = nav.querySelector<HTMLElement>('.toc-indicator');
  const fill = nav.querySelector<HTMLElement>('.toc-fill');
  const metaEls = document.querySelectorAll<HTMLElement>('[data-toc-meta]');
  const crumbEl = topbar?.querySelector<HTMLElement>('[data-toc-crumb]');
  const progressEl = topbar?.querySelector<HTMLElement>('[data-toc-progress]');
  const trackableHeads = heads.filter((h) => !h.isPart);

  const state = {
    active: null as Head | null,
    si: 0,
    lock: null as { id: string; until: number } | null,
    collapsed: false,
    start: 0,
    end: 0,
  };

  function measure() {
    const appendix = document.querySelector<HTMLElement>('.article-appendix');
    const mainTop = docTop(main!);
    const mainBottom = appendix
      ? docTop(appendix) + appendix.offsetHeight
      : mainTop + main!.offsetHeight;
    heads.forEach((h) => (h.top = docTop(h.el)));
    secs.forEach((s, i) => {
      s.start = s.top;
      s.end = secs[i + 1] ? secs[i + 1].top : mainBottom;
    });
    state.start = mainTop;
    state.end = mainBottom;
  }

  function readPos() {
    const vh = window.innerHeight;
    const left = root.scrollHeight - vh - window.scrollY;
    let line = Math.min(vh * 0.28, 220);
    if (left < vh * 0.55) {
      line += (vh * 0.55 - 16) * (1 - Math.max(0, left) / (vh * 0.55));
    }
    return window.scrollY + line;
  }

  function positionLine(fractions: number[]) {
    const activeLink = nav!.querySelector<HTMLElement>('a[aria-current="true"]');
    const secLi = list?.querySelector<HTMLElement>(`.toc-sec[data-sec="${state.si}"]`);
    if (!list || !activeLink || !secLi || !indicator || !fill) return;
    const lr = list.getBoundingClientRect();
    const ar = activeLink.getBoundingClientRect();
    const sr = secLi.getBoundingClientRect();
    if (lr.height === 0) return;

    indicator.style.transform = `translateY(${(ar.top - lr.top).toFixed(1)}px)`;
    indicator.style.height = `${Math.max(14, ar.height).toFixed(1)}px`;
    const frac = fractions[state.si] ?? 0;
    fill.style.height = `${Math.max(0, sr.top - lr.top + frac * sr.height).toFixed(1)}px`;
    if (!nav!.classList.contains('is-ready')) {
      requestAnimationFrame(() => nav!.classList.add('is-ready'));
    }
  }

  function keepInView() {
    const a = nav!.querySelector<HTMLElement>('a[aria-current="true"]');
    if (!scroller || !a || scroller.scrollHeight <= scroller.clientHeight + 2) return;
    const sr = scroller.getBoundingClientRect();
    const ar = a.getBoundingClientRect();
    if (ar.top < sr.top + 28 || ar.bottom > sr.bottom - 28) {
      scroller.scrollTo({
        top: scroller.scrollTop + (ar.top - sr.top) - sr.height / 2 + ar.height / 2,
        behavior: prefersReducedMotion() ? 'auto' : 'smooth',
      });
    }
  }

  let lineAnim = 0;

  function update(force = false) {
    const pos = readPos();
    let active = trackableHeads[0] || secs[0];
    for (const h of trackableHeads) {
      if (h.top <= pos + 2) active = h;
    }
    if (state.lock) {
      if (performance.now() < state.lock.until) {
        active = heads.find((h) => h.id === state.lock!.id) || active;
      } else {
        state.lock = null;
      }
    }

    let si = 0;
    secs.forEach((s, i) => {
      if (s.top <= active.top + 2) si = i;
    });

    const fractions = secs.map((s) =>
      s.end > s.start ? clamp01((pos - s.start) / (s.end - s.start)) : 0,
    );
    const overall =
      state.end > state.start ? clamp01((pos - state.start) / (state.end - state.start)) : 0;
    const changed = force || active !== state.active;
    state.active = active;
    state.si = si;

    if (changed) {
      nav!.querySelectorAll('a[aria-current]').forEach((a) => a.removeAttribute('aria-current'));
      nav!
        .querySelectorAll(`a[href="#${CSS.escape(active.id)}"]`)
        .forEach((a) => a.setAttribute('aria-current', 'true'));
    }

    const meta = formatMeta(overall, totalMins, isEn, pos <= secs[0].start + 4);
    metaEls.forEach((m) => (m.textContent = meta));

    nav!.querySelectorAll<HTMLElement>('.toc-sec').forEach((li, i) => {
      li.classList.toggle('is-active', i === si);
      li.classList.toggle('is-open', i === si);
      li.classList.toggle('is-read', i < si);
    });

    positionLine(fractions);
    if (changed && !prefersReducedMotion()) {
      cancelAnimationFrame(lineAnim);
      const t0 = performance.now();
      const step = () => {
        positionLine(fractions);
        if (performance.now() - t0 < 260) lineAnim = requestAnimationFrame(step);
      };
      lineAnim = requestAnimationFrame(step);
    }

    if (crumbEl) {
      crumbEl.textContent =
        active.level !== secs[si].level && !active.isPart
          ? `${secs[si].label} · ${active.label}`
          : secs[si].label;
    }
    if (progressEl) progressEl.style.transform = `scaleX(${overall.toFixed(4)})`;

    const started = main!.getBoundingClientRect().top < 96;
    root.classList.toggle('toc-topbar-visible', state.collapsed && started);

    const stickyTop = parseFloat(getComputedStyle(nav!).top) || 0;
    nav!.classList.toggle(
      'is-stuck',
      !state.collapsed && nav!.getBoundingClientRect().top <= stickyTop + 1,
    );

    if (changed) keepInView();
  }

  function refresh() {
    if (!root.classList.contains('toc-open')) {
      state.collapsed = getComputedStyle(nav!).display === 'none';
    }
    measure();
    update(true);
  }

  function openDrawer() {
    root.classList.add('toc-open');
    openBtn?.setAttribute('aria-expanded', 'true');
    requestAnimationFrame(() => {
      update(true);
      (
        nav!.querySelector<HTMLElement>('a[aria-current="true"]') ||
        nav!.querySelector<HTMLElement>('a')
      )?.focus({ preventScroll: true });
    });
  }

  function closeDrawer() {
    if (!root.classList.contains('toc-open')) return;
    root.classList.remove('toc-open');
    openBtn?.setAttribute('aria-expanded', 'false');
    openBtn?.focus({ preventScroll: true });
  }

  openBtn?.addEventListener('click', openDrawer);
  closeBtn?.addEventListener('click', closeDrawer);
  backdrop?.addEventListener('click', closeDrawer);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeDrawer();
  });

  nav.addEventListener('click', (e) => {
    const a = (e.target as Element | null)?.closest?.('a[href^="#"]');
    if (!a) return;
    const id = decodeURIComponent(a.getAttribute('href')!.slice(1));
    const target = document.getElementById(id);
    if (!target) return;
    state.lock = { id, until: performance.now() + 1200 };
    if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
    if (root.classList.contains('toc-open')) {
      root.classList.remove('toc-open');
      openBtn?.setAttribute('aria-expanded', 'false');
    }
    update(true);
  });

  nav.addEventListener('keydown', (e) => {
    if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(e.key)) return;
    const links = [...nav.querySelectorAll<HTMLElement>('a[href^="#"]')].filter(
      (a) => a.offsetParent !== null && getComputedStyle(a).visibility !== 'hidden',
    );
    const i = links.indexOf(document.activeElement as HTMLElement);
    const j =
      e.key === 'Home'
        ? 0
        : e.key === 'End'
          ? links.length - 1
          : Math.max(0, Math.min(links.length - 1, i + (e.key === 'ArrowDown' ? 1 : -1)));
    links[j]?.focus();
    e.preventDefault();
  });

  ['wheel', 'touchstart'].forEach((ev) =>
    window.addEventListener(ev, () => (state.lock = null), { passive: true }),
  );

  let raf = 0;
  window.addEventListener(
    'scroll',
    () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => update());
    },
    { passive: true },
  );

  onLayoutChange(main, refresh);
}

initHeadingAnchors();
initToc();
