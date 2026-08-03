# BankScope

A deployment-ready Vite + React programmatic SEO website for exploring U.S. FDIC-insured institutions, selected quarterly financial trends, branch locations and historical bank-failure records.

## Included

- Live FDIC BankFind Suite integration through a cached Cloudflare Pages Function.
- No API key required under the FDIC's current public-access model; an optional server-side key variable is supported.
- Institution search by legal name, FDIC certificate number and headquarters state.
- Programmatic bank profiles with selected financial history, branch previews and official FDIC links.
- State bank directories, major-city branch directories and annual bank-failure archive pages.
- Side-by-side comparison by FDIC certificate number.
- Neutral source context with no proprietary bank “safety,” “health” or CAMELS-style rating.
- Unique titles, meta descriptions, canonical URLs, Open Graph and Twitter Card tags.
- WebPage structured data on every rendered route, plus WebSite and bank/dataset schemas where appropriate.
- Generated static route shells and sitemap entries for substantive directories.
- `robots.txt`, custom 404 handling, Cloudflare security headers and SPA redirects.
- About, Contact, Methodology, Data Sources, Editorial Policy, Privacy, Terms, Cookie Policy and Disclaimer pages.
- Responsive mobile navigation, keyboard-friendly forms, reduced-motion support and dark/light mode.
- Optional AdSense component that renders nothing until valid publisher configuration is supplied.

## Local development

```bash
npm install
npm run dev
```

The Vite development server does not execute Cloudflare Pages Functions by itself. Directory content and explanatory pages still render, but live API calls require the Pages runtime.

To test the complete environment locally:

```bash
npm run build
npm run pages:dev
```

Open the URL printed by Wrangler.

## Cloudflare Pages deployment

Recommended settings:

- Framework preset: Vite
- Build command: `npm run build`
- Build output directory: `dist`
- Node version: 20 or newer

Direct deployment:

```bash
npm install
npm run deploy
```

The configured project name is `bankscope`. Change it in both `package.json` and `wrangler.toml` when using a different Cloudflare Pages project.

## FDIC API access

The project uses the official BankFind Suite API base:

```text
https://api.fdic.gov/banks
```

The API documentation currently states that users are not required to register for a key. The function works without one.

An optional secret can be added in Cloudflare Pages:

```text
FDIC_API_KEY=your_optional_key
```

Do not prefix the secret with `VITE_`; that would expose it to browser code.

## Application API routes

- `GET /api/health`
- `GET /api/search?q=community&state=TX&sort=ASSET&limit=24`
- `GET /api/bank/628`
- `GET /api/state/CA?limit=100`
- `GET /api/city/NY/New%20York?limit=500`
- `GET /api/failures?limit=75`
- `GET /api/failures/2023?limit=500`

The Cloudflare function implements:

- query validation and allowlisted sort fields;
- timeout and upstream-status handling;
- edge caching with stale-while-revalidate;
- field normalization and currency-unit conversion;
- partial-response handling when a supplemental endpoint fails;
- a descriptive `User-Agent` identifying the application.

## Generate thousands of bank profile routes

The bundled `generated-banks.json` starts empty so the project does not ship stale institution values as if they were live. Generate a current catalog from the official API before a large launch:

```bash
FDIC_PAGES=50 npm run generate:catalog
npm run build
```

Each API page requests up to 100 active institutions. `FDIC_PAGES=50` targets up to roughly 5,000 records before deduplication or early termination.

With an optional key:

```bash
FDIC_API_KEY=your_key FDIC_PAGES=50 npm run generate:catalog
```

The generator stores only a compact route catalog. Profile pages still retrieve the current live institution, financial, location and failure data through the server-side proxy.

## Programmatic SEO controls

Before releasing a large generated catalog:

1. Generate from the current official dataset.
2. Exclude records without a legal name or certificate number.
3. Confirm each profile returns substantive data and HTTP 200.
4. Keep search and user-created comparison pages `noindex`.
5. Do not index empty city or thin combination pages.
6. Preserve one canonical URL per institution certificate number.
7. Release sitemap URLs gradually and monitor Search Console.
8. Rebuild after major source-schema or institution-status changes.

The default build produces indexable route shells for:

- the main bank, state, city and failure directories;
- 51 state or district pages;
- 50 major-city branch pages;
- annual failure pages from 2001 through 2026;
- generated bank profiles when the catalog script has been run.

## AdSense preparation

Advertising is disabled by default. After site approval, configure:

```text
VITE_ADSENSE_CLIENT=ca-pub-xxxxxxxxxxxxxxxx
VITE_ADSENSE_SLOT=xxxxxxxxxx
```

Then add the official AdSense loader to `index.html`, implement consent controls where required and update the privacy and cookie disclosures to match the actual configuration.

Do not place ads on empty, error, search or thin auto-generated pages. Ads should never appear to be an FDIC or bank endorsement.

## Domain and email values

The project currently uses:

```text
https://bankscopeatlas.com
hello@bankscopeatlas.com
```

Update these values in:

- `src/config/site.js`
- `index.html`
- `public/robots.txt`
- `public/sitemap.xml`
- `scripts/prerender.mjs`
- the Cloudflare function `User-Agent`

## Important data limitations

BankScope is independent and is not endorsed by the FDIC or any listed institution. It does not provide financial, legal, investment or deposit-insurance advice. Public bank data can be delayed, revised or affected by mergers and reporting definitions. Always verify institution identity, insurance status, account coverage, branch availability and current values through official sources before acting.
