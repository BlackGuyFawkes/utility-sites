import fs from 'node:fs/promises';
import path from 'node:path';

const ROOT = path.resolve(new URL('..', import.meta.url).pathname);
const required = [
  'index.html', 'package.json', 'vite.config.js', 'wrangler.toml',
  'functions/api/openfda.js', 'src/main.jsx', 'src/App.jsx', 'src/styles.css',
  'public/robots.txt', 'public/sitemap.xml', 'public/_headers', 'public/_redirects',
  'public/data/catalog.json', 'README.md',
];
const failures = [];
for (const file of required) {
  try { await fs.access(path.join(ROOT, file)); } catch { failures.push(`Missing required file: ${file}`); }
}

async function walk(directory) {
  const files = [];
  for (const entry of await fs.readdir(directory, { withFileTypes: true })) {
    const full = path.join(directory, entry.name);
    if (entry.isDirectory()) files.push(...await walk(full));
    else if (/\.(jsx?|mjs)$/.test(entry.name)) files.push(full);
  }
  return files;
}

const sourceFiles = await walk(path.join(ROOT, 'src'));
let importsChecked = 0;
for (const file of sourceFiles) {
  const source = await fs.readFile(file, 'utf8');
  const imports = [...source.matchAll(/from\s+['"](\.[^'"]+)['"]/g)].map((match) => match[1]);
  for (const specifier of imports) {
    const base = path.resolve(path.dirname(file), specifier);
    const candidates = [base, `${base}.js`, `${base}.jsx`, `${base}.json`, path.join(base, 'index.js'), path.join(base, 'index.jsx')];
    let found = false;
    for (const candidate of candidates) {
      try { await fs.access(candidate); found = true; break; } catch { /* try next */ }
    }
    if (!found) failures.push(`Unresolved import in ${path.relative(ROOT, file)}: ${specifier}`);
    importsChecked += 1;
  }
}

for (const file of ['package.json', 'public/data/catalog.json']) {
  try { JSON.parse(await fs.readFile(path.join(ROOT, file), 'utf8')); } catch (error) { failures.push(`Invalid JSON in ${file}: ${error.message}`); }
}

const sitemap = await fs.readFile(path.join(ROOT, 'public/sitemap.xml'), 'utf8');
const urls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]);
if (!urls.length) failures.push('Sitemap contains no URLs.');
if (new Set(urls).size !== urls.length) failures.push('Sitemap contains duplicate URLs.');
if (urls.some((url) => /\/search|\/privacy|\/terms|\/cookies|\/contact/.test(url))) failures.push('Sitemap includes a noindex utility or policy route.');

const index = await fs.readFile(path.join(ROOT, 'index.html'), 'utf8');
for (const marker of ['name="description"', 'rel="canonical"', 'property="og:title"', 'name="twitter:card"', 'id="root"']) {
  if (!index.includes(marker)) failures.push(`index.html missing ${marker}`);
}

if (failures.length) {
  console.error(failures.join('\n'));
  process.exit(1);
}
console.log(`${sourceFiles.length} source files checked; ${importsChecked} relative imports resolved; ${urls.length} sitemap URLs validated.`);
