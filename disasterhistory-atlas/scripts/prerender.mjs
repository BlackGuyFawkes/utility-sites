import fs from 'node:fs/promises';
import path from 'node:path';

const root = path.resolve('dist');
const template = await fs.readFile(path.join(root, 'index.html'), 'utf8');
const states = JSON.parse(await fs.readFile('src/data/states.json', 'utf8'));
const baseCounties = JSON.parse(await fs.readFile('src/data/counties.json', 'utf8'));
const generatedCounties = JSON.parse(await fs.readFile('src/data/generated-counties.json', 'utf8'));
const hazards = JSON.parse(await fs.readFile('src/data/hazards.json', 'utf8'));
const years = JSON.parse(await fs.readFile('src/data/years.json', 'utf8'));
const generatedDisasters = JSON.parse(await fs.readFile('src/data/generated-disasters.json', 'utf8'));
const SITE = 'https://disasterhistoryatlas.com';
const escapeXml = (value) => String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;');
const slugify = (value = '') => String(value).normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

const routes = [
  { path: '/', title: 'FEMA Disaster History by State and County | DisasterHistory Atlas', description: 'Explore FEMA disaster declarations by state, county, hazard and year with transparent source context.' },
  { path: '/disasters', title: 'Recent FEMA Disaster Declarations | DisasterHistory Atlas', description: 'Browse recent major disaster, emergency and fire management declarations.' },
  { path: '/states', title: 'FEMA Disaster History by State | DisasterHistory Atlas', description: 'Browse state-level FEMA disaster declaration histories.' },
  { path: '/counties', title: 'FEMA Disaster History by County | DisasterHistory Atlas', description: 'Browse county-level FEMA declaration histories and selected flood-claim context.' },
  { path: '/hazards', title: 'FEMA Disaster Declarations by Hazard | DisasterHistory Atlas', description: 'Explore declarations for floods, hurricanes, fires, severe storms and other incident types.' },
  { path: '/years', title: 'FEMA Disaster Declarations by Year | DisasterHistory Atlas', description: 'Browse annual FEMA disaster declaration archives from 1953 onward.' },
  { path: '/about', title: 'About DisasterHistory Atlas', description: 'Learn what the public-data site does and does not provide.' },
  { path: '/methodology', title: 'Methodology | DisasterHistory Atlas', description: 'How declaration rows are grouped and summarized responsibly.' },
  { path: '/data-sources', title: 'Data Sources | DisasterHistory Atlas', description: 'Official OpenFEMA datasets used by the site.' },
  { path: '/editorial-policy', title: 'Editorial Policy | DisasterHistory Atlas', description: 'Accuracy, neutral language and correction standards.' },
  { path: '/contact', title: 'Contact | DisasterHistory Atlas', description: 'Report a display issue or accessibility problem.', noindex: true },
  { path: '/privacy', title: 'Privacy Policy | DisasterHistory Atlas', description: 'How site and browser data may be handled.', noindex: true },
  { path: '/terms', title: 'Terms of Service | DisasterHistory Atlas', description: 'Terms governing use of the public-data service.', noindex: true },
  { path: '/cookie-policy', title: 'Cookie Policy | DisasterHistory Atlas', description: 'Browser storage and consent information.', noindex: true },
  { path: '/disclaimer', title: 'Disclaimer | DisasterHistory Atlas', description: 'Important limits of declaration and claim data.', noindex: true },
  { path: '/search', title: 'Search FEMA Disaster Declarations | DisasterHistory Atlas', description: 'Search public FEMA declaration records.', noindex: true },
  { path: '/404', title: 'Page Not Found | DisasterHistory Atlas', description: 'The requested page could not be found.', noindex: true }
];
for (const state of states) routes.push({ path: `/state/${state.slug}`, title: `${state.name} FEMA Disaster History | DisasterHistory Atlas`, description: `Explore FEMA disaster declarations in ${state.name}, including incident types and recent events.` });
const counties = [...baseCounties, ...generatedCounties].filter((item, index, rows) => rows.findIndex((row) => row.stateCode === item.stateCode && row.slug === item.slug) === index);
for (const county of counties) routes.push({ path: `/county/${county.stateCode.toLowerCase()}/${county.slug}`, title: `${county.name} County, ${county.stateCode} FEMA Disaster History | DisasterHistory Atlas`, description: `Explore FEMA declarations affecting ${county.name} County, ${county.stateName}.` });
for (const hazard of hazards) routes.push({ path: `/hazard/${hazard.slug}`, title: `${hazard.name} FEMA Disaster Declarations | DisasterHistory Atlas`, description: `Explore FEMA ${hazard.name.toLowerCase()} declarations by state and year.` });
for (const year of years) routes.push({ path: `/year/${year}`, title: `${year} FEMA Disaster Declarations | DisasterHistory Atlas`, description: `Browse FEMA disaster declarations issued in ${year}.` });
for (const disaster of generatedDisasters) routes.push({ path: `/disaster/${disaster.disasterNumber}/${disaster.slug || slugify(disaster.title)}`, title: `${disaster.title} — FEMA Disaster ${disaster.disasterNumber} | DisasterHistory Atlas`, description: `View declaration dates, designated areas and program details for FEMA disaster ${disaster.disasterNumber}.` });

function render(route) {
  const canonical = `${SITE}${route.path === '/' ? '/' : route.path}`;
  let html = template
    .replace(/<title>[\s\S]*?<\/title>/i, `<title>${escapeXml(route.title)}</title>`)
    .replace(/<meta name="description" content="[^"]*"\s*\/>/i, `<meta name="description" content="${escapeXml(route.description)}" />`)
    .replace(/<link rel="canonical" href="[^"]*"\s*\/>/i, `<link rel="canonical" href="${escapeXml(canonical)}" />`)
    .replace(/<meta name="robots" content="[^"]*"\s*\/>/i, `<meta name="robots" content="${route.noindex ? 'noindex,follow' : 'index,follow,max-image-preview:large'}" />`)
    .replace(/<meta property="og:title" content="[^"]*"\s*\/>/i, `<meta property="og:title" content="${escapeXml(route.title)}" />`)
    .replace(/<meta property="og:description" content="[^"]*"\s*\/>/i, `<meta property="og:description" content="${escapeXml(route.description)}" />`);
  return html;
}

for (const route of routes) {
  const destination = route.path === '/' ? path.join(root, 'index.html') : path.join(root, route.path.slice(1), 'index.html');
  await fs.mkdir(path.dirname(destination), { recursive: true });
  await fs.writeFile(destination, render(route));
}
const sitemapRoutes = routes.filter((route) => !route.noindex && route.path !== '/404');
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${sitemapRoutes.map((route) => `  <url><loc>${escapeXml(`${SITE}${route.path === '/' ? '/' : route.path}`)}</loc></url>`).join('\n')}\n</urlset>\n`;
await fs.writeFile(path.join(root, 'sitemap.xml'), sitemap);
console.log(`Generated ${routes.length} route shells and ${sitemapRoutes.length} sitemap URLs.`);
