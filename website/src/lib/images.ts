import type { ImageMetadata } from 'astro';

/**
 * Every image lives in `src/assets/images/`.
 * Data files refer to images by their path inside that folder,
 * e.g. `'projects/meridian-tower.jpg'`. This helper turns that
 * path into an optimised Astro image. A wrong path fails the build
 * with a clear message, so broken images never reach production.
 */
const images = import.meta.glob<{ default: ImageMetadata }>(
  '/src/assets/images/**/*.{jpg,jpeg,png,webp,avif,gif,svg}',
  { eager: true },
);

const PREFIX = '/src/assets/images/';

export function img(path: string): ImageMetadata {
  const clean = path.replace(/^\/+/, '').replace(/^src\/assets\/images\//, '');
  const mod = images[PREFIX + clean];
  if (!mod) {
    const available = Object.keys(images)
      .map((k) => k.replace(PREFIX, ''))
      .join('\n  • ');
    throw new Error(
      `[images] "${path}" was not found in src/assets/images/.\nAvailable images:\n  • ${available}`,
    );
  }
  return mod.default;
}
