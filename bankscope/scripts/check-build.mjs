import fs from 'node:fs/promises';
import path from 'node:path';

const required = [
  'dist/index.html','dist/robots.txt','dist/sitemap.xml','dist/_redirects','dist/_headers','dist/assets',
  'dist/banks/index.html','dist/states/index.html','dist/cities/index.html','dist/failures/index.html',
  'dist/methodology/index.html','dist/state/ca/index.html','dist/city/ny/new-york/index.html','dist/failures/2025/index.html','dist/404/index.html'
];
for (const item of required) { await fs.access(path.resolve(item)); console.log(`✓ ${item}`); }
const html = await fs.readFile(path.resolve('dist/index.html'), 'utf8');
for (const token of ['<title>','name="description"','rel="canonical"','id="root"','BankScope']) if (!html.includes(token)) throw new Error(`Missing ${token}`);
const sitemap = await fs.readFile(path.resolve('dist/sitemap.xml'), 'utf8');
const urls = (sitemap.match(/<url>/g) || []).length;
if (urls < 125) throw new Error(`Expected at least 125 sitemap URLs, found ${urls}`);
console.log(`✓ sitemap has ${urls} URLs`);
for (const page of ['search','compare','404']) {
  const content = await fs.readFile(path.resolve(`dist/${page}/index.html`), 'utf8');
  if (!content.includes('noindex,follow')) throw new Error(`${page} should be noindex`);
}
console.log('✓ query-driven and error pages are noindex');
const sourceFiles = [];
async function walk(dir) { for (const entry of await fs.readdir(dir, { withFileTypes: true })) { const full = path.join(dir, entry.name); if (entry.isDirectory()) await walk(full); else sourceFiles.push(full); } }
await walk(path.resolve('src'));
for (const file of sourceFiles.filter((file) => /\.(jsx?|json|css)$/.test(file))) {
  const content = await fs.readFile(file, 'utf8');
  if (/lorem ipsum|placeholder text/i.test(content)) throw new Error(`Placeholder content found in ${file}`);
}
console.log('✓ no Lorem Ipsum or placeholder body copy');
console.log('Build checks passed.');
