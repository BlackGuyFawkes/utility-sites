import fs from 'node:fs/promises';
import path from 'node:path';

const ROOT = path.resolve(new URL('..', import.meta.url).pathname);
const dist = path.join(ROOT, 'dist');
const indexPath = path.join(dist, 'index.html');
const sitemapPath = path.join(dist, 'sitemap.xml');
const catalogPath = path.join(dist, 'data', 'catalog.json');
const SITE_URL = (process.env.VITE_SITE_URL || 'https://your-final-domain.example').replace(/\/$/, '');
const indexHtml = await fs.readFile(indexPath, 'utf8');
const sitemap = await fs.readFile(sitemapPath, 'utf8');
let catalog = { recalls: [], manufacturers: [], productCodes: [] };
try { catalog = JSON.parse(await fs.readFile(catalogPath, 'utf8')); } catch { /* starter catalog */ }

const panelNames = {
  'anesthesiology': 'Anesthesiology',
  'clinical-chemistry': 'Clinical Chemistry',
  cardiovascular: 'Cardiovascular',
  dental: 'Dental',
  'ear-nose-throat': 'Ear, Nose, and Throat',
  'gastroenterology-urology': 'Gastroenterology and Urology',
  'general-hospital': 'General Hospital',
  immunology: 'Immunology',
  microbiology: 'Microbiology',
  neurology: 'Neurology',
  'obstetrical-gynecological': 'Obstetrical and Gynecological',
  ophthalmic: 'Ophthalmic',
  orthopedic: 'Orthopedic',
  'physical-medicine': 'Physical Medicine',
  radiology: 'Radiology',
  'general-plastic-surgery': 'General and Plastic Surgery',
};
const classNames = { 'class-i': 'Class I', 'class-ii': 'Class II', 'class-iii': 'Class III' };
const staticMeta = {
  '/': ['DeviceRecall Guide | FDA medical-device recall search', 'Search FDA medical-device recall records by recall number, product, manufacturer, device class, specialty, and year.'],
  '/recalls': ['FDA medical-device recall directory | DeviceRecall Guide', 'Browse and filter public FDA medical-device recall records by class, status, posting year, product, or manufacturer.'],
  '/manufacturers': ['Medical-device recalls by manufacturer | DeviceRecall Guide', 'Search FDA medical-device recall records by recalling firm and browse generated manufacturer profiles.'],
  '/product-codes': ['FDA medical-device product codes | DeviceRecall Guide', 'Browse FDA device product-code pages with classification context and matching recall records.'],
  '/specialties': ['Medical-device recalls by FDA specialty | DeviceRecall Guide', 'Browse FDA medical-device recall research pages by medical-specialty panel.'],
  '/about': ['About DeviceRecall Guide', 'Why DeviceRecall Guide organizes public FDA medical-device recall records.'],
  '/methodology': ['Methodology | DeviceRecall Guide', 'How recall, enforcement, classification, and directory pages are assembled.'],
  '/sources': ['Data Sources | DeviceRecall Guide', 'Official FDA data sources used by DeviceRecall Guide.'],
  '/editorial': ['Editorial Policy | DeviceRecall Guide', 'Standards for wording, updates, corrections, and medical-safety context.'],
  '/disclaimer': ['Medical and Data Disclaimer | DeviceRecall Guide', 'Important limitations of FDA recall data and this independent site.'],
};

