/** Pads a number to two digits: 1 → "01" */
export const pad = (n: number) => String(n).padStart(2, '0');

/** Formats a date like "12 Mar 2026" */
export const formatDate = (date: Date) =>
  date.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });

/** Rough reading time for markdown/plain text */
export const readingTime = (text: string) => {
  const words = text.trim().split(/\s+/).length;
  return `${Math.max(1, Math.round(words / 220))} min read`;
};

/** Is `href` the current page (or a parent section of it)? */
export const isActive = (href: string, pathname: string) => {
  const clean = (p: string) => p.replace(/\/+$/, '') || '/';
  const a = clean(href);
  const b = clean(pathname);
  return a === '/' ? b === '/' : b === a || b.startsWith(a + '/');
};
