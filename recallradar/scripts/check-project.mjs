import { access, readFile, readdir } from 'node:fs/promises';
import { dirname, extname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const required = ['package.json','index.html','vite.config.js','wrangler.toml','functions/api/recalls.js','src/main.jsx','src/App.jsx','src/styles.css','public/robots.txt','public/sitemap.xml','public/favicon.svg','public/social-card.svg','public/data/catalog.json','README.md'];
for (const file of required) await access(resolve(root, file));
async function walk(dir){const out=[];for(const entry of await readdir(dir,{withFileTypes:true})){if(['node_modules','dist','.git'].includes(entry.name))continue;const p=resolve(dir,entry.name);if(entry.isDirectory())out.push(...await walk(p));else out.push(p)}return out}
const files=await walk(root);const bad=[];
for(const file of files){if(file.endsWith('scripts/check-project.mjs'))continue;if(!['.js','.jsx','.mjs','.json','.html','.md','.css','.txt','.toml','.svg'].includes(extname(file)))continue;const text=await readFile(file,'utf8');for(const term of ['Lorem '+'Ipsum','Device'+'Recall Guide','openFDA'+' Device'])if(text.includes(term))bad.push(`${file}: stale or placeholder term ${term}`)}
if(bad.length) throw new Error(bad.join('\n'));
const catalog=JSON.parse(await readFile(resolve(root,'public/data/catalog.json'),'utf8'));if(!Array.isArray(catalog.recalls)||!Array.isArray(catalog.brands))throw new Error('Catalog structure is invalid.');
console.log(`Project structure valid: ${required.length} required files, ${files.length} total files.`);
