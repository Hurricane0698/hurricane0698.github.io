/**
 * Lightweight article utilities (~1.5 KB):
 * - Code block copy button (`.code-copy`)
 * - BibTeX / plain citation / share URL copy actions
 * - Transformer Circuits-inspired hover/focus citation popovers (`.cite-ref`)
 */

interface RefRecord {
  id: number;
  authors: string;
  title: string;
  venue?: string;
  year?: number | string;
  url?: string;
  doi?: string;
}

const esc = (s: string) =>
  String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

async function copyString(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    let ok = false;
    try {
      ok = document.execCommand('copy');
    } catch {
      ok = false;
    }
    ta.remove();
    return ok;
  }
}

function flashButton(btn: HTMLElement, successLabel: string) {
  const original = btn.dataset.origLabel || btn.textContent || '';
  btn.dataset.origLabel = original;
  btn.textContent = successLabel;
  btn.classList.add('is-copied');
  clearTimeout(Number(btn.dataset.timer));
  btn.dataset.timer = String(
    window.setTimeout(() => {
      btn.textContent = original;
      btn.classList.remove('is-copied');
    }, 1500),
  );
}

function initCopyButtons() {
  document.addEventListener('click', async (e) => {
    const target = e.target as Element | null;
    if (!target) return;

    const codeBtn = target.closest<HTMLButtonElement>('.code-copy');
    if (codeBtn) {
      const pre = codeBtn.closest('.code-card')?.querySelector('pre code, pre');
      if (pre?.textContent) {
        const ok = await copyString(pre.textContent);
        if (ok) flashButton(codeBtn, 'Copied');
      }
      return;
    }

    const bibBtn = target.closest<HTMLButtonElement>('[data-copy-target]');
    if (bibBtn) {
      const sel = bibBtn.dataset.copyTarget;
      const el = sel ? document.getElementById(sel) : null;
      if (el?.textContent) {
        const ok = await copyString(el.textContent.trim());
        if (ok) flashButton(bibBtn, bibBtn.dataset.copiedLabel || '已复制');
      }
      return;
    }

    const urlBtn = target.closest<HTMLButtonElement>('[data-copy-url]');
    if (urlBtn) {
      const ok = await copyString(urlBtn.dataset.copyUrl || location.href);
      const isEn = document.documentElement.lang.startsWith('en');
      if (ok) flashButton(urlBtn, urlBtn.dataset.copiedLabel || (isEn ? 'Copied' : '已复制链接'));
      return;
    }

    const printBtn = target.closest<HTMLButtonElement>('[data-print-pdf]');
    if (printBtn) {
      window.print();
    }
  });
}

function initCitationPopovers() {
  const dataEl = document.getElementById('article-refs');
  const triggers = document.querySelectorAll<HTMLElement>('.cite-ref[data-refs]');
  if (!dataEl || triggers.length === 0) return;

  let refs: RefRecord[] = [];
  try {
    refs = JSON.parse(dataEl.textContent || '[]');
  } catch {
    return;
  }
  const refMap = new Map<number, RefRecord>(refs.map((r) => [r.id, r]));

  const popover = document.createElement('div');
  popover.className = 'cite-popover';
  popover.setAttribute('role', 'tooltip');
  popover.setAttribute('aria-hidden', 'true');
  document.body.appendChild(popover);

  let hideTimer = 0;
  let activeTrigger: HTMLElement | null = null;

  function renderIds(ids: number[]): string {
    return ids
      .map((id) => refMap.get(id))
      .filter((r): r is RefRecord => Boolean(r))
      .map((r) => {
        const link = r.url
          ? `<a class="cite-popover__link" href="${esc(r.url)}" target="_blank" rel="noopener noreferrer">[link]</a>`
          : '';
        const metaParts = [r.authors, r.venue, r.year].filter(Boolean).map(String);
        return `
          <div class="cite-popover__item">
            <p class="cite-popover__title">[${r.id}] ${esc(r.title)}${link}</p>
            <p class="cite-popover__meta">${esc(metaParts.join(' · '))}</p>
          </div>
        `;
      })
      .join('');
  }

  function position(trigger: HTMLElement) {
    const tr = trigger.getBoundingClientRect();
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    popover.style.left = '0px';
    popover.style.top = '0px';
    const pr = popover.getBoundingClientRect();

    let left = tr.left + tr.width / 2 - pr.width / 2;
    left = Math.max(12, Math.min(vw - pr.width - 12, left));

    let top = tr.bottom + 8;
    if (top + pr.height > vh - 12 && tr.top - pr.height - 8 > 12) {
      top = tr.top - pr.height - 8;
    }

    popover.style.left = `${left.toFixed(1)}px`;
    popover.style.top = `${top.toFixed(1)}px`;
  }

  function show(trigger: HTMLElement) {
    clearTimeout(hideTimer);
    const ids = (trigger.dataset.refs || '')
      .split(',')
      .map((s) => Number(s.trim()))
      .filter((n) => Number.isFinite(n));
    const html = renderIds(ids);
    if (!html) return;
    activeTrigger = trigger;
    popover.innerHTML = html;
    popover.classList.add('is-open');
    popover.setAttribute('aria-hidden', 'false');
    position(trigger);
  }

  function scheduleHide(delay = 180) {
    clearTimeout(hideTimer);
    hideTimer = window.setTimeout(() => {
      popover.classList.remove('is-open');
      popover.setAttribute('aria-hidden', 'true');
      activeTrigger = null;
    }, delay);
  }

  triggers.forEach((trigger) => {
    trigger.addEventListener('mouseenter', () => show(trigger));
    trigger.addEventListener('focus', () => show(trigger));
    trigger.addEventListener('mouseleave', () => scheduleHide());
    trigger.addEventListener('blur', () => scheduleHide(240));
  });

  popover.addEventListener('mouseenter', () => clearTimeout(hideTimer));
  popover.addEventListener('mouseleave', () => scheduleHide());

  window.addEventListener(
    'scroll',
    () => {
      if (activeTrigger && popover.classList.contains('is-open')) {
        position(activeTrigger);
      }
    },
    { passive: true },
  );

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') scheduleHide(0);
  });
}