function clean(value) { return String(value || '').replace(/\s+/g, ' ').trim(); }
function escapeHtml(value) { return clean(value).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
function description(value) { const text = clean(value); return text.length > 158 ? `${text.slice(0, 157).trim()}…` : text; }
function decodeSegment(value) { try { return decodeURIComponent(value); } catch { return value; } }

function metaFor(pathname) {
  if (staticMeta[pathname]) return { title: staticMeta[pathname][0], description: staticMeta[pathname][1] };
  const parts = pathname.split('/').filter(Boolean);
  if (parts[0] === 'specialty' && panelNames[parts[1]]) {
    const name = panelNames[parts[1]];
    return { title: `${name} medical-device recalls | DeviceRecall Guide`, description: `Browse public FDA medical-device recall records associated with the ${name} specialty panel.` };
  }
  if (parts[0] === 'class' && classNames[parts[1]]) {
    const name = classNames[parts[1]];
    return { title: `${name} medical-device recalls | DeviceRecall Guide`, description: `Browse public FDA recall records for ${name} medical device types and understand the limits of the class filter.` };
  }
  if (parts[0] === 'year' && /^20\d{2}$/.test(parts[1] || '')) {
    return { title: `${parts[1]} medical-device recalls | DeviceRecall Guide`, description: `Browse FDA medical-device recall records posted during ${parts[1]}.` };
  }
  if (parts[0] === 'manufacturer' && parts[1]) {
    const name = decodeSegment(parts[1]);
    return { title: `${name} medical-device recalls | DeviceRecall Guide`, description: description(`Browse FDA medical-device recall records that list ${name} as the recalling firm. Verify each product and recall number in the official source.`) };
  }
  if (parts[0] === 'product-code' && parts[1]) {
    const code = decodeSegment(parts[1]).toUpperCase();
    const item = (catalog.productCodes || []).find((entry) => entry.productCode === code);
    const name = item?.deviceName;
    return { title: `${name ? `${name} recalls` : `FDA product code ${code} recalls`} | DeviceRecall Guide`, description: description(`FDA classification context and medical-device recall records for product code ${code}${name ? `, ${name}` : ''}.`) };
  }
  if (parts[0] === 'recall' && parts[1]) {
    const number = decodeSegment(parts[1]);
    const item = (catalog.recalls || []).find((entry) => entry.recallNumber === number);
    const product = item?.productDescription || 'Medical device';
    const firm = item?.manufacturer || 'the listed recalling firm';
    return { title: `${product} recall ${number} | DeviceRecall Guide`, description: description(`FDA medical-device recall record for ${product} from ${firm}.`) };
  }
  return { title: 'DeviceRecall Guide', description: 'FDA medical-device recall records organized for source-linked research.' };
}

function replaceMeta(html, pathname, noindex = false) {
  const meta = metaFor(pathname);
  const canonical = `${SITE_URL}${pathname === '/' ? '/' : pathname}`;
  const title = escapeHtml(meta.title);
  const desc = escapeHtml(meta.description);
  const url = escapeHtml(canonical);
  return html
    .replace(/<title>[^<]*<\/title>/, `<title>${title}</title>`)
    .replace(/<meta name="description" content="[^"]*"\s*\/>/, `<meta name="description" content="${desc}" />`)
    .replace(/<meta name="robots" content="[^"]*"\s*\/>/, `<meta name="robots" content="${noindex ? 'noindex,follow' : 'index,follow,max-image-preview:large'}" />`)
    .replace(/<link rel="canonical" href="[^"]*"\s*\/>/, `<link rel="canonical" href="${url}" />`)
    .replace(/<meta property="og:title" content="[^"]*"\s*\/>/, `<meta property="og:title" content="${title}" />`)
    .replace(/<meta property="og:description" content="[^"]*"\s*\/>/, `<meta property="og:description" content="${desc}" />`)
    .replace(/<meta property="og:image" content="[^"]*"\s*\/>/, `<meta property="og:image" content="${escapeHtml(`${SITE_URL}/social-card.svg`)}" />`)
    .replace(/<meta name="twitter:title" content="[^"]*"\s*\/>/, `<meta name="twitter:title" content="${title}" />`)
    .replace(/<meta name="twitter:description" content="[^"]*"\s*\/>/, `<meta name="twitter:description" content="${desc}" />`)
    .replace(/<meta name="twitter:image" content="[^"]*"\s*\/>/, `<meta name="twitter:image" content="${escapeHtml(`${SITE_URL}/social-card.svg`)}" />`)
    .replace('</head>', `    <meta property="og:url" content="${url}" />\n  </head>`);
}

const locs = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1].replace(/&amp;/g, '&'));
for (const loc of locs) {
  const url = new URL(loc);
  const pathname = url.pathname || '/';
  const html = replaceMeta(indexHtml, pathname);
  if (pathname === '/') {
    await fs.writeFile(indexPath, html);
    continue;
  }
  const safePath = pathname.replace(/^\//, '').replace(/\/$/, '');
  const target = path.join(dist, safePath, 'index.html');
  await fs.mkdir(path.dirname(target), { recursive: true });
  await fs.writeFile(target, html);
}
await fs.writeFile(path.join(dist, '404.html'), replaceMeta(indexHtml, '/404', true));
console.log(`Generated ${locs.length} static route shells with route-specific metadata plus 404.html.`);
