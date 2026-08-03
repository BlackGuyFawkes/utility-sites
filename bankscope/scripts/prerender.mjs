import fs from 'node:fs/promises';
import path from 'node:path';
import states from '../src/data/states.json' with { type: 'json' };
import cities from '../src/data/cities.json' with { type: 'json' };
import years from '../src/data/failure-years.json' with { type: 'json' };
import banks from '../src/data/generated-banks.json' with { type: 'json' };

const dist = path.resolve('dist');
const base = await fs.readFile(path.join(dist, 'index.html'), 'utf8');
const site = 'https://bankscopeatlas.com';
const escape = (value) => String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const slugify = (value) => String(value || '').toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

const pages = [
  ['/', 'BankScope — FDIC Bank Profiles and Branch Data', 'Search FDIC-insured institutions and explore reported assets, deposits, profitability, branches and bank-failure history.', 'Understand a bank beyond its brand name', 'Public FDIC institution, financial and branch data explained with source context.'],
  ['/banks', 'U.S. Bank Directory', 'Search and browse FDIC-insured institutions by certificate number, state, assets, deposits and branch count.', 'U.S. bank profiles', 'Find the legal institution behind a bank brand and open the official FDIC record.'],
  ['/states', 'Banks by State', 'Browse active FDIC-insured institutions by headquarters state.', 'Banks by state', 'Choose a state to explore institutions headquartered there.'],
  ['/cities', 'Bank Branches by City', 'Browse FDIC-reported bank branch locations in major U.S. cities.', 'Bank branches by city', 'Group public branch records by institution and FDIC certificate number.'],
  ['/failures', 'U.S. Bank Failure Archive', 'Browse historical FDIC bank-failure records by year.', 'U.S. bank failure archive', 'Review historical failure records without treating them as predictions about current banks.'],
  ['/about', 'About BankScope', 'Learn how BankScope organizes public FDIC bank data.', 'About BankScope', 'An independent public-data guide built around FDIC certificate numbers.'],
  ['/methodology', 'Methodology', 'Learn how BankScope retrieves, normalizes, explains and publishes FDIC data.', 'Methodology', 'Source retrieval, financial units, trend calculations, indexing and error handling.'],
  ['/data-sources', 'Data Sources', 'Review the official FDIC datasets used by BankScope.', 'Data sources', 'Institution, financial, location and failure data from the FDIC BankFind Suite.'],
  ['/editorial-policy', 'Editorial Policy', 'Read BankScope standards for accuracy, corrections and neutral bank-data language.', 'Editorial policy', 'Source-first presentation, neutral language and separation from advertising.'],
  ['/contact', 'Contact', 'Contact BankScope about a technical or source-display issue.', 'Contact BankScope', 'Report a data display issue or accessibility problem without sharing account information.'],
  ['/privacy', 'Privacy Policy', 'Read how BankScope handles search inputs, technical logs and browser storage.', 'Privacy policy', 'Minimal browser storage and no advertising or analytics scripts enabled by default.'],
  ['/terms', 'Terms of Service', 'Read the terms governing use of BankScope.', 'Terms of service', 'BankScope is an informational public-data service, not financial advice.'],
  ['/cookie-policy', 'Cookie Policy', 'Read about browser storage and future advertising consent.', 'Cookie policy', 'The project ships without advertising or analytics cookies enabled.'],
  ['/disclaimer', 'Disclaimer', 'Understand the limitations of BankScope bank profiles and comparisons.', 'Disclaimer', 'No official safety rating, prediction or personalized deposit-insurance advice.']
];
for (const state of states) pages.push([`/state/${state.code.toLowerCase()}`, `Banks in ${state.name}`, `Explore active FDIC-insured banks headquartered in ${state.name}, including reported assets, deposits, profitability and branches.`, `Banks headquartered in ${state.name}`, `Public institution profiles organized by headquarters state and FDIC certificate number.`]);
for (const city of cities) pages.push([`/city/${city.stateCode.toLowerCase()}/${city.slug}`, `Bank Branches in ${city.name}, ${city.stateCode}`, `Explore FDIC-reported bank branches in ${city.name}, ${city.stateCode}, grouped by legal institution.`, `Bank branches in ${city.name}, ${city.stateCode}`, `Reported office records grouped by legal institution and certificate number.`]);
for (const year of years) pages.push([`/failures/${year}`, `Bank Failures in ${year}`, `Historical FDIC bank-failure records reported for ${year}.`, `Bank failures in ${year}`, `Historical records for specific legal institutions, not a prediction about current banks.`]);
for (const bank of banks) pages.push([`/bank/${encodeURIComponent(bank.cert)}/${slugify(bank.name)}`, `${bank.name} — FDIC Profile and Financials`, `FDIC profile for ${bank.name}: reported assets, deposits, profitability, branch information and quarterly trends.`, bank.name, `Public FDIC institution data for certificate #${bank.cert}.`]);

