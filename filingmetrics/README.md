# FilingMetrics

FilingMetrics is a mobile-first React/Vite site for researching public-company financial facts and filing histories using official SEC EDGAR data.

## What is included

- Search by company name, ticker, or CIK
- Company profiles with normalized annual facts
- Revenue, net income, operating income, assets, liabilities, cash, operating cash flow, capital expenditures, and shares outstanding
- Recent filing archives with form filters and direct SEC document links
- Metric directory and company comparison routes
- Dark/light mode, responsive navigation, accessible tables, and custom error states
- Unique runtime metadata, canonical URLs, Open Graph tags, JSON-LD, breadcrumbs, `robots.txt`, and generated sitemap
- About, Contact, Methodology, Data Sources, Editorial Policy, Privacy, Terms, Cookie Policy, and Disclaimer pages
- Cloudflare Pages Function proxy with caching, timeouts, normalized responses, and SEC fair-access safeguards
- AdSense placeholder component that stays disabled until a publisher client is configured

## Data source and access requirements

The application uses:

- `https://data.sec.gov/submissions/CIK##########.json`
- `https://data.sec.gov/api/xbrl/companyfacts/CIK##########.json`
- `https://www.sec.gov/files/company_tickers_exchange.json`

The SEC requires automated clients to identify themselves and currently limits automated access to no more than 10 requests per second. Configure a monitored contact address in `SEC_USER_AGENT`.

FilingMetrics is not affiliated with or endorsed by the SEC. It does not provide investment, legal, tax, or accounting advice.

## Local setup

```bash
npm install
cp .env.example .env.local
npm run dev
```

Vite does not run Cloudflare Pages Functions by itself. For full local API testing, use Wrangler Pages:

```bash
npm run build
npx wrangler pages dev dist
```

Set the server-side variable before running Wrangler:

```bash
export SEC_USER_AGENT="FilingMetrics your-monitored-email@example.com"
```

Do not prefix this variable with `VITE_`; it must remain server-side.

## Cloudflare Pages deployment

Use these settings:

```text
Build command: npm run build
Build output directory: dist
Node version: 20+
```

Add this encrypted environment variable in Cloudflare Pages:

```text
SEC_USER_AGENT=FilingMetrics your-monitored-email@example.com
```

Recommended public variables:

```text
VITE_SITE_URL=https://your-real-domain.example
VITE_CONTACT_EMAIL=your-published-support-email@example.com
```

Leave `VITE_ADSENSE_CLIENT` empty until the site is complete, policy pages are correct, and AdSense has approved the property.

After setting the real domain, update the sitemap and `public/robots.txt`:

```bash
VITE_SITE_URL=https://your-real-domain.example npm run build
```

## Generate a larger company catalog

The starter package contains 12 major filers for testing. To create thousands of company routes:

```bash
SEC_USER_AGENT="FilingMetrics your-email@example.com" \
COMPANY_LIMIT=2500 \
npm run generate:catalog

VITE_SITE_URL=https://your-real-domain.example npm run build
```

Expand gradually. Do not submit thousands of empty pages. Company pages with insufficient useful data should be noindexed or omitted from the sitemap.

## SEO and content safeguards

- Search and comparison routes are `noindex,follow` and excluded from the sitemap.
- Metric pages with fewer than two annual observations become `noindex,follow` at runtime.
- Missing values are never estimated.
- The site uses neutral descriptions rather than investment ratings or price predictions.
- Every data page includes methodology context, related links, and access to source filings.
- Static route shells are generated after the Vite build so Cloudflare can return HTTP 200 for known routes.

## Validation

```bash
npm run check
```

This checks required files, scans for prohibited placeholders and exposed SEC client variables, builds the Vite application, generates route shells, and validates the starter sitemap workflow.
