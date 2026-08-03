// Post-build prerender for the StatementIQ SPA.
// Reads dist/index.html (Vite's built shell) and emits a static HTML file per route
// with real title/description/canonical/OG/Twitter/JSON-LD baked into the <head>,
// so raw-HTML crawlers and the AdSense reviewer see correct, unique metadata.
// The React app still boots and hydrates normally on top of it.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { SITE, PAGES, canonical } from '../src/lib/siteConfig.js';
import { PRERENDER_JSONLD } from './seo-data.mjs';

const __dirname = dirname(fileURLToPath(import.meta.url));
const dist = join(__dirname, '..', 'dist');

const esc = (s) =>
  String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

function headFor(page) {
  const url = canonical(page.path);
  const img = `${SITE.domain}${SITE.ogImage}`;
  const graph = PRERENDER_JSONLD[page.path] || [{ '@type': 'WebPage', name: page.title, url }];
  const jsonld = JSON.stringify({ '@context': 'https://schema.org', '@graph': graph });
  const robots = page.noindex ? 'noindex, follow' : 'index, follow';

  const tags = [
    `<title>${esc(page.title)}</title>`,
    `<meta name="description" content="${esc(page.description)}" />`,
    `<meta name="robots" content="${robots}" />`,
  ];
  if (!page.noindex) tags.push(`<link rel="canonical" href="${url}" />`);
  tags.push(
    `<meta property="og:type" content="website" />`,
    `<meta property="og:site_name" content="${esc(SITE.name)}" />`,
    `<meta property="og:title" content="${esc(page.title)}" />`,
    `<meta property="og:description" content="${esc(page.description)}" />`,
    `<meta property="og:url" content="${url}" />`,
    `<meta property="og:image" content="${img}" />`,
    `<meta property="og:locale" content="${SITE.locale}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${esc(page.title)}" />`,
    `<meta name="twitter:description" content="${esc(page.description)}" />`,
    `<meta name="twitter:image" content="${img}" />`,
    `<meta name="twitter:site" content="${esc(SITE.twitterHandle)}" />`,
    `<script type="application/ld+json" id="ld-page">${jsonld}</script>`
  );
  return tags.join('\n    ');
}

function buildHtml(shell, page) {
  let html = shell;
  // Remove the shell's placeholder <title> and baseline description so we don't duplicate.
  html = html.replace(/<title>[\s\S]*?<\/title>/i, '');
  html = html.replace(/<meta\s+name="description"[\s\S]*?\/>/i, '');
  // Inject our head block right before </head>.
  html = html.replace('</head>', `    ${headFor(page)}\n  </head>`);
  return html;
}

const shell = readFileSync(join(dist, 'index.html'), 'utf8');
let count = 0;

for (const page of Object.values(PAGES)) {
  const html = buildHtml(shell, page);
  if (page.path === '/') {
    writeFileSync(join(dist, 'index.html'), html);
  } else {
    // Cloudflare Pages serves /foo/index.html at /foo — clean URLs, HTTP 200.
    const dir = join(dist, page.path.replace(/^\//, ''));
    mkdirSync(dir, { recursive: true });
    writeFileSync(join(dir, 'index.html'), html);
  }
  count++;
}

// Prerender a real 404 page so unknown URLs return proper metadata (Cloudflare
// serves dist/404.html with a 404 status for unmatched paths).
const notFound = buildHtml(shell, {
  path: '/404',
  title: 'Page Not Found — StatementIQ',
  description: 'The page you\u2019re looking for doesn\u2019t exist.',
  noindex: true,
});
writeFileSync(join(dist, '404.html'), notFound);

console.log(`Prerendered ${count} routes + 404 with baked-in SEO metadata.`);
