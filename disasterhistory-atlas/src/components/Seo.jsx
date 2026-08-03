import { useEffect } from 'react';
import { SITE } from '../config/site';

function upsertMeta(selector, attributes) {
  let element = document.head.querySelector(selector);
  if (!element) { element = document.createElement('meta'); document.head.appendChild(element); }
  Object.entries(attributes).forEach(([key, value]) => element.setAttribute(key, value));
}
function upsertLink(rel, href) {
  let element = document.head.querySelector(`link[rel="${rel}"]`);
  if (!element) { element = document.createElement('link'); element.rel = rel; document.head.appendChild(element); }
  element.href = href;
}
export default function Seo({ title, description, path = '/', image = '/social-card.svg', noindex = false, schema = [] }) {
  useEffect(() => {
    const fullTitle = title.includes(SITE.name) ? title : `${title} | ${SITE.name}`;
    const canonical = new URL(path, SITE.url).toString();
    const imageUrl = new URL(image, SITE.url).toString();
    document.title = fullTitle;
    upsertMeta('meta[name="description"]', { name: 'description', content: description });
    upsertMeta('meta[name="robots"]', { name: 'robots', content: noindex ? 'noindex,follow' : 'index,follow,max-image-preview:large' });
    upsertMeta('meta[property="og:title"]', { property: 'og:title', content: fullTitle });
    upsertMeta('meta[property="og:description"]', { property: 'og:description', content: description });
    upsertMeta('meta[property="og:url"]', { property: 'og:url', content: canonical });
    upsertMeta('meta[property="og:image"]', { property: 'og:image', content: imageUrl });
    upsertMeta('meta[name="twitter:title"]', { name: 'twitter:title', content: fullTitle });
    upsertMeta('meta[name="twitter:description"]', { name: 'twitter:description', content: description });
    upsertMeta('meta[name="twitter:image"]', { name: 'twitter:image', content: imageUrl });
    upsertLink('canonical', canonical);
    document.querySelectorAll('script[data-seo-schema]').forEach((node) => node.remove());
    const webPageSchema = { '@context': 'https://schema.org', '@type': 'WebPage', name: fullTitle, description, url: canonical, isPartOf: { '@type': 'WebSite', name: SITE.name, url: SITE.url } };
    [webPageSchema, ...(Array.isArray(schema) ? schema : [schema])].filter(Boolean).forEach((item) => {
      const script = document.createElement('script'); script.type = 'application/ld+json';
      script.dataset.seoSchema = 'true'; script.textContent = JSON.stringify(item); document.head.appendChild(script);
    });
  }, [title, description, path, image, noindex, schema]);
  return null;
}
