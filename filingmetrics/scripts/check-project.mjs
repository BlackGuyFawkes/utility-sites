import { access, readFile, readdir } from 'node:fs/promises';
import path from 'node:path';

const required = [
  'index.html', 'package.json', 'vite.config.js', 'src/main.jsx', 'src/App.jsx', 'src/styles.css',
  'functions/api/sec.js', 'public/robots.txt', 'public/sitemap.xml', 'public/_headers', 'public/_redirects',
  'README.md', '.env.example',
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

const forbidden = [/Lorem ipsum/i, /localhost:\d+/i, /VITE_SEC_/i];
for (const file of files.filter((name) => /\.(jsx?|html|css|md|json|toml|txt|xml|example)$/.test(name))) {
  const content = await readFile(file, 'utf8');
  for (const pattern of forbidden) {
    if (pattern.test(content)) throw new Error(`Forbidden pattern ${pattern} found in ${path.relative('.', file)}`);
  }
}

const companies = JSON.parse(await readFile(path.resolve('public/data/companies.json'), 'utf8'));
if (!Array.isArray(companies) || !companies.length) throw new Error('Company catalog is empty.');
if (new Set(companies.map((company) => company.cik)).size !== companies.length) throw new Error('Duplicate CIK values in starter catalog.');
console.log(`Structure check passed: ${files.length} files, ${companies.length} starter companies.`);
