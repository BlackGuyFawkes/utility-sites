# D1 publisher

This Cloudflare Worker runs every eight hours. It calls the external APIs, saves new records in the correct D1 database for each site, and updates records that already exist.

It does not rebuild any website.

## Commands

```bash
npm install
npx wrangler deploy
```

Set the required runtime secrets after deployment:

```bash
npx wrangler secret put ADMIN_TOKEN
npx wrangler secret put SEC_USER_AGENT
```

Optional API keys can be added the same way. See `.dev.vars.example`.

## Manual checks

- `GET /health` shows the configured sites.
- `POST /run` runs every site when the request contains `Authorization: Bearer YOUR_ADMIN_TOKEN`.
- `POST /run?site=recallradar` runs one site.

The four groups run at minutes 7, 17, 27, and 37 every eight hours (UTC). Each site belongs to one group.
