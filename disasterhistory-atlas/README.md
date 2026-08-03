# DisasterHistory Atlas

A deployment-ready Vite + React programmatic SEO website for exploring FEMA disaster declarations by event, state, county, incident type and year. It also supports public individual-assistance summaries and carefully labeled NFIP claim context.

## Included

- Live OpenFEMA integration through a cached Cloudflare Pages Function.
- No API key, registration or paid tier required.
- Recent declaration directory and search by disaster number, title, state and incident type.
- Programmatic disaster profiles with incident dates, designated areas, authorized programs and official FEMA links.
- State, county, hazard and annual archive pages.
- Aggregated Registration Intake and Individuals Household Program data when available.
- Selected FIMA NFIP Redacted Claims summaries with explicit partial-sample warnings when the API result exceeds 1,000 rows.
- No proprietary property-risk, severity, insurance or safety score.
- Clearly labeled example data when the live server-side API is unavailable during local preview.
- Unique titles, descriptions, canonical URLs, Open Graph tags and Schema.org structured data.
- Generated static route shells, `robots.txt`, sitemap, custom 404 handling and Cloudflare security headers.
- About, Contact, Methodology, Data Sources, Editorial Policy, Privacy, Terms, Cookie Policy and Disclaimer pages.
- Responsive navigation, keyboard-friendly forms, reduced-motion support and dark/light mode.
- Optional AdSense component that renders nothing until valid publisher configuration is supplied.

## Local development

```bash
npm install
npm run dev
```

The normal Vite development server does not execute Cloudflare Pages Functions. Static directories and example fallback records still render, but live API calls require the Pages runtime.

To test the complete environment locally:

```bash
npm run build
npm run check:api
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

The configured Cloudflare Pages project name is `disasterhistory-atlas`.

## OpenFEMA access

The application uses the official read-only API base:

```text
https://www.fema.gov/api/open/v2
```

No secret or API key is required. The site uses these datasets:

- `DisasterDeclarationsSummaries`
- `RegistrationIntakeIndividualsHouseholdPrograms`
- `FimaNfipClaims`

OpenFEMA limits an individual API response to 1,000 records. The application shows source metadata counts and labels analyses as partial when a request contains more matching records than were retrieved.

## Application API routes

- `GET /api/health`
- `GET /api/recent?limit=12`
- `GET /api/search?q=Hurricane%20Ian&state=FL&type=Hurricane&limit=60`
- `GET /api/disaster/4673`
- `GET /api/state/FL?limit=500`
- `GET /api/county/CA?area=Los%20Angeles%20(County)&fips=06037&limit=500`
- `GET /api/hazard/Flood?limit=500`
- `GET /api/year/2024?limit=500`

The Cloudflare function includes:

- input validation and escaped OData filters;
- selected-field requests to limit response size;
- grouping of designated-area rows by disaster number;
- assistance and claim aggregation;
- explicit partial-data behavior;
- edge caching with stale-while-revalidate;
- upstream timeout and error handling;
- a descriptive application `User-Agent`.

Run the mocked API route checks without contacting FEMA:

```bash
npm run check:api
```

## Generate thousands of routes

The project ships with a representative county catalog and empty live-generated catalogs. Before a large launch, fetch current OpenFEMA declaration rows and derive event and county routes:

```bash
FEMA_PAGES=20 npm run generate:catalog
npm run build
```

Each generator page requests 1,000 declaration rows. Increase `FEMA_PAGES` gradually while respecting the public service and checking the dataset size:

```bash
FEMA_PAGES=100 npm run generate:catalog
```

The generator writes:

- `src/data/generated-disasters.json`
- `src/data/generated-counties.json`

Only official designated areas ending in `(County)` are added to the generated county catalog. Parishes, boroughs, tribal areas and independent cities should receive separate route templates before being included.

## Programmatic SEO controls

Before releasing a large generated catalog:

1. Generate from the current official dataset.
2. Confirm each county route matches the exact OpenFEMA designated-area value.
3. Exclude empty, failed or thin pages from the sitemap.
4. Keep search pages and error pages `noindex`.
5. Preserve one canonical route per disaster number and county/state combination.
6. Add original explanations, limitations, related links and useful summaries to every template.
7. Never publish a declaration count as a property-risk or severity score.
8. Release sitemap URLs gradually and monitor Search Console.
9. Rebuild after important schema or source-data changes.

The default source catalog produces more than 250 indexable route shells before any live disaster catalog is generated.

## AdSense preparation

Advertising is disabled by default. After site approval, configure:

```text
VITE_ADSENSE_CLIENT=ca-pub-xxxxxxxxxxxxxxxx
VITE_ADSENSE_SLOT=xxxxxxxxxx
```

Then add the official AdSense loader to `index.html`, implement consent controls where required, and update the privacy and cookie disclosures to match the actual configuration.

Do not place ads on empty, error, search, emergency-guidance or thin generated pages. Ads must never appear to be FEMA instructions or government endorsements.

## Domain and email values

The project currently uses:

```text
https://disasterhistoryatlas.com
hello@disasterhistoryatlas.com
```

Update these values in:

- `src/config/site.js`
- `index.html`
- `public/robots.txt`
- `scripts/prerender.mjs`
- the Cloudflare Function `User-Agent`

## Important limitations

DisasterHistory Atlas is independent and is not endorsed by FEMA. It is not an emergency service, flood-map lookup, property-risk model, insurance quote, legal opinion or assistance-eligibility tool. Declarations represent federal actions and designated areas, while NFIP claims represent only redacted program transactions. Always verify current warnings, declarations, flood zones, assistance requirements and insurance information through official sources.
