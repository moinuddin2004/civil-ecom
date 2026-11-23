# Aricon Engineering Consultants — Website

Corporate website built with [Astro](https://astro.build). Static, fast, SEO-ready, and designed so that **all content lives in a few data files** and **all images live in one folder**.

## Quick start

```bash
npm install
npm run dev        # http://localhost:4321
npm run build      # type-check + production build → dist/
npm run preview    # preview the production build
```

Requires Node.js 18.20+ (Node 22 recommended).

---

## Where to change things

| What you want to change | File |
| --- | --- |
| Company name, phone, email, address, offices, social links, certifications, contact-form endpoint | `src/config/site.ts` |
| Header menu, footer links | `src/config/navigation.ts` |
| Hero slides & headline, stats, philosophy quotes, mission/vision, values, timeline, process, leadership | `src/data/company.ts` |
| Services & divisions (each service gets its own page) | `src/data/services.ts` |
| Projects / portfolio (each project gets its own page) | `src/data/projects.ts` |
| Sectors / industries | `src/data/sectors.ts` |
| Job openings & benefits | `src/data/careers.ts` |
| FAQ & contact form drop-down options | `src/data/faq.ts` |
| Blog articles (Insights) | `src/content/insights/*.md` |
| Privacy policy / Terms | `src/pages/privacy.md`, `src/pages/terms.md` |
| Colours, fonts, spacing | `src/styles/tokens.css` |
| Logo mark | `src/assets/images/brand/logo-mark.svg` |

### Images

All images are in **`src/assets/images/`**, grouped by folder:

```
src/assets/images/
├── brand/      logo
├── hero/       home page slider
├── pages/      inner-page banners + call-to-action background
├── projects/   project photos
├── sectors/    industry tiles
├── about/      about / careers photos
└── insights/   article covers
```

Data files refer to an image by its path inside this folder, e.g. `image: 'projects/meridian-tower.jpg'`.
To change a picture, either replace the file (keep the same name) or drop in a new file and update the path in the data file.
Astro automatically resizes and converts images to modern formats (AVIF/WebP) at build time. If a path is wrong the build stops with a clear message listing the available images.

### Common tasks

- **Add a project:** copy one entry in `src/data/projects.ts`, change the `slug`, text and `image`. Set `featured: true` to show it on the home page.
- **Add an article:** create `src/content/insights/my-article.md` with the same front-matter as the existing ones.
- **Close a job:** remove it from `openings` in `src/data/careers.ts`.
- **Make the contact form send emails:** create a free form endpoint (e.g. Formspree, Web3Forms) and paste its URL into `forms.contactEndpoint` in `src/config/site.ts`. Until then the form opens the visitor's email app with the message pre-filled.
- **Show social icons:** add the URLs in `socials` in `src/config/site.ts` (empty ones are hidden).

---

## Project structure

```
src/
├── config/        site-wide settings & navigation
├── data/          all page content (TypeScript objects)
├── content/       Markdown articles (Insights)
├── assets/images/ every image on the site
├── components/
│   ├── layout/    Header, Footer, SEO
│   ├── sections/  page sections (Hero, Stats, CTA, ContactForm…)
│   ├── cards/     ProjectCard, InsightCard
│   └── ui/        Button, Icon, Logo, SectionHeader
├── layouts/       BaseLayout, LegalLayout
├── lib/           helpers (image resolver, formatting)
├── scripts/       small site-wide JS (scroll reveal, counters)
├── styles/        design tokens & global CSS
└── pages/         routes (file name = URL)
```

## Built in

- Responsive, mobile-first layout with accessible mobile menu
- Optimised responsive images (AVIF/WebP)
- SEO: titles, descriptions, canonical URLs, Open Graph/Twitter cards, JSON-LD (organisation + breadcrumbs), `sitemap-index.xml`, `robots.txt`
- Accessibility: semantic HTML, skip link, keyboard focus styles, ARIA on interactive parts, `prefers-reduced-motion` support
- Works without JavaScript (JS only adds animations, the hero slider, project filtering and form validation)
- Self-hosted fonts (Oswald + Inter) — no external font requests

## Deploying

`npm run build` produces a fully static site in `dist/`. Upload it to any static host (Netlify, Vercel, Cloudflare Pages, cPanel, S3…). If the domain changes, update `SITE_URL` in `astro.config.mjs` and `url` in `src/config/site.ts`.

> **Note on content:** project details, team, timeline and stats are sample data based on the current website and should be replaced with verified information. Photos are from Unsplash and can be swapped for real project photography.
