# D1 rebuild report

## Sites converted

The D1 publishing system was added to these 16 sites:

- AnimeUniverse
- AnimeIndex
- Book Atlas
- CryptoPulse
- Food Atlas
- PetBreedAtlas
- SymptomWiki
- WeatherAtlas
- BankScope
- CollegeValue Atlas
- ComplaintSignal
- DisasterHistory Atlas
- EcoCompliance Atlas
- FilingMetrics
- MarketEntry Atlas
- RecallRadar

## What each site now has

- A homepage feed showing the newest D1 records first
- Automatic loading of older records while scrolling
- A manual **Load older updates** button
- External API images, with an automatically generated branded cover when no image is available
- Permanent dynamic pages at `/updates/SLUG`
- JSON routes at `/api/updates`
- A database status route at `/api/d1-status`
- A main sitemap that includes both original pages and dynamic database sitemaps
- A D1 binding in `wrangler.toml`

## Automatic publisher

The Cloudflare Worker in `automation/d1-publisher`:

- runs each site every eight hours;
- calls the site's external API;
- inserts new records;
- updates existing records;
- keeps old records;
- prevents duplicates using the external API record ID;
- keeps a separate progress cursor for every site.

## Database count

Eight D1 databases are used. This stays below Cloudflare's free limit of ten databases while keeping high-growth topics separated.

## Deployment behavior

The sites rebuild only when their code changes. API imports do not rebuild the websites.

The GitHub deployment workflow now:

1. creates or finds the eight D1 databases;
2. initializes their tables;
3. connects each site to the correct database;
4. builds and deploys changed sites;
5. deploys the scheduled D1 publisher.
