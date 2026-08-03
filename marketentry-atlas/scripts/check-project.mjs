import { access, readFile, readdir } from 'node:fs/promises';
import path from 'node:path';

const required = [
  'index.html', 'package.json', 'vite.config.js', 'src/main.jsx', 'src/App.jsx', 'src/styles.css',
  'functions/api/census.js', 'public/robots.txt', 'public/sitemap.xml', 'public/_headers', 'public/_redirects',
  'public/data/markets.json', 'public/data/industries.json', 'README.md', '.env.example',
];
for (const file of required) await access(path.resolve(file));

const files = [];
async function walk(directory) {
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    if (['node_modules', 'dist', '.git'].includes(entry.name)) continue;
    const target = path.join(directory, entry.name);
    if (entry.isDirectory()) await walk(target);
    else files.push(target);
  }
}
await walk(path.resolve('.'));

const forbidden = [/Lorem ipsum/i, /localhost:\d+/i, /VITE_CENSUS_API_KEY/i];
for (const file of files.filter((name) => /\.(jsx?|mjs|html|css|md|json|toml|txt|xml|example)$/.test(name) && !name.endsWith('scripts/check-project.mjs'))) {
  const content = await readFile(file, 'utf8');
  for (const pattern of forbidden) {
    if (pattern.test(content)) throw new Error(`Forbidden pattern ${pattern} found in ${path.relative('.', file)}`);
  }
}

const markets = JSON.parse(await readFile(path.resolve('public/data/markets.json'), 'utf8'));
const industries = JSON.parse(await readFile(path.resolve('public/data/industries.json'), 'utf8'));
if (!Array.isArray(markets) || markets.length < 10) throw new Error('Market catalog is unexpectedly small.');
if (!Array.isArray(industries) || industries.length < 10) throw new Error('Industry catalog is unexpectedly small.');
const marketKeys = markets.map((market) => `${market.type}:${market.stateFips}:${market.geoCode}`);
if (new Set(marketKeys).size !== marketKeys.length) throw new Error('Duplicate market geography keys found.');
if (new Set(industries.map((industry) => industry.naics)).size !== industries.length) throw new Error('Duplicate NAICS codes found.');
if (!markets.every((market) => ['county', 'place'].includes(market.type))) throw new Error('Unsupported market type found.');
if (!industries.every((industry) => /^\d{2,6}$/.test(industry.naics))) throw new Error('Invalid NAICS code found.');

const footer = await readFile(path.resolve('src/components/Footer.jsx'), 'utf8');
if (!footer.includes('This product uses the Census Bureau Data API but is not endorsed or certified by the Census Bureau.')) {
  throw new Error('Required Census API attribution notice is missing from the footer.');
}
console.log(`Structure check passed: ${files.length} files, ${markets.length} markets, ${industries.length} industries.`);
