const DEFAULT_SITE_URL = import.meta.env.VITE_SITE_URL || window.location.origin;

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

export function applySeo({
  title,
  description,
  path = window.location.pathname,
  noindex = false,
  type = 'website',
  schema = null,
}) {
  const fullTitle = title.includes('FilingMetrics') ? title : `${title} | FilingMetrics`;
  const canonical = new URL(path, DEFAULT_SITE_URL).toString();
  const image = new URL('/social-card.svg', DEFAULT_SITE_URL).toString();

  document.title = fullTitle;
  setMeta('meta[name="description"]', { name: 'description', content: description });
  setMeta('meta[name="robots"]', {
    name: 'robots',
    content: noindex ? 'noindex,follow' : 'index,follow,max-image-preview:large',
  });
  setMeta('meta[property="og:title"]', { property: 'og:title', content: fullTitle });
  setMeta('meta[property="og:description"]', { property: 'og:description', content: description });
  setMeta('meta[property="og:type"]', { property: 'og:type', content: type });
  setMeta('meta[property="og:url"]', { property: 'og:url', content: canonical });
  setMeta('meta[property="og:image"]', { property: 'og:image', content: image });
  setMeta('meta[name="twitter:card"]', { name: 'twitter:card', content: 'summary_large_image' });
  setMeta('meta[name="twitter:title"]', { name: 'twitter:title', content: fullTitle });
  setMeta('meta[name="twitter:description"]', { name: 'twitter:description', content: description });
  setMeta('meta[name="twitter:image"]', { name: 'twitter:image', content: image });
  setLink('canonical', canonical);

  document.querySelectorAll('script[data-filingmetrics-schema]').forEach((node) => node.remove());
  if (schema) {
    const script = document.createElement('script');
    script.type = 'application/ld+json';
    script.dataset.filingmetricsSchema = 'true';
    script.textContent = JSON.stringify(schema);
    document.head.appendChild(script);
  }
}

export function websiteSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: 'FilingMetrics',
    url: DEFAULT_SITE_URL,
    description: 'Company financial facts and filing histories built from official SEC EDGAR data.',
    potentialAction: {
      '@type': 'SearchAction',
      target: `${DEFAULT_SITE_URL}/search?q={search_term_string}`,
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
      item: new URL(item.to, DEFAULT_SITE_URL).toString(),
    })),
  };
}
