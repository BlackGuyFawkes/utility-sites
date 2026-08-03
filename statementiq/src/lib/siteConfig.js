// StatementIQ — central site config.
// SWAP THIS when the real domain is ready. Everything (canonicals, sitemap, OG) derives from it.
export const SITE = {
  name: 'StatementIQ',
  domain: 'https://statementiq.pages.dev',
  tagline: 'Understand your bank statements and paystubs',
  description:
    'Upload a bank statement or ADP paystub and get a private, in-browser breakdown of spending, income, taxes, and deductions — explained in plain English.',
  ogImage: '/og-image.png',
  twitterHandle: '@statementiq',
  locale: 'en_US',
};

// Every route registered once. Drives router, sitemap, and internal nav.
export const PAGES = {
  home: {
    path: '/',
    title: 'StatementIQ — Bank Statement & Paystub Analyzer',
    description:
      'Free, private in-browser tool to analyze bank statements and ADP paystubs. See spending categories, recurring charges, income vs. outflow, and a full gross-to-net paystub breakdown. No data leaves your device.',
    changefreq: 'weekly',
    priority: 1.0,
    inNav: true,
    navLabel: 'Analyzer',
  },
  bankStatement: {
    path: '/bank-statement-analyzer',
    title: 'Bank Statement Analyzer — Spending & Cash Flow | StatementIQ',
    description:
      'Analyze any bank statement in your browser. Categorize spending, flag recurring subscriptions, compare income vs. outflow, and spot unusual activity. Nothing is uploaded to a server.',
    changefreq: 'monthly',
    priority: 0.9,
    inNav: true,
    navLabel: 'Bank Statements',
  },
  paystub: {
    path: '/paystub-analyzer',
    title: 'ADP Paystub Analyzer — Gross to Net Breakdown | StatementIQ',
    description:
      'Understand your ADP paystub line by line. See how gross pay becomes net, itemized federal, state, and FICA taxes, deductions, and YTD figures — each explained in plain English.',
    changefreq: 'monthly',
    priority: 0.9,
    inNav: true,
    navLabel: 'Paystubs',
  },
  about: {
    path: '/about',
    title: 'About StatementIQ',
    description:
      'StatementIQ is a privacy-first tool that helps you make sense of your financial documents entirely in your browser.',
    changefreq: 'yearly',
    priority: 0.5,
    inNav: false,
    navLabel: 'About',
  },
  contact: {
    path: '/contact',
    title: 'Contact — StatementIQ',
    description: 'Get in touch with the StatementIQ team.',
    changefreq: 'yearly',
    priority: 0.4,
    inNav: false,
    navLabel: 'Contact',
  },
  privacy: {
    path: '/privacy-policy',
    title: 'Privacy Policy — StatementIQ',
    description: 'How StatementIQ handles your data: in short, it never leaves your browser.',
    changefreq: 'yearly',
    priority: 0.3,
    inNav: false,
    navLabel: 'Privacy Policy',
  },
  terms: {
    path: '/terms-of-service',
    title: 'Terms of Service — StatementIQ',
    description: 'The terms governing your use of StatementIQ.',
    changefreq: 'yearly',
    priority: 0.3,
    inNav: false,
    navLabel: 'Terms of Service',
  },
  cookies: {
    path: '/cookie-policy',
    title: 'Cookie Policy — StatementIQ',
    description: 'How StatementIQ uses cookies and local storage.',
    changefreq: 'yearly',
    priority: 0.3,
    inNav: false,
    navLabel: 'Cookie Policy',
  },
  disclaimer: {
    path: '/disclaimer',
    title: 'Disclaimer — StatementIQ',
    description:
      'StatementIQ is for informational purposes only and is not financial, tax, or legal advice.',
    changefreq: 'yearly',
    priority: 0.3,
    inNav: false,
    navLabel: 'Disclaimer',
  },
};

export const canonical = (path) => `${SITE.domain}${path === '/' ? '' : path}`;
