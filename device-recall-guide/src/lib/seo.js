const SITE_URL = (import.meta.env.VITE_SITE_URL || 'https://your-final-domain.example').replace(/\/$/, '');
const DEFAULT_IMAGE = `${SITE_URL}/social-card.svg`;

function setMeta(selector, attributes) {
  let element = document.head.querySelector(selector);
  if (!element) {
    element = document.createElement('meta');
    document.head.appendChild(element);
  }
  Object.entries(attributes).forEach(([key, value]) => element.setAttribute(key, value));
}

function setLink(rel, href) {
  let element = document.head.querySelector(`link[rel="${rel}"]`);
  if (!element) {
    element = document.createElement('link');
    element.rel = rel;
    document.head.appendChild(element);
  }
  element.href = href;
}

export function applySeo({ title, description, path = '/', noindex = false, type = 'website', schema }) {
  const fullTitle = title.includes('DeviceRecall Guide') ? title : `${title} | DeviceRecall Guide`;
  const canonical = new URL(path, SITE_URL).toString();
  document.title = fullTitle;
  setMeta('meta[name="description"]', { name: 'description', content: description });
  setMeta('meta[name="robots"]', { name: 'robots', content: noindex ? 'noindex,follow' : 'index,follow,max-image-preview:large' });
  setMeta('meta[property="og:title"]', { property: 'og:title', content: fullTitle });
  setMeta('meta[property="og:description"]', { property: 'og:description', content: description });
  setMeta('meta[property="og:type"]', { property: 'og:type', content: type });
  setMeta('meta[property="og:url"]', { property: 'og:url', content: canonical });
  setMeta('meta[property="og:image"]', { property: 'og:image', content: DEFAULT_IMAGE });
  setMeta('meta[name="twitter:card"]', { name: 'twitter:card', content: 'summary_large_image' });
  setMeta('meta[name="twitter:title"]', { name: 'twitter:title', content: fullTitle });
  setMeta('meta[name="twitter:description"]', { name: 'twitter:description', content: description });
  setMeta('meta[name="twitter:image"]', { name: 'twitter:image', content: DEFAULT_IMAGE });
  setLink('canonical', canonical);
  document.querySelectorAll('script[data-device-recall-schema]').forEach((node) => node.remove());
  if (schema) {
    const script = document.createElement('script');
    script.type = 'application/ld+json';
    script.dataset.deviceRecallSchema = 'true';
    script.textContent = JSON.stringify(schema);
    document.head.appendChild(script);
  }
}

export function websiteSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: 'DeviceRecall Guide',
    url: SITE_URL,
    description: 'FDA medical-device recall records organized by product, manufacturer, class, specialty, and year.',
    potentialAction: {
      '@type': 'SearchAction',
      target: `${SITE_URL}/search?q={search_term_string}`,
      'query-input': 'required name=search_term_string',
    },
  };
}

export function breadcrumbsSchema(items) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.label,
      item: new URL(item.to, SITE_URL).toString(),
    })),
  };
}

export function datasetSchema({ name, description, path, temporalCoverage }) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Dataset',
    name,
    description,
    url: new URL(path, SITE_URL).toString(),
    creator: { '@type': 'GovernmentOrganization', name: 'U.S. Food and Drug Administration' },
    temporalCoverage,
    license: 'https://open.fda.gov/terms/',
    isAccessibleForFree: true,
  };
}

export function articleSchema({ headline, description, path, datePublished, dateModified }) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline,
    description,
    url: new URL(path, SITE_URL).toString(),
    datePublished: datePublished || undefined,
    dateModified: dateModified || datePublished || undefined,
    author: { '@type': 'Organization', name: 'DeviceRecall Guide' },
    publisher: { '@type': 'Organization', name: 'DeviceRecall Guide' },
  };
}
