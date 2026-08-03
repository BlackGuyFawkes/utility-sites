# MarketEntry Atlas

MarketEntry Atlas is a Vite + React programmatic SEO site that organizes official U.S. Census Bureau data into useful local market and industry pages.

## What the site includes

- County and city/place demographic profiles from the American Community Survey five-year Data Profiles.
- County × industry pages from County Business Patterns.
- Establishments, employment, annual payroll, population, income, education, workforce, housing, and transparent calculated ratios.
- Market, state, industry, search, and comparison directories.
- Responsive navigation, dark/light mode, keyboard focus states, error handling, and a custom 404 page.
- Unique titles, descriptions, canonical URLs, Open Graph tags, Twitter cards, Schema.org JSON-LD, `robots.txt`, and a generated sitemap.
- About, Methodology, Sources, Editorial Policy, Privacy, Terms, Cookie Policy, Disclaimer, and Contact pages.
- AdSense placeholders that remain disabled until a valid publisher ID is configured.
- Clearly labeled synthetic preview data when the API key or upstream service is unavailable. Preview pages are set to `noindex` at runtime.

## Official APIs

The Cloudflare Pages Function at `functions/api/census.js` uses:

1. American Community Survey five-year Data Profiles
   - Default vintage: `2024`
   - Demographic and economic estimates for counties and places.
2. County Business Patterns
   - Default vintage: `2023`
   - Establishments, employment, and annual payroll by county and NAICS industry.

All Census Data API queries now require a free API key. Request one here:

- https://api.census.gov/data/key_signup.html

The API key is read only by the server-side Cloudflare Pages Function and is never bundled into browser JavaScript.

## Local setup

```bash
npm install
cp .env.example .env
npm run dev
```

For local Vite development, Cloudflare Pages Functions are not automatically available. Use Wrangler Pages dev for live API testing:

```bash
npx wrangler pages dev dist --compatibility-date=2026-07-01
```

For a normal production check:

```bash
npm run check
```

## Cloudflare Pages deployment

Use these settings:

```text
Build command: npm run build
Output directory: dist
Node version: 20 or newer
```

Add these variables in **Cloudflare Pages → Settings → Variables and Secrets**:

```text
CENSUS_API_KEY=your_free_key
ACS_YEAR=2024
CBP_YEAR=2023
VITE_SITE_URL=https://your-domain.example
```

`CENSUS_API_KEY` should be added as a secret. Replace `VITE_SITE_URL` with the final canonical HTTPS domain before building.

## Generate thousands of geography pages

The starter catalog contains selected major counties and cities so the project remains easy to inspect. To import all supported counties and places from ACS:

```bash
CENSUS_API_KEY="your-key" npm run generate:catalog
npm run build
```

Useful options:

```bash
# Counties only
CATALOG_TYPES=county CENSUS_API_KEY="your-key" npm run generate:catalog

# Test with the first 200 returned geographies
MAX_MARKETS=200 CENSUS_API_KEY="your-key" npm run generate:catalog
```

The build creates:

- One indexable profile per market.
- One indexable landing page per industry.
- One county × industry page for every selected county and industry.
- State directory pages.
- Unique static HTML shells for direct navigation and crawler metadata.

Be selective when scaling. Publishing every possible combination without enough data or explanation can create thin pages. Keep only pages with meaningful values, clear interpretation, FAQs, source links, and internal navigation.

## AdSense configuration

Advertising is disabled by default. After the site has substantive live data, complete policies, working navigation, and publisher approval:

1. Add the approved publisher value as `VITE_ADSENSE_CLIENT`.
2. Replace the commented placeholder in `src/components/AdSlot.jsx` with the approved ad unit.
3. Rename `public/ads.txt.example` to `public/ads.txt` and enter the correct publisher ID.
4. Add the appropriate consent and privacy configuration for the intended audience and jurisdictions.

Do not enable ads while pages contain synthetic preview data.

## Data and interpretation safeguards

- ACS figures are survey estimates and may have margins of error.
- County Business Patterns primarily covers establishments with paid employees; it does not represent all self-employed or nonemployer businesses.
- CBP values can be suppressed or flagged for disclosure protection.
- Annual payroll is not revenue or profit.
- Establishment density is not a demand, competition, or profitability score.
- City/place pages do not claim place-level CBP business counts because the selected CBP fields are county-based.
- The required attribution statement is displayed prominently in the footer:
  - “This product uses the Census Bureau Data API but is not endorsed or certified by the Census Bureau.”

## Project structure

```text
functions/api/census.js       Server-side Census API proxy and cache
public/data/                  Build-time market and industry catalogs
scripts/                      Catalog, sitemap, validation, and postbuild tools
src/components/               Shared accessible UI components
src/data/                     Starter catalogs and policy content
src/lib/                      API, formatting, and SEO helpers
src/pages/                    Programmatic and static page templates
```
