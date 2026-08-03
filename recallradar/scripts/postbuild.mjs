import { mkdir, readFile, writeFile, copyFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { CATEGORIES, HAZARDS, REMEDIES } from '../src/data/directories.js';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const dist = resolve(root, 'dist');
const siteUrl = (process.env.VITE_SITE_URL || 'https://your-final-domain.example').replace(/\/$/, '');
const catalog = JSON.parse(await readFile(resolve(root, 'public/data/catalog.json'), 'utf8'));
const baseHtml = await readFile(resolve(dist, 'index.html'), 'utf8');
const routes = new Map([
  ['/', ['Consumer Product Recall Search | RecallRadar Home', 'Search U.S. consumer product recalls by product, brand, model, hazard, remedy, and year.']],
  ['/recalls', ['Consumer Product Recall Directory | RecallRadar Home', 'Browse recent U.S. consumer product recalls and filter by keyword, hazard, remedy, or year.']],
  ['/categories', ['Consumer Product Recall Categories | RecallRadar Home', 'Browse CPSC consumer product recalls by household product category.']],
  ['/brands', ['Brand Recall Directory | RecallRadar Home', 'Browse consumer product recall records by brand or company name.']],
  ['/hazards', ['Consumer Product Recall Hazards | RecallRadar Home', 'Browse consumer product recalls by reported hazard type.']],
  ['/remedies', ['Consumer Product Recall Remedies | RecallRadar Home', 'Browse consumer product recalls by listed remedy.']],
  ['/about', ['About RecallRadar Home', 'Learn how RecallRadar Home organizes public consumer product recall records.']],
  ['/methodology', ['Methodology | RecallRadar Home', 'How public recall records are collected, normalized, presented, and selected for indexing.']],
  ['/sources', ['Data Sources | RecallRadar Home', 'Official public sources used by RecallRadar Home.']],
  ['/editorial', ['Editorial Policy | RecallRadar Home', 'Accuracy, neutrality, and useful context standards for RecallRadar Home.']],
]);
for (const c of CATEGORIES) routes.set(`/category/${c.slug}`, [`${c.name} Recalls | RecallRadar Home`, `Browse consumer product recalls related to ${c.name.toLowerCase()}.`]);
for (const h of HAZARDS) routes.set(`/hazard/${h.slug}`, [`${h.name} Product Recalls | RecallRadar Home`, `Browse consumer product recalls involving ${h.name.toLowerCase()}.`]);
for (const r of REMEDIES) routes.set(`/remedy/${r.slug}`, [`${r.name} Recall Records | RecallRadar Home`, `Browse consumer product recalls where the source lists ${r.name.toLowerCase()} as a remedy.`]);
for (const b of catalog.brands || []) if (b.slug) routes.set(`/brand/${b.slug}`, [`${b.name} Product Recalls | RecallRadar Home`, `Browse public CPSC consumer product recall records that mention ${b.name}.`]);
for (let year = new Date().getUTCFullYear(); year >= 2010; year--) routes.set(`/year/${year}`, [`${year} Consumer Product Recalls | RecallRadar Home`, `Browse CPSC consumer product recall records dated ${year}.`]);
for (const r of catalog.recalls || []) if (r.id) {
  const slug = String(r.title || 'consumer-product-recall').toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 90) || 'record';
  routes.set(`/recall/${encodeURIComponent(r.id)}/${slug}`, [`${r.title} | RecallRadar Home`, `Consumer product recall ${r.recallNumber || r.id}, dated ${r.date || 'the listed date'}. Verify the official CPSC notice.`]);
}
function escapeAttr(value) { return String(value).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
function shell(path, title, description) {
  const canonical = `${siteUrl}${path}`;
  return baseHtml
    .replace(/<title>[\s\S]*?<\/title>/i, `<title>${escapeAttr(title)}</title>`)
    .replace(/<meta name="description" content="[^"]*"\s*\/>/i, `<meta name="description" content="${escapeAttr(description)}" />`)
    .replace(/<link rel="canonical" href="[^"]*"\s*\/>/i, `<link rel="canonical" href="${escapeAttr(canonical)}" />`)
    .replace(/<meta property="og:title" content="[^"]*"\s*\/>/i, `<meta property="og:title" content="${escapeAttr(title)}" />`)
    .replace(/<meta property="og:description" content="[^"]*"\s*\/>/i, `<meta property="og:description" content="${escapeAttr(description)}" />`);
}
for (const [path, [title, description]] of routes) {
  if (path === '/') continue;
  const target = resolve(dist, `.${path}`, 'index.html');
  await mkdir(dirname(target), { recursive: true });
  await writeFile(target, shell(path, title, description));
}
const notFound = baseHtml.replace(/<title>[\s\S]*?<\/title>/i, '<title>Page not found | RecallRadar Home</title>').replace('</head>', '<meta name="robots" content="noindex,follow" /></head>');
await writeFile(resolve(dist, '404.html'), notFound);
console.log(`Generated ${routes.size} static route shells plus 404.html.`);
