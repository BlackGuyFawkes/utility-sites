import { useEffect } from 'react';
import { SITE, canonical } from './siteConfig.js';

function upsertMeta(attr, key, content) {
  let el = document.head.querySelector(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertLink(rel, href) {
  let el = document.head.querySelector(`link[rel="${rel}"]`);
  if (!el) {
    el = document.createElement('link');
    el.setAttribute('rel', rel);
    document.head.appendChild(el);
  }
  el.setAttribute('href', href);
}

function upsertJsonLd(id, data) {
  let el = document.getElementById(id);
  if (!el) {
    el = document.createElement('script');
    el.type = 'application/ld+json';
    el.id = id;
    document.head.appendChild(el);
  }
  el.textContent = JSON.stringify(data);
}

// page: { path, title, description }
// jsonLd: optional array of Schema.org objects to attach for this page
export function useSeo(page, jsonLd) {
  useEffect(() => {
    const url = canonical(page.path);
    document.title = page.title;

    upsertMeta('name', 'description', page.description);
    upsertLink('canonical', url);

    // Open Graph
    upsertMeta('property', 'og:type', 'website');
    upsertMeta('property', 'og:site_name', SITE.name);
    upsertMeta('property', 'og:title', page.title);
    upsertMeta('property', 'og:description', page.description);
    upsertMeta('property', 'og:url', url);
    upsertMeta('property', 'og:image', `${SITE.domain}${SITE.ogImage}`);
    upsertMeta('property', 'og:locale', SITE.locale);

    // Twitter
    upsertMeta('name', 'twitter:card', 'summary_large_image');
    upsertMeta('name', 'twitter:title', page.title);
    upsertMeta('name', 'twitter:description', page.description);
    upsertMeta('name', 'twitter:image', `${SITE.domain}${SITE.ogImage}`);
    upsertMeta('name', 'twitter:site', SITE.twitterHandle);

    const graph = Array.isArray(jsonLd) ? jsonLd : [];
    upsertJsonLd('ld-page', {
      '@context': 'https://schema.org',
      '@graph': graph.length ? graph : [{ '@type': 'WebPage', name: page.title, url }],
    });
  }, [page, jsonLd]);
}
