# FilingMetrics build report

## Delivered scope

- React + Vite application
- Cloudflare Pages Function for SEC EDGAR access
- Company search and directory
- Company profiles, metric histories, filing archives, and comparison route
- Mobile-responsive light/dark interface
- SEO metadata, canonical URLs, structured data, sitemap, robots file, route shells, and custom 404 handling
- About, Contact, Methodology, Data Sources, Editorial Policy, Privacy, Terms, Cookie Policy, and Disclaimer pages
- AdSense component disabled until a valid publisher configuration is supplied
- Starter catalog containing 12 widely followed SEC filers
- Catalog generator for up to thousands of company routes

## Validation completed

- 36 JavaScript, JSX, and MJS files parsed successfully with the TypeScript parser.
- 70 relative imports resolved successfully.
- All JSON files parsed successfully.
- Required project-file and placeholder scan passed.
- Cloudflare Function mock tests passed for company search, company facts, form-filtered filings, invalid CIK handling, and unsupported HTTP methods.
- Static route-shell simulation generated 149 HTML files, including the root document.
- Sitemap validation passed with 147 indexable URLs.
- Search and comparison route shells include `noindex,follow` and are excluded from the sitemap.
- Company and metric pages automatically become `noindex,follow` when live data is unavailable or insufficient.

## Full-build limitation

A complete `npm install && npm run build` could not be performed in this sandbox because its internal npm registry returned HTTP 404 for `@vitejs/plugin-react`. This is an environment limitation, not a source-code error. Run the following after extracting the project in a normal Node 20+ environment:

```bash
npm install
npm run check
```

## Required production setting

Configure this Cloudflare Pages secret before enabling live SEC requests:

```text
SEC_USER_AGENT=FilingMetrics your-monitored-email@example.com
```

The SEC requires a declared application identity and currently limits automated access to no more than 10 requests per second.
