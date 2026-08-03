# EcoCompliance Atlas

EcoCompliance Atlas is a Vite + React programmatic SEO site for public U.S. EPA Enforcement and Compliance History Online (ECHO) records.

It provides:

- Facility search and filter directory
- Source-linked facility profiles
- State and selected city pages
- NAICS industry pages
- Clean Air Act, Clean Water Act, hazardous-waste, drinking-water and TRI program pages
- Serious-compliance screening page with strong interpretation guardrails
- Light/dark mode, responsive navigation and accessible forms
- Unique runtime metadata, canonicals, social tags, JSON-LD, sitemap, robots file and static route shells
- About, methodology, source, editorial, privacy, terms, cookie, disclaimer and contact pages
- Optional AdSense component disabled until valid publisher settings are provided
- Fictional fallback data that is clearly labeled and automatically noindexed

## Official API

The Cloudflare Pages Function uses EPA ECHO's public GET/REST-like search services. No API key is required. EPA instructs developers to use ECHO Data Downloads for large-volume data rather than repeatedly calling the live web services.

Default service base:

```text
https://echodata.epa.gov/echo/echo_rest_services
```

Override it only if EPA changes the documented host:

```text
ECHO_API_BASE=https://echodata.epa.gov/echo/echo_rest_services
```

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

No API key is needed. The function is deployed from `functions/api/echo.js`.

## Catalog generation

The starter catalog contains state, industry, program and selected city routes. Facility examples are fictional and omitted from the sitemap while `preview` is true.

For a small live catalog test:

```bash
ECHO_PAGES=2 ECHO_PAGE_SIZE=1000 npm run generate:catalog
npm run build
```

For tens or hundreds of thousands of pages, download and process the official ECHO bulk files instead of looping through live REST calls. Add only pages with stable IDs, sufficient fields, explanatory content and useful internal links.

## Validation

```bash
npm run check:structure
npm run check:syntax
npm run check:api
npm run build
```

## Indexing and AdSense rules

- Search, company-name search, utility/legal pages and fallback previews are `noindex`.
- Never publish thousands of empty or near-duplicate pages.
- Do not create an unsupported facility, company, city or industry “safety score.”
- Keep the official source link visible on live facility profiles.
- Explain that counts use different program definitions and time windows.
- Replace placeholder domain and contact details before deployment.
- Enable ads only after real pages are manually reviewed and required consent tools are in place.

## Disclaimer

The site is independent and is not affiliated with or endorsed by EPA. ECHO records are useful for screening and research, but they are not a current health-risk assessment, legal conclusion or complete record of every federal, state, local or tribal matter.