function initFigureEnhancements() {
  const figures = document.querySelectorAll<HTMLElement>('[data-zoomable-figure]');
  if (figures.length === 0) return;

  const dialog = document.createElement('dialog');
  dialog.className = 'figure-lightbox';
  dialog.innerHTML =
    '<img alt="" /><p class="figure-lightbox__caption"></p>';
  document.body.appendChild(dialog);

  const zoomImg = dialog.querySelector<HTMLImageElement>('img')!;
  const zoomCap = dialog.querySelector<HTMLElement>('.figure-lightbox__caption')!;

  dialog.addEventListener('click', () => dialog.close());

  figures.forEach((fig) => {
    const img = fig.querySelector<HTMLImageElement>('img');
    if (!img) return;

    const classifyWidth = () => {
      if (fig.classList.contains('article-figure--constrained')) return;
      const w = img.naturalWidth || Number(img.getAttribute('width') || 0);
      const h = img.naturalHeight || Number(img.getAttribute('height') || 0);
      if (w > 0 && h > 0 && w / h >= 2.2) {
        fig.classList.add('article-figure--wide');
      }
    };
    if (img.complete) classifyWidth();
    else img.addEventListener('load', classifyWidth, { once: true });

    const isEn = document.documentElement.lang.startsWith('en');
    img.title = isEn ? 'Click to enlarge figure' : '点击放大查看图表';
    img.addEventListener('click', () => {
      zoomImg.src = img.currentSrc || img.src;
      zoomImg.alt = img.alt;
      const cap = fig.querySelector('figcaption');
      zoomCap.textContent = cap?.textContent?.trim() || img.alt || '';
      dialog.showModal();
    });
  });
}

function initRevisionDrawer() {
  const toggle = document.querySelector<HTMLButtonElement>('[data-revision-toggle]');
  const drawer = document.querySelector<HTMLElement>('[data-revision-drawer]');
  if (!toggle || !drawer) return;

  const setOpen = (open: boolean) => {
    drawer.hidden = !open;
    toggle.setAttribute('aria-expanded', String(open));
  };

  toggle.addEventListener('click', () => {
    setOpen(Boolean(drawer.hidden));
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !drawer.hidden) {
      const focusInside = drawer.contains(document.activeElement);
      setOpen(false);
      if (focusInside) toggle.focus();
    }
  });

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const flashTimers = new WeakMap<HTMLElement, number>();

  drawer.querySelectorAll<HTMLAnchorElement>('[data-revision-jump]').forEach((link) => {
    link.addEventListener('click', (e) => {
      const href = link.getAttribute('href');
      if (!href || !href.startsWith('#')) return;
      const rawId = href.slice(1);
      let decodedId = rawId;
      try {
        decodedId = decodeURIComponent(rawId);
      } catch {
        // Keep raw fragment if malformed
      }
      const target = document.getElementById(decodedId) || document.getElementById(rawId);
      if (!target) return;

      e.preventDefault();
      target.scrollIntoView({
        behavior: reducedMotion.matches ? 'auto' : 'smooth',
        block: 'start',
      });
      if (location.hash !== href) {
        history.pushState(null, '', href);
      }

      const prevTimer = flashTimers.get(target);
      if (prevTimer) window.clearTimeout(prevTimer);
      target.classList.remove('revision-target-flash');
      void target.offsetWidth;
      target.classList.add('revision-target-flash');
      flashTimers.set(
        target,
        window.setTimeout(() => {
          target.classList.remove('revision-target-flash');
          flashTimers.delete(target);
        }, 2000),
      );
    });
  });
}

initCopyButtons();
initCitationPopovers();
initFigureEnhancements();
initRevisionDrawer();
