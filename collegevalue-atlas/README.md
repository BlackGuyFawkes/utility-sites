# CollegeValue Atlas

A deploy-ready Vite + React programmatic SEO site for exploring U.S. college cost, completion, debt and earnings data.

## What is included

- Official College Scorecard API integration through a Cloudflare Pages Function.
- Server-side API key protection: the key never enters browser code.
- Realistic, clearly labeled mock data so the site works immediately.
- College profiles, search, state directories, major guides and comparison pages.
- Unique titles, descriptions, canonical URLs, Open Graph tags and JSON-LD.
- Generated static route shells and a generated sitemap for bundled useful pages.
- `robots.txt`, security headers, SPA redirects and an in-app 404 page.
- About, Contact, Methodology, Data Sources, Privacy, Terms, Cookie Policy and Disclaimer pages.
- Responsive mobile navigation, keyboard-friendly controls and dark/light mode.
- Optional AdSense component that renders nothing until valid publisher values are configured.

## Local setup

```bash
npm install
npm run dev
```

The Vite development server uses mock data because Cloudflare Pages Functions are not running.

To test the full Pages environment:

```bash
npm run build
npm run pages:dev
```

Open the local URL printed by Wrangler.

## College Scorecard API key

1. Request a free data.gov API key: https://api.data.gov/signup/
2. In Cloudflare Pages, open **Settings → Variables and Secrets**.
3. Add a secret named:

```text
COLLEGE_SCORECARD_API_KEY
```

Do not prefix it with `VITE_`. A `VITE_` variable is bundled into browser code.

For local Wrangler testing, create `.dev.vars`:

```text
COLLEGE_SCORECARD_API_KEY=your_key_here
```

`.dev.vars` is ignored by Git.

## Cloudflare Pages deployment

Build settings:

- Framework preset: Vite
- Build command: `npm run build`
- Build output directory: `dist`
- Node version: 20 or newer

Direct deployment:

```bash
npm install
npm run deploy
```

The project name in the script is `collegevalue-atlas`. Change it in `package.json` and `wrangler.toml` when needed.

## API routes

- `GET /api/health`
- `GET /api/colleges?q=Georgia&state=GA&page=0&per_page=12`
- `GET /api/college/139755`

The proxy implements caching, a timeout, upstream status handling, normalized fields and stale-while-revalidate headers.

## Expanding to thousands of pages

The bundled catalog is intentionally small and useful. To create a larger institution catalog from the official API:

```bash
COLLEGE_SCORECARD_API_KEY=your_key SCORECARD_PAGES=50 npm run generate:catalog
npm run build
```

Each API page retrieves up to 100 institutions. `SCORECARD_PAGES=50` targets roughly 5,000 records before API-side filtering and missing records.

Before indexing a large catalog:

1. Exclude records without enough cost or outcome data.
2. Generate original explanations and internal links from real data differences.
3. Mark empty, duplicate and low-information combinations `noindex`.
4. Release sitemap URLs gradually.
5. Verify each page returns HTTP 200 and uses one canonical URL.
6. Rebuild the sitemap from the final publishable route list.

The included generator populates institution records. It does not invent major associations. Program-specific pages should use the official College Scorecard field-of-study dataset and must clearly distinguish program-level data from institution-level data.

## Domain and contact placeholders

The project uses `https://collegevalueatlas.com` and `hello@collegevalueatlas.com` as planned production values. Update `src/config/site.js`, `index.html`, `public/robots.txt` and the prerender script before deploying under a different domain.

## AdSense preparation

No ad code is enabled by default. This prevents empty or invalid ad requests during development.

After approval, configure:

```text
VITE_ADSENSE_CLIENT=ca-pub-xxxxxxxxxxxxxxxx
VITE_ADSENSE_SLOT=xxxxxxxxxx
```

Then add the official AdSense loader to `index.html` and place the included `AdSlot` component only on substantive pages. Update privacy and cookie disclosures and add consent controls where required.

Do not place ads on empty, auto-generated or low-value pages. Every indexed page should contain original explanation, source context, useful comparison, internal links and current policy pages.

## Verification performed

The delivery process runs:

```bash
npm run check
```

This compiles the production bundle, generates static route shells, checks required deployment files and confirms that the sitemap contains a meaningful URL set.

## Data disclaimer

CollegeValue Atlas is independent and is not endorsed by the U.S. Department of Education. Costs are not personalized aid offers. Admission rates do not predict individual admission. Earnings are not guarantees.
