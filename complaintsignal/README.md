# ComplaintSignal

ComplaintSignal is a Vite + React programmatic SEO site that organizes the **Consumer Financial Protection Bureau Consumer Complaint Database** by company, product, issue and state.

It is designed to be useful without turning complaint allegations into company ratings. Every major data page includes interpretation limits, source attribution and links to official CFPB resources.

## Core features

- Responsive React interface with light/dark mode
- Company, product, issue and state profile pages
- Live complaint search and two-company comparison
- Cloudflare Pages Function proxy for the public CFPB API
- No API key or paid API tier required
- Official-data status banner and clearly labeled preview fallback
- Unique titles, descriptions, canonical URLs and Open Graph tags
- JSON-LD dataset and website structured data
- `robots.txt`, generated `sitemap.xml`, 404 page and prerendered route shells
- About, Contact, Privacy, Terms, Cookie Policy, Disclaimer, Methodology, Data Sources and Editorial Policy pages
- Optional AdSense integration disabled until valid environment values are supplied
- Mobile navigation, accessible labels, skip link and reduced-motion support

## Data source

- CFPB Consumer Complaint Database: `https://www.consumerfinance.gov/data-research/consumer-complaints/`
- API documentation: `https://cfpb.github.io/api/ccdb/`
- API base: `https://www.consumerfinance.gov/data-research/consumer-complaints/search/api/v1/`

The API does not require a key. The Cloudflare Function adds caching, timeouts, input limits and a descriptive User-Agent.

## Important data rule

A complaint is not a verified finding. Raw complaint counts are strongly affected by company size, customer volume, product mix and awareness of the complaint process. ComplaintSignal does not create a company quality score when a reliable denominator is unavailable.

## Local development

```bash
npm install
npm run dev
```

Production verification:

```bash
npm run check
```

## Generate a live company catalog

The starter catalog contains fictional preview companies so the interface works before any network-dependent generation step. Preview company pages are marked noindex.

While connected to the internet, run:

```bash
npm run generate:catalog -- --max=1500
npm run check
```

The generator queries the CFPB company suggestion endpoint across alphanumeric prefixes, deduplicates names and writes:

```text
src/data/generated-companies.json
```

Generated company pages are added to the prerender output and sitemap. The live profile itself is loaded from the CFPB API.

## Cloudflare Pages deployment

Recommended settings:

```text
Framework preset: Vite
Build command: npm run build
Build output directory: dist
Node version: 20 or newer
```

Deploy using Wrangler:

```bash
npm run deploy
```

The Function is located at:

```text
functions/api/[[path]].js
```

No CFPB secret is needed.

## Custom domain

Update these values before launch:

- `src/config/site.js`
- canonical URLs in `index.html`
- domain in `public/robots.txt`
- domain constant in `scripts/prerender.mjs`
- Cloudflare Function User-Agent contact/domain

The project currently uses `https://complaintsignal.com` as the production placeholder.

## AdSense

AdSense is disabled by default. After approval, set:

```text
VITE_ADSENSE_CLIENT=ca-pub-xxxxxxxxxxxxxxxx
VITE_ADSENSE_SLOT=xxxxxxxxxx
```

Before enabling ads:

1. Replace all preview-only content with live or properly sourced content.
2. Review every programmatic template for unique value and adequate explanation.
3. Update the privacy and cookie policies for the services actually used.
4. Add consent controls where required.
5. Confirm that ad placement does not obscure navigation, filters or complaint disclaimers.

## Indexing controls

- Search and comparison pages are noindex because they are query-driven.
- Fictional preview company pages are noindex.
- Product, issue, state and generated live-company pages are eligible for the sitemap.
- Policy/contact pages are intentionally excluded from the sitemap but remain reachable.

## Build scripts

- `npm run build` — Vite build plus metadata route-shell generation
- `npm run check` — complete build plus output checks
- `npm run generate:catalog` — generate company routes from the free CFPB suggestion API
- `npm run pages:dev` — run the built site with Cloudflare Pages Functions locally
- `npm run deploy` — build and deploy to Cloudflare Pages

## Limitations

- The included fallback records are illustrative and clearly labeled.
- Company aliases may require normalization before exact API matching.
- The API can change category wording or response shape; parsing is intentionally defensive.
- Population-adjusted state rates and company market-share rates require additional authoritative denominator datasets.
- This website is not legal, financial, credit-repair or dispute advice.
