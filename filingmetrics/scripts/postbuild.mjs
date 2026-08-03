import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

const dist = path.resolve('dist');
const template = await readFile(path.join(dist, 'index.html'), 'utf8');
const companies = JSON.parse(await readFile(path.resolve('public/data/companies.json'), 'utf8'));
const metricsSource = await readFile(path.resolve('src/data/metrics.js'), 'utf8');
const metricKeys = [...metricsSource.matchAll(/key: '([^']+)'/g)].map((match) => match[1]);
const siteUrl = (process.env.VITE_SITE_URL || 'https://your-domain.example').replace(/\/$/, '');

const staticRoutes = [
  ['companies', 'Public company directory | FilingMetrics', 'Browse public-company profiles and official SEC filing data.'],
  ['about', 'About FilingMetrics', 'Learn how FilingMetrics organizes official SEC EDGAR data.'],
  ['methodology', 'Methodology | FilingMetrics', 'How FilingMetrics normalizes, labels, and displays SEC company facts.'],
  ['sources', 'Data sources | FilingMetrics', 'Official SEC EDGAR sources and update behavior.'],
  ['editorial', 'Editorial policy | FilingMetrics', 'Neutral wording, corrections, and financial-content safeguards.'],
  ...metricKeys.map((key) => [`metrics/${key}`, `${key.replaceAll('-', ' ')} company research | FilingMetrics`, `Browse public-company ${key.replaceAll('-', ' ')} histories from SEC filings.`]),
];

function escapeHtml(value) {
  return String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
}

function htmlFor(route, title, description, noindex = false) {
  const canonical = `${siteUrl}/${route}`.replace(/\/$/, route ? '' : '/');
  return template
    .replace(/<title>.*?<\/title>/, `<title>${escapeHtml(title)}</title>`)
    .replace(/<meta name="description" content="[^"]*"\s*\/>/, `<meta name="description" content="${escapeHtml(description)}" />`)
    .replace(/<link rel="canonical" href="[^"]*"\s*\/>/, `<link rel="canonical" href="${escapeHtml(canonical)}" />`)
    .replace('</head>', `${noindex ? '<meta name="robots" content="noindex,follow" />' : ''}</head>`);
}

async function writeRoute(route, title, description, noindex = false) {
  const directory = path.join(dist, route);
  await mkdir(directory, { recursive: true });
  await writeFile(path.join(directory, 'index.html'), htmlFor(route, title, description, noindex));
}

for (const route of staticRoutes) await writeRoute(...route);
for (const company of companies) {
  const base = `company/${company.cik}/${company.slug}`;
  await writeRoute(base, `${company.name} (${company.ticker || 'SEC filer'}) financials and SEC filings | FilingMetrics`, `Review ${company.name} annual financial facts and recent SEC filings from official EDGAR data.`);
  await writeRoute(`${base}/filings`, `${company.name} SEC filings | FilingMetrics`, `Browse recent ${company.name} SEC filing records and open the official EDGAR documents.`);
  for (const metric of metricKeys) {
    await writeRoute(`${base}/metric/${metric}`, `${company.name} ${metric.replaceAll('-', ' ')} history | FilingMetrics`, `Explore ${company.name} ${metric.replaceAll('-', ' ')} by fiscal year using standardized SEC facts.`);
  }
}
await writeRoute('search', 'Search companies | FilingMetrics', 'Search SEC filers by company name, ticker, or CIK.', true);
await writeRoute('compare', 'Compare companies | FilingMetrics', 'Compare selected company facts.', true);
console.log(`Generated static HTML shells for ${staticRoutes.length + companies.length * (2 + metricKeys.length) + 2} routes.`);
