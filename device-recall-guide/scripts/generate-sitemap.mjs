import fs from 'node:fs/promises';
import path from 'node:path';

const ROOT = path.resolve(new URL('..', import.meta.url).pathname);
const SITE_URL = (process.env.VITE_SITE_URL || 'https://your-final-domain.example').replace(/\/$/, '');
const catalogPath = path.join(ROOT, 'public', 'data', 'catalog.json');
const outputPath = path.join(ROOT, 'public', 'sitemap.xml');
const panels = ['anesthesiology','clinical-chemistry','cardiovascular','dental','ear-nose-throat','gastroenterology-urology','general-hospital','immunology','microbiology','neurology','obstetrical-gynecological','ophthalmic','orthopedic','physical-medicine','radiology','general-plastic-surgery'];
const classes = ['class-i', 'class-ii', 'class-iii'];
const years = Array.from({ length: 12 }, (_, index) => String(new Date().getFullYear() - index));
const staticRoutes = ['/', '/recalls', '/manufacturers', '/product-codes', '/specialties', '/about', '/methodology', '/sources', '/editorial', '/disclaimer'];

function encodePath(value) { return String(value).split('/').map((segment) => encodeURIComponent(decodeURIComponent(segment))).join('/'); }
function escapeXml(value) { return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;'); }

let catalog = { recalls: [], manufacturers: [], productCodes: [] };
try { catalog = JSON.parse(await fs.readFile(catalogPath, 'utf8')); } catch { /* starter catalog */ }

const routes = new Set(staticRoutes);
panels.forEach((slug) => routes.add(`/specialty/${slug}`));
classes.forEach((slug) => routes.add(`/class/${slug}`));
years.forEach((year) => routes.add(`/year/${year}`));
for (const item of catalog.manufacturers || []) routes.add(`/manufacturer/${encodeURIComponent(item.name)}/${item.slug || 'manufacturer'}`);
for (const item of catalog.productCodes || []) routes.add(`/product-code/${encodeURIComponent(item.productCode)}/${item.slug || 'device'}`);
for (const item of catalog.recalls || []) routes.add(`/recall/${encodeURIComponent(item.recallNumber)}/${item.slug || 'record'}`);

const lastmod = new Date().toISOString().slice(0, 10);
const lines = [...routes].sort().map((route) => `  <url>\n    <loc>${escapeXml(`${SITE_URL}${encodePath(route)}`)}</loc>\n    <lastmod>${lastmod}</lastmod>\n  </url>`);
const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${lines.join('\n')}\n</urlset>\n`;
await fs.writeFile(outputPath, xml);
const robotsPath = path.join(ROOT, 'public', 'robots.txt');
const robots = `User-agent: *\nAllow: /\nDisallow: /search?\nDisallow: /api/\n\nSitemap: ${SITE_URL}/sitemap.xml\n`;
await fs.writeFile(robotsPath, robots);
console.log(`Generated sitemap with ${routes.size} URLs and updated robots.txt.`);
