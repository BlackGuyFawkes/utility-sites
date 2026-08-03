# RecallRadar Home

RecallRadar Home is a Vite + React programmatic SEO site that organizes public U.S. Consumer Product Safety Commission recall records.

## Data engine

The Cloudflare Pages Function at `functions/api/recalls.js` requests the official CPSC Recall Data API:

`https://www.saferproducts.gov/RestWebServices/Recall`

No API key is required by this project. The Function caches responses, limits output, validates query values, times out slow requests, and keeps upstream calls out of the browser.

## Included pages

- Recent recall directory and multi-field search
- Individual recall detail pages with source images and official notice links
- Brand pages
- Product-category pages with disclosed keyword groupings
- Hazard pages
- Remedy pages
- Year archives
- About, methodology, sources, editorial policy, privacy, terms, cookies, disclaimer, contact, and 404 pages
- Light/dark theme and responsive mobile navigation
- Unique runtime titles, descriptions, canonical URLs, Open Graph, Twitter Cards, breadcrumbs, and JSON-LD
- `robots.txt`, generated `sitemap.xml`, security headers, and static route shells
- Optional AdSense component disabled until valid publisher values are supplied
- Bundled official-source snapshot for local development or temporary outages; snapshot pages are `noindex`

## Scope controls

The intended scope is ordinary household and consumer products. The server excludes records containing configured terms for weapons, intoxicants, adult products, and other out-of-scope categories. Vehicle, medical-device, food, and drug recall databases are not used.

## Local setup

```bash
npm install
cp .env.example .env
npm run dev
```

## Cloudflare Pages

```text
Build command: npm run build
Output directory: dist
Node version: 20+
```

No secret is required. An optional environment override is available:

```text
CPSC_API_BASE=https://www.saferproducts.gov/RestWebServices/Recall
VITE_SITE_URL=https://your-final-domain.example
```

## Generate a larger catalog

The starter catalog contains a small official-source snapshot and curated directory pages. Import additional recall URLs before deployment:

```bash
CATALOG_YEAR_START=2024 CATALOG_YEAR_END=2026 npm run generate:catalog
npm run build
```

The generator fetches one month at a time to avoid requesting the complete historical database in one response. Review generated pages before indexing them.

## Validation

```bash
npm run check:structure
npm run check:syntax
npm run check:api
npm run build
```

## SEO and AdSense readiness

- Search and filtered-combination pages are `noindex`.
- Empty, unavailable, and snapshot fallback pages are `noindex`.
- Category logic is disclosed and does not pretend to be an official classification.
- Brand pages state that recall totals are not safety scores.
- Detail pages add model-checking guidance, field explanations, and official-source links.
- Advertising remains disabled until both `VITE_ADSENSE_CLIENT` and `VITE_ADSENSE_SLOT` are configured.

Before enabling advertising, replace the placeholder domain and contact information, generate and review live catalog pages, implement any legally required consent system, and publish a valid `ads.txt`.
