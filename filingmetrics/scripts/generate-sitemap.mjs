import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

const siteUrl = (process.env.VITE_SITE_URL || 'https://your-domain.example').replace(/\/$/, '');
const companies = JSON.parse(await readFile(path.resolve('public/data/companies.json'), 'utf8'));
const metricsSource = await readFile(path.resolve('src/data/metrics.js'), 'utf8');
const metricKeys = [...metricsSource.matchAll(/key: '([^']+)'/g)].map((match) => match[1]);
const staticRoutes = ['/', '/companies', '/about', '/methodology', '/sources', '/editorial', ...metricKeys.map((key) => `/metrics/${key}`)];
const routes = [...staticRoutes];
for (const company of companies) {
  const base = `/company/${company.cik}/${company.slug}`;
  routes.push(base, `${base}/filings`);
  for (const metric of metricKeys) routes.push(`${base}/metric/${metric}`);
}
const unique = [...new Set(routes)];
const today = new Date().toISOString().slice(0, 10);
const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${unique.map((route) => `  <url><loc>${siteUrl}${route}</loc><lastmod>${today}</lastmod></url>`).join('\n')}\n</urlset>\n`;
await writeFile(path.resolve('public/sitemap.xml'), xml);
console.log(`Generated sitemap with ${unique.length} URLs.`);