function render(route, title, description, h1, summary, noindex = false) {
  let html = base
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${escape(title)}</title>`)
    .replace(/<meta name="description" content="[^"]*" \/>/, `<meta name="description" content="${escape(description)}" />`)
    .replace(/<link rel="canonical" href="[^"]*" \/>/, `<link rel="canonical" href="${site}${route}" />`)
    .replace(/<meta property="og:title" content="[^"]*" \/>/, `<meta property="og:title" content="${escape(title)}" />`)
    .replace(/<meta property="og:description" content="[^"]*" \/>/, `<meta property="og:description" content="${escape(description)}" />`)
    .replace(/<meta property="og:url" content="[^"]*" \/>/, `<meta property="og:url" content="${site}${route}" />`)
    .replace(/<meta name="twitter:title" content="[^"]*" \/>/, `<meta name="twitter:title" content="${escape(title)}" />`)
    .replace(/<meta name="twitter:description" content="[^"]*" \/>/, `<meta name="twitter:description" content="${escape(description)}" />`);
  if (noindex) html = html.replace(/<meta name="robots" content="[^"]*" \/>/, '<meta name="robots" content="noindex,follow" />');
  const staticHtml = `<div id="prerender-content" style="max-width:1180px;margin:0 auto;padding:48px 18px;font-family:system-ui,sans-serif;color:#132336"><header><a href="/" style="font-weight:800;color:#102f4d">BankScope</a></header><main><p style="color:#0e7774;font-weight:700;text-transform:uppercase">FDIC public-data guide</p><h1 style="font-size:clamp(2.2rem,6vw,4.5rem);line-height:1.05">${escape(h1)}</h1><p style="font-size:1.15rem;max-width:780px">${escape(summary)}</p><p>Source: FDIC BankFind Suite. BankScope does not publish an official bank safety rating.</p></main></div><div id="root"></div>`;
  return html.replace('<div id="root"></div>', staticHtml);
}
for (const [route, title, description, h1, summary] of pages) {
  const file = route === '/' ? path.join(dist, 'index.html') : path.join(dist, route.slice(1), 'index.html');
  await fs.mkdir(path.dirname(file), { recursive: true });
  await fs.writeFile(file, render(route, title, description, h1, summary));
}
for (const [route, title, description, h1, summary] of [
  ['/search', 'Search U.S. Banks', 'Search FDIC-insured institutions by name and certificate number.', 'Search FDIC bank records', 'Use the legal institution name or certificate number for precise results.'],
  ['/compare', 'Compare Two U.S. Banks', 'Compare public FDIC data for two certificate numbers.', 'Compare two bank profiles', 'A descriptive comparison without a winner or safety rating.'],
  ['/404', 'Page Not Found', 'The requested BankScope page was not found.', 'Page not found', 'Search the bank directory or return to the home page.']
]) {
  const file = path.join(dist, route.slice(1), 'index.html');
  await fs.mkdir(path.dirname(file), { recursive: true });
  await fs.writeFile(file, render(route, title, description, h1, summary, true));
}
const excluded = new Set(['/privacy', '/terms', '/cookie-policy', '/contact', '/disclaimer']);
const urls = pages.filter(([route]) => !excluded.has(route)).map(([route]) => `  <url><loc>${site}${route}</loc><changefreq>${route === '/' ? 'weekly' : route.startsWith('/bank/') ? 'monthly' : 'monthly'}</changefreq><priority>${route === '/' ? '1.0' : route.split('/').length === 2 ? '0.8' : '0.7'}</priority></url>`).join('\n');
await fs.writeFile(path.join(dist, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`);
console.log(`Prerendered ${pages.length + 3} routes; sitemap includes ${pages.length - excluded.size} URLs.`);
