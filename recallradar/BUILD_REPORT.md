# Build report — RecallRadar Home

Validation date: 2026-08-01

## Completed checks

- Project structure: **passed**
  - 14 required files confirmed
  - 64 total project files checked
- JavaScript/JSX syntax transpilation: **passed**
  - 48 JavaScript, JSX, and MJS files parsed
  - 146 relative imports resolved
- Cloudflare Pages Function mock tests: **passed**
  - Recent/list response mapping
  - Detail lookup
  - Category lookup
  - Out-of-scope record exclusion
  - Unknown-action 404
  - Unsupported-method 405
- SEO generation: **passed**
  - 80 sitemap URLs generated
  - 80 static route shells simulated
  - 80 unique titles
  - 80 unique descriptions
  - 80 unique canonical URLs
  - Custom 404 shell generated
- Placeholder/stale-content scan: **passed**
- JSON catalog validation: **passed**

## Production compilation limitation

A complete Vite production compilation could not be run in this sandbox because its internal npm registry returned HTTP 404 for `@vitejs/plugin-react`. The failure occurred before dependency installation, not while compiling the project source.

Run the final production check in a normal Node 20+ environment:

```bash
npm install
npm run check
```

## Cloudflare Pages settings

```text
Build command: npm run build
Output directory: dist
Node version: 20+
```

No API key or secret is required. Recommended environment variable:

```text
VITE_SITE_URL=https://your-final-domain.example
```

Optional upstream override:

```text
CPSC_API_BASE=https://www.saferproducts.gov/RestWebServices/Recall
```

## Catalog expansion

```bash
CATALOG_YEAR_START=2024 CATALOG_YEAR_END=2026 npm run generate:catalog
npm run build
```

Review generated records and pages before indexing them at scale.
