import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

export function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

export function Disclaimer({ compact }) {
  return (
    <p className="disclaimer-bar" role="note">
      <strong>Informational only.</strong>{' '}
      {compact
        ? 'Not financial, tax, or legal advice.'
        : 'StatementIQ helps you read and understand your own documents. It is not financial, tax, or legal advice. Figures are estimates and may not match your official statements. Verify anything important with a qualified professional.'}
    </p>
  );
}

export function FAQ({ items }) {
  return (
    <div>
      {items.map((it, i) => (
        <details className="faq-item" key={i}>
          <summary>{it.q}</summary>
          <div className="prose" style={{ marginTop: '0.6rem' }}>
            {it.a}
          </div>
        </details>
      ))}
    </div>
  );
}

// JSON-LD builder for an FAQPage from the same items
export function faqJsonLd(items) {
  return {
    '@type': 'FAQPage',
    mainEntity: items.map((it) => ({
      '@type': 'Question',
      name: it.q,
      acceptedAnswer: { '@type': 'Answer', text: it.plain || it.q },
    })),
  };
}
