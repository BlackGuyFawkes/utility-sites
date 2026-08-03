import fs from 'node:fs/promises';import path from 'node:path';
const required=['dist/index.html','dist/robots.txt','dist/sitemap.xml','dist/_redirects','dist/_headers','dist/assets','dist/products/index.html','dist/states/index.html','dist/methodology/index.html'];
for(const item of required){await fs.access(path.resolve(item));console.log(`✓ ${item}`)}
const html=await fs.readFile(path.resolve('dist/index.html'),'utf8');for(const token of ['<title>','name="description"','rel="canonical"','id="root"','ComplaintSignal']){if(!html.includes(token))throw new Error(`Missing ${token}`)}
const sitemap=await fs.readFile(path.resolve('dist/sitemap.xml'),'utf8');const urls=(sitemap.match(/<url>/g)||[]).length;if(urls<75)throw new Error(`Expected at least 75 sitemap URLs, found ${urls}`);console.log(`✓ sitemap has ${urls} URLs`);
const search=await fs.readFile(path.resolve('dist/search/index.html'),'utf8');if(!search.includes('noindex,follow'))throw new Error('Search page should be noindex');console.log('✓ query-driven pages are noindex');console.log('Build checks passed.');
