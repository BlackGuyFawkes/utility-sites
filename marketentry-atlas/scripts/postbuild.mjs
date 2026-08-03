import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

const dist = path.resolve(process.env.DIST_DIR || 'dist');
const template = await readFile(path.join(dist, 'index.html'), 'utf8');
const markets = JSON.parse(await readFile(path.resolve('public/data/markets.json'), 'utf8'));
const industries = JSON.parse(await readFile(path.resolve('public/data/industries.json'), 'utf8'));
const siteUrl = (process.env.VITE_SITE_URL || 'https://your-domain.example').replace(/\/$/, '');

function escapeHtml(value) {
  return String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
}

function htmlFor(route, title, description, noindex = false) {
  const canonical = `${siteUrl}/${route}`.replace(/\/$/, route ? '' : '/');
  return template
    .replace(/<title>.*?<\/title>/, `<title>${escapeHtml(title)}</title>`)
    .replace(/<meta name="description" content="[^"]*"\s*\/>/, `<meta name="description" content="${escapeHtml(description)}" />`)
    .replace(/<link rel="canonical" href="[^"]*"\s*\/>/, `<link rel="canonical" href="${escapeHtml(canonical)}" />`)
    .replace(/<meta property="og:title" content="[^"]*"\s*\/>/, `<meta property="og:title" content="${escapeHtml(title)}" />`)
    .replace(/<meta property="og:description" content="[^"]*"\s*\/>/, `<meta property="og:description" content="${escapeHtml(description)}" />`)
    .replace(/<meta property="og:url" content="[^"]*"\s*\/>/, `<meta property="og:url" content="${escapeHtml(canonical)}" />`)
    .replace('</head>', `${noindex ? '<meta name="robots" content="noindex,follow" />' : ''}</head>`);
}

async function writeRoute(route, title, description, noindex = false) {
  const directory = path.join(dist, route);
  await mkdir(directory, { recursive: true });
  await writeFile(path.join(directory, 'index.html'), htmlFor(route, title, description, noindex));
}

const staticRoutes = [
  ['', 'MarketEntry Atlas | Local business market data', 'Explore local customer demographics, establishments, employment, and payroll by U.S. market and industry.', false],
  ['markets', 'U.S. local market directory | MarketEntry Atlas', 'Browse city and county demographic profiles powered by American Community Survey five-year estimates.', false],
  ['industries', 'Local industry market research | MarketEntry Atlas', 'Browse county-level establishment, employment, and payroll research by NAICS industry.', false],
  ['about', 'About MarketEntry Atlas', 'How MarketEntry Atlas organizes official Census statistics for practical local business research.', false],
  ['methodology', 'Methodology | MarketEntry Atlas', 'How local demographics, industry values, and calculated ratios are selected and displayed.', false],
  ['sources', 'Data sources | MarketEntry Atlas', 'Official American Community Survey and County Business Patterns sources.', false],
  ['editorial', 'Editorial policy | MarketEntry Atlas', 'Neutral wording, corrections, limitations, and programmatic content standards.', false],
  ['privacy', 'Privacy policy | MarketEntry Atlas', 'Privacy information for MarketEntry Atlas visitors.', true],
  ['terms', 'Terms of service | MarketEntry Atlas', 'Terms governing access to MarketEntry Atlas.', true],
  ['cookies', 'Cookie policy | MarketEntry Atlas', 'Browser storage and cookie information.', true],
  ['disclaimer', 'Business information disclaimer | MarketEntry Atlas', 'Important limitations on local market and industry data.', true],
  ['contact', 'Contact MarketEntry Atlas', 'Report a data issue or contact the site team.', true],
  ['search', 'Search markets and industries | MarketEntry Atlas', 'Search the MarketEntry Atlas directory.', true],
  ['compare', 'Compare local markets | MarketEntry Atlas', 'Compare selected demographic indicators.', true],
];
for (const route of staticRoutes) await writeRoute(...route);

for (const stateSlug of new Set(markets.map((market) => market.stateSlug))) {
  const market = markets.find((item) => item.stateSlug === stateSlug);
  await writeRoute(`state/${stateSlug}`, `${market.stateName} local market data | MarketEntry Atlas`, `Browse starter city and county market profiles in ${market.stateName}.`);
}

for (const industry of industries) {
  await writeRoute(`industry/${industry.naics}/${industry.slug}`, `${industry.label} local market data | MarketEntry Atlas`, `Compare county-level establishments, employment, payroll, and demographics for ${industry.label.toLowerCase()}.`);
}

for (const market of markets) {
  const base = `market/${market.type}/${market.stateFips}/${market.geoCode}/${market.slug}`;
  await writeRoute(base, `${market.name}, ${market.stateAbbr} market profile | MarketEntry Atlas`, `${market.name}, ${market.stateAbbr} population, income, education, workforce, housing, and local market data.`);
  if (market.type === 'county') {
    for (const industry of industries) {
      await writeRoute(`${base}/industry/${industry.naics}/${industry.slug}`, `${industry.label} in ${market.name}, ${market.stateAbbr} | MarketEntry Atlas`, `${industry.label} establishments, employment, payroll, and demographic indicators in ${market.name}, ${market.stateAbbr}.`);
    }
  }
}

const notFound = htmlFor('404', 'Page not found | MarketEntry Atlas', 'The requested MarketEntry Atlas page could not be found.', true);
await writeFile(path.join(dist, '404.html'), notFound);
await mkdir(path.join(dist, '404'), { recursive: true });
await writeFile(path.join(dist, '404', 'index.html'), notFound);
console.log(`Generated static HTML shells for ${staticRoutes.length + new Set(markets.map((market) => market.stateSlug)).size + industries.length + markets.length + markets.filter((market) => market.type === 'county').length * industries.length + 1} routes.`);
