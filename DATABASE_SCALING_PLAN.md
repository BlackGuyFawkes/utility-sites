# D1 database arrangement

The 16 API-backed websites are spread across eight D1 databases:

| Database | Sites |
|---|---|
| `anime-content` | AnimeUniverse, AnimeIndex |
| `reference-content` | Book Atlas, Food Atlas, PetBreedAtlas |
| `live-snapshots` | CryptoPulse, WeatherAtlas |
| `health-content` | SymptomWiki |
| `finance-content` | BankScope, CollegeValue Atlas, FilingMetrics |
| `consumer-content` | ComplaintSignal, RecallRadar |
| `government-content` | DisasterHistory Atlas, EcoCompliance Atlas |
| `market-content` | MarketEntry Atlas |

Every row includes a `source_key`. Every website query filters by that key, so websites sharing a database do not show each other's records.

This arrangement fits within Cloudflare's free limit of ten D1 databases. On the paid plan, any fast-growing site can be moved into its own database later.

## What D1 stores

D1 stores titles, summaries, page slugs, dates, categories, full structured content, source links and external image URLs. It does not store the actual image files.

## Duplicate prevention

The database has unique rules for:

```text
source_key + source_id
source_key + slug
```

An API record that already exists is updated. A genuinely new API record creates a new page.

## Large growth

Each paid D1 database has its own size limit. When a shared database gets close to that limit, move its busiest site into a new database and keep the same page routes.
