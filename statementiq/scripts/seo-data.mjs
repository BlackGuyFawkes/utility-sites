// Serializable structured data for the prerender step (plain strings only — no JSX).
// The runtime useSeo() hook still injects its own JSON-LD when the app hydrates;
// this exists so raw-HTML crawlers (and the AdSense reviewer) see valid markup too.
import { SITE, PAGES, canonical } from '../src/lib/siteConfig.js';

const webApp = (name, path) => ({
  '@type': 'WebApplication',
  name,
  url: canonical(path),
  applicationCategory: 'FinanceApplication',
  operatingSystem: 'Web',
  offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
});

const faqPage = (qas) => ({
  '@type': 'FAQPage',
  mainEntity: qas.map(([q, a]) => ({
    '@type': 'Question',
    name: q,
    acceptedAnswer: { '@type': 'Answer', text: a },
  })),
});

// Mirror of the plain-text FAQ answers used on each page.
const homeFaqs = [
  ['Is StatementIQ really free?', 'Yes. Every feature is free. The site is supported by advertising.'],
  ['Does my financial data get uploaded anywhere?', 'No. Files are read entirely in your browser and never uploaded, stored, or logged.'],
  ['What file types can I use?', 'PDF and CSV files, or pasted text. CSV exports give the most reliable results.'],
  ['Which banks and paystubs are supported?', 'Most major US and Canadian banks, and ADP-style paystubs plus many other payroll providers.'],
  ['Is this financial or tax advice?', 'No. It is informational only and not financial, tax, or legal advice.'],
];
const bankFaqs = [
  ['What\u2019s the best file to upload?', 'A CSV export gives the cleanest results; PDF statements and pasted text also work.'],
  ['How does categorization work?', 'Transaction descriptions are matched to categories using keyword patterns, all in your browser.'],
  ['How are subscriptions detected?', 'Repeated charges from the same merchant with similar amounts are flagged as recurring or subscriptions.'],
  ['What counts as unusual activity?', 'Charges far larger than your typical spending are surfaced for review.'],
  ['Can it handle multiple accounts?', 'Analyze one statement at a time; run several in sequence if needed.'],
  ['How does it spot duplicate charges?', 'It flags debits with the same merchant and amount occurring within a few days, a common sign of double-billing.'],
];
const paystubFaqs = [
  ['What is the difference between gross and net pay?', 'Gross is total earnings before deductions; net is take-home after taxes and deductions.'],
  ['What is FICA and can I change it?', 'FICA is Social Security plus Medicare, a fixed federal payroll tax you cannot adjust via your W-4.'],
  ['Why is my withholding higher or lower than my tax bracket?', 'Withholding is a per-paycheck estimate from your W-4; it is reconciled when you file your taxes.'],
  ['What does YTD mean?', 'Year-to-date is the running total from January 1 through the current pay date.'],
  ['Does this work with non-ADP paystubs?', 'It is tuned for ADP but recognizes standard pay lines from most payroll providers.'],
  ['How does the FICA rate check work?', 'It compares your withheld Social Security and Medicare against the statutory 6.2% and 1.45% rates applied to your gross pay.'],
];

const organization = {
  '@type': 'Organization',
  name: SITE.name,
  url: SITE.domain,
  logo: `${SITE.domain}/favicon.png`,
};

// Map each route path → array of JSON-LD graph nodes.
export const PRERENDER_JSONLD = {
  [PAGES.home.path]: [webApp(SITE.name, PAGES.home.path), faqPage(homeFaqs), organization],
  [PAGES.bankStatement.path]: [webApp('Bank Statement Analyzer', PAGES.bankStatement.path), faqPage(bankFaqs)],
  [PAGES.paystub.path]: [webApp('ADP Paystub Analyzer', PAGES.paystub.path), faqPage(paystubFaqs)],
  [PAGES.about.path]: [{ '@type': 'AboutPage', name: PAGES.about.title, url: canonical(PAGES.about.path) }],
  [PAGES.contact.path]: [{ '@type': 'ContactPage', name: PAGES.contact.title, url: canonical(PAGES.contact.path) }],
  [PAGES.privacy.path]: [{ '@type': 'WebPage', name: PAGES.privacy.title, url: canonical(PAGES.privacy.path) }],
  [PAGES.terms.path]: [{ '@type': 'WebPage', name: PAGES.terms.title, url: canonical(PAGES.terms.path) }],
  [PAGES.cookies.path]: [{ '@type': 'WebPage', name: PAGES.cookies.title, url: canonical(PAGES.cookies.path) }],
  [PAGES.disclaimer.path]: [{ '@type': 'WebPage', name: PAGES.disclaimer.title, url: canonical(PAGES.disclaimer.path) }],
};
