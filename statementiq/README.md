# StatementIQ

Privacy-first, in-browser analyzer for **bank statements** and **ADP paystubs**.
React + Vite, deployed to Cloudflare Pages. No data ever leaves the browser.

## Run locally

```bash
npm install
npm run dev
```

## Build & deploy (Cloudflare Pages)

```bash
node scripts/gen-sitemap.mjs   # regenerate sitemap if pages change
npm run build                  # outputs to dist/
```

Cloudflare Pages settings:
- **Build command:** `npm run build`
- **Output directory:** `dist`
- `public/_redirects` handles SPA routing (all paths → index.html, 200).

## ⚠️ Before going live

1. **Swap the domain.** Edit `SITE.domain` in `src/lib/siteConfig.js`, then rerun
   `node scripts/gen-sitemap.mjs`. Everything (canonicals, sitemap, OG, robots) derives from it.
   Also update the `Sitemap:` line in `public/robots.txt`.
2. Replace the contact email in `src/pages/Info.jsx`.
3. Add your AdSense publisher snippet once approved.

## Architecture

- `src/lib/siteConfig.js` — single source of truth for routes + per-page SEO metadata.
- `src/lib/useSeo.js` — sets title/meta/canonical/OG/Twitter/JSON-LD per route.
- `src/parsers/` — all client-side parsing:
  - `pdf.js` (pdfjs text extraction, lazy-loaded)
  - `detect.js` (bank vs. paystub detection)
  - `bank.js` / `paystub.js` (format-specific parsers)
  - `utils.js` (money/date parsing, categorization, recurrence detection)
  - `advice.js` (plain-English observations)
  - `index.js` (intake orchestrator)
- `src/components/` — Analyzer (upload/paste UI), dashboards, layout.
- `src/pages/` — routed pages, one `<h1>` each.

## Phase status (per build checklist)

- [x] **Phase 1 — Technical:** per-page title/meta, canonicals, robots.txt, sitemap.xml,
      OG + Twitter cards, favicon (SVG+PNG), 404 page, one H1/page, Schema.org JSON-LD
      (WebApplication + FAQPage), mobile responsive. *(Lighthouse score to be measured post-deploy.)*
- [x] **Phase 2 — AdSense readiness:** About, Contact, Privacy Policy, Terms, Cookie Policy, Disclaimer.
- [x] **Phase 3 — Content quality:** intro copy, results explanations, FAQs, internal links.
      No placeholder/Lorem, no empty/duplicate pages.
- [ ] Phase 4 — UX (dark/light done; full pass pending)
- [ ] Phase 5 — Google readiness (verify post-deploy)
- [ ] Phase 6 — Performance (Lighthouse 90+, verify post-deploy)
- [x] **Phase 7 — Site-specific depth:** categorization expanded from 16 to 21 categories
      (added Travel, Kids & Family, Pets, Charity & Gifts, Personal Care) with a much larger
      merchant library (US + Canadian). Paystub gained a **statutory FICA rate check** —
      compares withheld Social Security (6.2%) and Medicare (1.45%) against gross pay and flags
      discrepancies, with a dedicated dashboard panel. Bank gained **duplicate-charge detection**
      (same merchant + amount within 3 days) with its own panel. Advice engine now **annualizes**
      figures (subscriptions/year, fees/year, category spend/year) and benchmarks savings rate
      against the 10–20% guidepost. Fixed a money-parsing bug where whole-dollar amounts
      (e.g. `2900`) were misread. All FAQ JSON-LD kept in sync between runtime and prerender.

## Verified in this build

- All JS modules pass `node --check`.
- All JSX files transform cleanly via esbuild; full app bundles with no unresolved imports.
- All relative imports resolve to real exports.
- Parsers unit-tested: bank CSV/PDF-lines, ADP paystub, 21-category classification,
  duplicate detection, FICA validation (correct + incorrect stubs), and whole-dollar amounts.
- Exactly one `<h1>` per rendered route; `useSeo` on every page.
- Prerender emits valid, unique per-route SEO + JSON-LD (6 FAQs each on tool pages).

## Cannot be verified in the sandbox (no network/browser)

- Actual Lighthouse scores (Phases 1 & 6) — run after deploying to Pages.
- Live `npm install` + `vite build` — dependencies pinned in package.json.
