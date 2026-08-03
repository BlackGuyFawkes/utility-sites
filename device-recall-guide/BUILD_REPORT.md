# DeviceRecall Guide — build report

## Completed checks

- 37 React source files inspected.
- 115 relative imports resolved with no missing modules.
- 44 JavaScript, JSX, and MJS files passed TypeScript syntax transpilation.
- All project JSON files parsed successfully.
- Cloudflare Pages Function mock tests passed for:
  - recall list and filters
  - recall-number detail lookup across Device Recall and Device Enforcement endpoints
  - product-code lookup with classification context
  - aggregation counts
  - invalid-query handling
  - unknown-action 404 handling
- Sitemap generation passed with 41 starter indexable URLs.
- Search and legal/utility pages are excluded from the sitemap where appropriate.
- Static-route simulation generated 41 route shells plus `404.html`.
- Route shells received unique titles, descriptions, canonicals, Open Graph fields, Twitter fields, and robots directives.
- No placeholder “Lorem Ipsum” copy is present.
- Fictional fallback records are visibly labeled and pages using them are marked `noindex` at runtime.

## Production compilation limitation

A complete `npm install` and Vite production compilation could not be performed in this sandbox because its internal npm registry returned HTTP 404 for the public `react` package. This is an environment limitation rather than a detected source-code failure.

Run on a normal machine or in Cloudflare Pages:

```bash
npm install
npm run check
```

## Lighthouse status

Lighthouse could not be executed without a compiled browser bundle. The site is designed for a 90+ target with semantic HTML, responsive CSS, no required images, minimal dependencies, reduced-motion support, accessible focus states, and disabled advertising by default, but no score is claimed until the deployed site is tested.

## Required launch actions

1. Set `VITE_SITE_URL` to the real HTTPS domain.
2. Add `OPENFDA_API_KEY` as a Cloudflare Pages secret.
3. Run `npm run generate:catalog` with the desired import limits.
4. Build and review generated pages for thin or duplicated content.
5. Replace the contact placeholder with a monitored contact method.
6. Run Lighthouse and fix any deployment-specific findings.
7. Add AdSense settings only after content review and approval readiness.
