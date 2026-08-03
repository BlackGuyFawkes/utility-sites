// Generates public/sitemap.xml from siteConfig so URLs never drift.
// Run: node scripts/gen-sitemap.mjs
import { writeFileSync } from 'node:fs';
import { SITE, PAGES, canonical } from '../src/lib/siteConfig.js';

const today = new Date().toISOString().slice(0, 10);

const urls = Object.values(PAGES)
  .map(
    (p) => `  <url>
    <loc>${canonical(p.path)}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>${p.changefreq}</changefreq>
    <priority>${p.priority.toFixed(1)}</priority>
  </url>`
  )
  .join('\n');

const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>
`;

writeFileSync(new URL('../public/sitemap.xml', import.meta.url), xml);
console.log(`sitemap.xml written with ${Object.keys(PAGES).length} URLs for ${SITE.domain}`);
