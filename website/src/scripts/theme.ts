/**
 * Light / dark theme switcher.
 * The initial theme is applied by an inline script in BaseLayout <head>
 * (before first paint, so there is no flash). This module wires up the
 * header button(s), remembers the choice, and keeps tabs in sync.
 */
import { site } from '@/config/site';

type Theme = 'light' | 'dark';

const root = document.documentElement;
const KEY = site.theme.storageKey;
const toggles = document.querySelectorAll<HTMLButtonElement>('[data-theme-toggle]');

const current = (): Theme => (root.dataset.theme === 'light' ? 'light' : 'dark');

const stored = (): Theme | null => {
  try {
    const value = localStorage.getItem(KEY);
    return value === 'light' || value === 'dark' ? value : null;
  } catch {
    return null;
  }
};

/** Update button labels and the browser UI colour to match the theme */
const sync = () => {
  const next: Theme = current() === 'dark' ? 'light' : 'dark';
  toggles.forEach((btn) => {
    btn.setAttribute('aria-label', `Switch to ${next} theme`);
    btn.title = `Switch to ${next} theme`;
  });
  const meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
  const bg = getComputedStyle(root).getPropertyValue('--color-bg').trim();
  if (meta && bg) meta.content = bg;
};

const apply = (theme: Theme, animate: boolean) => {
  const update = () => {
    root.dataset.theme = theme;
    sync();
  };
  const doc = document as Document & { startViewTransition?: (cb: () => void) => unknown };
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (animate && !reduce && typeof doc.startViewTransition === 'function') {
    doc.startViewTransition(update);
  } else {
    update();
  }
};

toggles.forEach((btn) =>
  btn.addEventListener('click', () => {
    const next: Theme = current() === 'dark' ? 'light' : 'dark';
    apply(next, true);
    try {
      localStorage.setItem(KEY, next);
    } catch {
      /* storage unavailable (private mode) — theme still switches for this page */
    }
  }),
);

// Follow the device setting while the visitor hasn't picked a theme
if (site.theme.default === 'system') {
  window.matchMedia('(prefers-color-scheme: light)').addEventListener('change', (e) => {
    if (!stored()) apply(e.matches ? 'light' : 'dark', true);
  });
}

// Keep other open tabs in sync
window.addEventListener('storage', (e) => {
  if (e.key === KEY && (e.newValue === 'light' || e.newValue === 'dark')) apply(e.newValue, false);
});

sync();
