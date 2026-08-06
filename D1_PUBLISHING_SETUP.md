# D1 publishing setup

## What changed

The 16 API-backed sites now use the same publishing system:

1. One Cloudflare Worker uses four staggered schedules. Every site still updates once every eight hours.
2. It calls each site's external API.
3. It saves new records in the D1 database assigned to that site.
4. Existing records are updated instead of duplicated.
5. The homepage shows the newest records first.
6. Older records load as the visitor scrolls.
7. Every record has a permanent `/updates/...` page.
8. No website rebuild is needed when new data arrives.

Images are displayed from the image URLs supplied by the APIs. When an API does not provide an image, the site creates a branded SVG cover automatically. The actual image files are not stored in D1.

## First setup

### 1. Create an API token

The Cloudflare API token needs:

- D1: Edit
- Workers Scripts: Edit
- Account Settings: Read
- Cloudflare Pages: Edit

### 2. Create and connect the databases

From the repository root:

```bash
export CLOUDFLARE_ACCOUNT_ID="your-account-id"
export CLOUDFLARE_API_TOKEN="your-api-token"
node automation/setup-cloudflare-d1.mjs
```

The script creates eight D1 databases, initializes their tables, and writes the real database IDs into every `wrangler.toml` file.

### 3. Deploy the sites once

Push the updated repository to GitHub. The existing Pages deployment workflow will rebuild each changed site one time so its new Pages Functions and D1 binding are installed.

### 4. Deploy the scheduled publisher

```bash
cd automation/d1-publisher
npm install
npx wrangler deploy
npx wrangler secret put ADMIN_TOKEN
npx wrangler secret put SEC_USER_AGENT
```

For `SEC_USER_AGENT`, use a value such as:

```text
FilingMetrics your-email@example.com
```

Optional API keys are listed in `.dev.vars.example`.

### 5. Run the first import

Open the publisher's `/run` URL with the admin token, or run the Worker from the Cloudflare dashboard. After the first import, visit any site's `/api/d1-status` page to confirm that records were added.

## Useful URLs on every site

- `/api/updates` — newest records as JSON
- `/api/d1-status` — database and last-run status
- `/updates/RECORD-SLUG` — permanent content page
- `/sitemap.xml` — main sitemap index containing original pages and D1 pages
- `/sitemap-updates.xml` — sitemap index for database pages only
- `/update-image.svg` — automatic cover image used when an API has no image

## Growth

The sites are spread across eight D1 databases. Every query is filtered by site, so records never mix between websites. Old records stay in the database. The scheduled publisher uses a saved cursor so later runs keep discovering new records instead of starting from the beginning every time.

When a shared database approaches its size limit, the busiest site can be moved into a separate D1 database without changing the others.
