import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

const siteUrl = (process.env.VITE_SITE_URL || 'https://your-domain.example').replace(/\/$/, '');
const markets = JSON.parse(await readFile(path.resolve('public/data/markets.json'), 'utf8'));
const industries = JSON.parse(await readFile(path.resolve('public/data/industries.json'), 'utf8'));
const routes = ['/', '/markets', '/industries', '/about', '/methodology', '/sources', '/editorial'];

for (const stateSlug of new Set(markets.map((market) => market.stateSlug))) routes.push(`/state/${stateSlug}`);
for (const industry of industries) routes.push(`/industry/${industry.naics}/${industry.slug}`);
for (const market of markets) {
  const base = `/market/${market.type}/${market.stateFips}/${market.geoCode}/${market.slug}`;
  routes.push(base);
  if (market.type === 'county') {
    for (const industry of industries) routes.push(`${base}/industry/${industry.naics}/${industry.slug}`);
  }
}

const unique = [...new Set(routes)];
const today = new Date().toISOString().slice(0, 10);
const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${unique.map((route) => `  <url><loc>${siteUrl}${route}</loc><lastmod>${today}</lastmod></url>`).join('\n')}\n</urlset>\n`;
await writeFile(path.resolve('public/sitemap.xml'), xml);
console.log(`Generated sitemap with ${unique.length} URLs.`);
