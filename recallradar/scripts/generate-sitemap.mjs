import { readFile, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { CATEGORIES, HAZARDS, REMEDIES } from '../src/data/directories.js';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const catalog = JSON.parse(await readFile(resolve(root, 'public/data/catalog.json'), 'utf8'));
const siteUrl = (process.env.VITE_SITE_URL || 'https://your-final-domain.example').replace(/\/$/, '');
const today = new Date().toISOString().slice(0, 10);
const staticRoutes = ['/', '/recalls', '/categories', '/brands', '/hazards', '/remedies', '/about', '/methodology', '/sources', '/editorial'];
const routes = new Set(staticRoutes);
for (const c of CATEGORIES) routes.add(`/category/${c.slug}`);
for (const h of HAZARDS) routes.add(`/hazard/${h.slug}`);
for (const r of REMEDIES) routes.add(`/remedy/${r.slug}`);
for (const b of catalog.brands || []) if (b.slug) routes.add(`/brand/${b.slug}`);
for (let year = new Date().getUTCFullYear(); year >= 2010; year--) routes.add(`/year/${year}`);
for (const r of catalog.recalls || []) if (r.id) {
  const slug = String(r.title || 'consumer-product-recall').toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 90) || 'record';
  routes.add(`/recall/${encodeURIComponent(r.id)}/${slug}`);
}
const escape = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;');
const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${[...routes].sort().map((path) => `  <url>\n    <loc>${escape(siteUrl + path)}</loc>\n    <lastmod>${today}</lastmod>\n  </url>`).join('\n')}\n</urlset>\n`;
await writeFile(resolve(root, 'public/sitemap.xml'), xml);
console.log(`Generated sitemap with ${routes.size} URLs.`);
