// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// The production URL. Used for canonical links, Open Graph tags and the sitemap.
// Update it here if the domain ever changes.
const SITE_URL = 'https://www.aricon.com.pk';

export default defineConfig({
  site: SITE_URL,
  trailingSlash: 'ignore',
  integrations: [sitemap()],
  prefetch: {
    prefetchAll: true,
    defaultStrategy: 'hover',
  },
  image: {
    // Responsive images are generated at build time from src/assets/images
    responsiveStyles: false,
  },
  build: {
    inlineStylesheets: 'auto',
  },
});
