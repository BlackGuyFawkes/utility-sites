import fs from 'node:fs/promises';
import path from 'node:path';

const ROOT = path.resolve(new URL('..', import.meta.url).pathname);
const dist = path.join(ROOT, 'dist');
const catalog = JSON.parse(await fs.readFile(path.join(ROOT, 'public/data/catalog.json'), 'utf8'));
const indexPath = path.join(dist, 'index.html');
const indexHtml = await fs.readFile(indexPath, 'utf8');
const sitemap = await fs.readFile(path.join(dist, 'sitemap.xml'), 'utf8');
const SITE_URL = (process.env.VITE_SITE_URL || 'https://your-final-domain.example').replace(/\/$/, '');

const stateNames = Object.fromEntries((catalog.states || []).map((item) => [item.code, item.name]));
const industryNames = Object.fromEntries((catalog.industries || []).map((item) => [item.naics, item.name]));
const programNames = Object.fromEntries((catalog.programs || []).map((item) => [item.slug, item.name]));
const cityNames = Object.fromEntries((catalog.cities || []).map((item) => [`${item.state}/${item.slug}`, item.name]));
const facilityNames = Object.fromEntries((catalog.facilities || []).map((item) => [String(item.registryId), item.name]));

const staticMeta = {
  '/': ['EcoCompliance Atlas | EPA facility compliance records', 'Search public EPA ECHO facility, inspection, compliance, enforcement and penalty records.'],
  '/facilities': ['EPA regulated facility directory | EcoCompliance Atlas', 'Browse public EPA ECHO facility compliance and enforcement records by name, state, city and industry.'],
  '/states': ['EPA facility records by state | EcoCompliance Atlas', 'Browse EPA ECHO regulated-facility records for every U.S. state and the District of Columbia.'],
  '/industries': ['EPA compliance records by industry | EcoCompliance Atlas', 'Browse public EPA ECHO facility records by NAICS industry.'],
  '/enforcement': ['Serious environmental compliance records | EcoCompliance Atlas', 'Browse facilities returned by the EPA ECHO serious-compliance filter with interpretation guidance.'],
  '/about': ['About EcoCompliance Atlas', 'Learn why EcoCompliance Atlas organizes public EPA ECHO records and what the site does not claim.'],
  '/methodology': ['Methodology | EcoCompliance Atlas', 'How EPA ECHO fields, page templates, indexing rules and limitations are handled.'],
  '/sources': ['Data Sources | EcoCompliance Atlas', 'Official EPA ECHO and Facility Registry Service sources used by EcoCompliance Atlas.'],
  '/editorial': ['Editorial Policy | EcoCompliance Atlas', 'Neutral-language, correction and advertising standards for environmental-compliance pages.'],
  '/disclaimer': ['Environmental Data Disclaimer | EcoCompliance Atlas', 'Important limitations of EPA facility compliance and enforcement records.'],
};

function clean(value) { return String(value || '').replace(/\s+/g, ' ').trim(); }
function escapeHtml(value) { return clean(value).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
function truncate(value) { const text = clean(value); return text.length > 158 ? `${text.slice(0, 157).trim()}…` : text; }

function metaFor(pathname) {
  if (staticMeta[pathname]) return staticMeta[pathname];
  const parts = pathname.split('/').filter(Boolean);
  if (parts[0] === 'state' && parts.length === 2) {
    const name = stateNames[parts[1]] || parts[1];
    return [`EPA regulated facilities in ${name} | EcoCompliance Atlas`, `Browse EPA ECHO facility, inspection, compliance and enforcement records in ${name}.`];
  }
  if (parts[0] === 'state' && parts[2] === 'city') {
    const state = stateNames[parts[1]] || parts[1];
    const city = cityNames[`${parts[1]}/${parts[3]}`] || parts[3]?.replace(/-/g, ' ');
    return [`EPA regulated facilities in ${city}, ${parts[1]} | EcoCompliance Atlas`, `Browse public EPA ECHO facility records in ${city}, ${state}.`];
  }
  if (parts[0] === 'industry') {
    const name = industryNames[parts[1]] || `NAICS ${parts[1]}`;
    return [`${name} EPA compliance records | EcoCompliance Atlas`, truncate(`Browse EPA ECHO facility, inspection, violation, enforcement and penalty records for ${name}.`)];
  }
  if (parts[0] === 'program') {
    const name = programNames[parts[1]] || parts[1]?.replace(/-/g, ' ');
    return [`${name} facility compliance records | EcoCompliance Atlas`, `Browse public EPA ECHO facility and enforcement records associated with the ${name}.`];
  }
  if (parts[0] === 'facility') {
    const id = parts[1];
    const name = facilityNames[id] || `EPA facility ${id}`;
    return [`${name} EPA compliance record | EcoCompliance Atlas`, truncate(`Source-linked EPA ECHO compliance, inspection, enforcement and penalty record for ${name}.`)];
  }
  return [`${pathname.replace(/^\//, '').replace(/-/g, ' ') || 'EcoCompliance Atlas'} | EcoCompliance Atlas`, 'EPA ECHO compliance and enforcement records organized for source-linked research.'];
}

function replaceMeta(html, pathname, noindex = false) {
  const [rawTitle, rawDescription] = metaFor(pathname);
  const title = escapeHtml(rawTitle);
  const description = escapeHtml(rawDescription);
  const canonical = escapeHtml(`${SITE_URL}${pathname === '/' ? '/' : pathname}`);
  return html
    .replace(/<title>[^<]*<\/title>/, `<title>${title}</title>`)
    .replace(/<meta name="description" content="[^"]*" \/>/, `<meta name="description" content="${description}" />`)
    .replace(/<meta name="robots" content="[^"]*" \/>/, `<meta name="robots" content="${noindex ? 'noindex,follow' : 'index,follow,max-image-preview:large'}" />`)
    .replace(/<link rel="canonical" href="[^"]*" \/>/, `<link rel="canonical" href="${canonical}" />`)
    .replace(/<meta property="og:title" content="[^"]*" \/>/, `<meta property="og:title" content="${title}" />`)
    .replace(/<meta property="og:description" content="[^"]*" \/>/, `<meta property="og:description" content="${description}" />`)
    .replace(/<meta name="twitter:title" content="[^"]*" \/>/, `<meta name="twitter:title" content="${title}" />`)
    .replace(/<meta name="twitter:description" content="[^"]*" \/>/, `<meta name="twitter:description" content="${description}" />`)
    .replace('</head>', `    <meta property="og:url" content="${canonical}" />\n  </head>`);
}

const locations = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1].replace(/&amp;/g, '&'));
for (const location of locations) {
  const pathname = new URL(location).pathname || '/';
  const output = replaceMeta(indexHtml, pathname);
  if (pathname === '/') {
    await fs.writeFile(indexPath, output);
    continue;
  }
  const target = path.join(dist, pathname.replace(/^\//, '').replace(/\/$/, ''), 'index.html');
  await fs.mkdir(path.dirname(target), { recursive: true });
  await fs.writeFile(target, output);
}
await fs.writeFile(path.join(dist, '404.html'), replaceMeta(indexHtml, '/404', true));
console.log(`Generated ${locations.length} static route shells with route-specific metadata plus 404.html.`);
