# DeviceRecall Guide

DeviceRecall Guide is a Vite + React programmatic SEO site for public FDA medical-device recall records. It combines three official openFDA datasets through a server-side Cloudflare Pages Function:

- Device Recall API: `https://open.fda.gov/apis/device/recall/`
- Device Enforcement API: `https://open.fda.gov/apis/device/enforcement/`
- Device Classification API: `https://open.fda.gov/apis/device/classification/`

The site is informational only. It does not provide medical advice or a device/manufacturer safety score.

## What is included

- Recall search and filter directory
- Recall-number detail pages
- Manufacturer recall profiles
- Product-code classification and recall pages
- FDA medical-specialty panel pages
- Device-class and posting-year archives
- Light/dark mode and responsive navigation
- Unique runtime titles, descriptions, canonicals, Open Graph, Twitter cards, breadcrumbs, and JSON-LD
- `robots.txt`, generated `sitemap.xml`, custom 404, security headers, and static route shells
- About, methodology, data sources, editorial policy, privacy, terms, cookies, disclaimer, and contact pages
- Optional AdSense component disabled until real publisher values are configured
- Clearly labeled fictional fallback records; any page using them is marked `noindex`

## Local setup

```bash
npm install
cp .env.example .env
npm run dev
```

A key is optional for basic openFDA requests but strongly recommended for production. Get one free at:

`https://open.fda.gov/apis/authentication/`

Add it locally:

```text
OPENFDA_API_KEY=your_free_key
VITE_SITE_URL=https://your-final-domain.example
```

For Cloudflare Pages, add `OPENFDA_API_KEY` as an encrypted project secret. The browser never receives it.

## Cloudflare Pages settings

```text
Build command: npm run build
Output directory: dist
Node version: 20+
```

The API Function lives at `functions/api/openfda.js` and is deployed automatically by Cloudflare Pages.

## Generate the programmatic catalog

The starter catalog is intentionally empty. The live routes still work, but imported manufacturer, product-code, and recall URLs will not enter the sitemap until catalog generation runs.

```bash
OPENFDA_API_KEY="your-key" \
CLASSIFICATION_PAGES=3 \
RECALL_PAGES=5 \
npm run generate:catalog

npm run build
```

Each page retrieves up to 1,000 records. openFDA limits `skip` to 25,000, so each dataset is capped at 25 pages through this generator. For a larger archive, use openFDA bulk downloads and adapt the generator.

## Validation

```bash
npm run check:structure
npm run check:syntax
npm run build
```

`npm run check` runs all three.

## SEO and indexing rules

Indexable templates contain:

- Unique intent-specific title and description
- One H1
- Explanatory text and interpretation limits
- Internal links
- FAQ content where useful
- Canonical URL and structured data
- Official source links on live record pages

Search-result pages, contact/legal utility pages, missing classifications, and fictional fallback pages are `noindex`. Do not submit thousands of thin URLs merely because the API can generate them.

## Medical-safety rules

- Never tell users to stop a medically necessary device based only on a database result.
- Explain that a recall may involve correction, labeling, inspection, replacement, removal, or software action.
- Keep device class separate from recall class.
- Do not rank manufacturers by raw recall count.
- Link to the FDA record and instruct users to verify exact models, lots, serial ranges, and manufacturer instructions.

## AdSense preparation

Advertising is disabled unless both variables are present:

```text
VITE_ADSENSE_CLIENT=ca-pub-...
VITE_ADSENSE_SLOT=...
```

Before enabling ads:

1. Replace the placeholder domain everywhere.
2. Add a monitored contact method.
3. Publish real editorial ownership details.
4. Generate and review live catalog pages.
5. Remove or improve thin pages.
6. Implement any legally required consent mechanism.
7. Rename `public/ads.txt.example` to `public/ads.txt` and insert the approved publisher ID.

## Important limitation

The application was designed around the current openFDA field model, but source fields and availability can change. The official FDA record controls whenever it conflicts with this site.
