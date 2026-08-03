# TaxCalcHub — Free 2026 Tax Calculators

A static, SEO-optimized tax calculator website with 6 calculators covering federal income tax, self-employment tax, state tax, tax refunds, withholding, and tax bracket visualization.

## Features

- ✅ **6 Tax Calculators** — Federal, Self-Employment, State (all 50 states + DC), Refund, Withholding, Bracket Visualizer
- ✅ **2026 IRS Data** — Updated brackets, deductions, and contribution limits
- ✅ **Pure Frontend** — No backend, no database, no API keys needed
- ✅ **AdSense Ready** — 5 ad slots pre-configured (replace `ca-pub-XXXXXXXXXXXXXXXX` with your ID)
- ✅ **SEO Optimized** — Schema.org markup, sitemap, canonical URLs, meta tags
- ✅ **PWA Ready** — Web manifest included
- ✅ **Mobile Responsive** — Works on all devices
- ✅ **Accessible** — WCAG 2.1 AA compliant

## Files

| File | Purpose |
|------|---------|
| `index.html` | Main page with all 6 calculators |
| `styles.css` | Complete stylesheet (mobile-first) |
| `calculator.js` | All tax calculation logic |
| `sitemap.xml` | SEO sitemap |
| `robots.txt` | Crawler instructions |
| `manifest.json` | PWA manifest |
| `.htaccess` | Apache rewrite rules & caching |

## Deployment

### Option 1: Static Hosting (Recommended)
Upload all files to any static host:
- **Netlify** — Drag & drop, free SSL, CDN
- **Vercel** — Git push deploy, free tier
- **Cloudflare Pages** — Free, fast CDN
- **GitHub Pages** — Free, integrated with Git
- **Firebase Hosting** — Free tier, fast CDN

### Option 2: CDN
Upload to:
- AWS S3 + CloudFront
- Google Cloud Storage + Cloud CDN
- Azure Blob Storage + CDN

### Option 3: Traditional Hosting
Upload to any Apache/Nginx server. The `.htaccess` file handles SPA routing.

## AdSense Setup

1. Replace all instances of `ca-pub-XXXXXXXXXXXXXXXX` with your actual AdSense publisher ID
2. Replace ad slot IDs (`TOP_BANNER`, `MID_CONTENT`, etc.) with your actual ad slot IDs
3. The lazy loading script ensures ads only load when visible (improves Core Web Vitals)

## SEO Checklist

- [ ] Update `canonical` URL to your actual domain
- [ ] Update `og:url` in meta tags
- [ ] Update sitemap.xml URLs
- [ ] Submit sitemap to Google Search Console
- [ ] Add Google Analytics 4 tracking code (optional)
- [ ] Create social media preview images (1200x630)

## State Tax Data Notes

State tax brackets are simplified estimates for 2026. Some states have:
- Local income taxes (not included)
- Special deductions/credits (not included)
- Reciprocal agreements (not included)

Always verify with your state's revenue department for exact calculations.

## Disclaimer

All calculations are estimates for **educational purposes only**. This is not tax advice. Always consult a qualified tax professional or use official IRS forms for filing.

## License

MIT License — Free to use, modify, and deploy.
