import fs from 'node:fs/promises';
import path from 'node:path';
const required=['dist/index.html','dist/robots.txt','dist/sitemap.xml','dist/_redirects','dist/_headers','dist/assets'];
for(const item of required){await fs.access(path.resolve(item));console.log(`✓ ${item}`)}
const html=await fs.readFile(path.resolve('dist/index.html'),'utf8');
for(const token of ['<title>','name="description"','rel="canonical"','id="root"']){if(!html.includes(token))throw new Error(`Missing ${token}`)}
const sitemap=await fs.readFile(path.resolve('dist/sitemap.xml'),'utf8');
const urls=(sitemap.match(/<url>/g)||[]).length;
if(urls<20)throw new Error(`Expected at least 20 sitemap URLs, found ${urls}`);
console.log(`✓ sitemap has ${urls} URLs`);
console.log('Build checks passed.');
