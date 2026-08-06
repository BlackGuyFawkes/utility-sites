# Automatic API updates

The old GitHub page-generation system has been retired.

## New system

- Cloudflare Worker schedules run every eight hours.
- Each schedule handles four sites.
- The Worker calls the external APIs.
- New records are inserted into D1.
- Existing records are updated without being duplicated.
- The websites read directly from D1.
- New API data does not rebuild or redeploy the websites.

The four schedules are staggered at minutes 7, 17, 27 and 37 every eight hours, using UTC.

## Website display

Each API-backed homepage now contains a **Newest information** section:

- newest database records appear first;
- older records load as the visitor scrolls;
- a **Load older updates** button is also available;
- every record has a permanent `/updates/SLUG` page;
- API images are displayed using their external image URLs; records without images receive an automatic branded cover.

## Deployment

A website is rebuilt only when its design or code changes. Database imports happen separately through the scheduled Worker.

See `D1_PUBLISHING_SETUP.md` for installation steps.
