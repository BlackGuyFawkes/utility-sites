export const STATIC_PAGES = {
  about: {
    title: 'About FilingMetrics',
    description: 'How FilingMetrics makes official SEC EDGAR data easier to explore without issuing investment recommendations.',
    body: [
      'FilingMetrics is a public-company research interface built around official filings and standardized XBRL facts published by the U.S. Securities and Exchange Commission.',
      'The site is designed for quick factual research: finding filing histories, reviewing how a reported metric changed over time, and following links back to the underlying SEC documents.',
      'FilingMetrics is independent and is not affiliated with, endorsed by, or certified by the SEC. It does not assign investment ratings, predict security prices, or tell visitors what to buy or sell.',
    ],
  },
  methodology: {
    title: 'Methodology',
    description: 'How FilingMetrics selects, normalizes, labels, and displays SEC company facts and filing records.',
    body: [
      'Company identity and filing history come from the SEC Submissions API. Standardized financial facts come from the SEC Company Facts API and the US-GAAP taxonomy when available.',
      'A single economic idea can be tagged with more than one XBRL concept. FilingMetrics checks an ordered list of commonly used concepts, keeps annual observations, removes obvious duplicate facts, and favors facts filed in annual reports.',
      'Fiscal years do not always match calendar years, and companies can amend or restate filings. The newest filing can therefore revise a prior period. Each chart should be treated as a research aid and verified against the linked filing before making an important decision.',
      'No proprietary score is used. Missing data is shown as unavailable rather than estimated. Comparison pages are excluded from the sitemap because their combinations are user generated.',
    ],
  },
  sources: {
    title: 'Data sources',
    description: 'Official sources and update behavior used by FilingMetrics.',
    body: [
      'Primary source: SEC EDGAR public data at data.sec.gov and sec.gov. The application uses the Submissions and Company Facts endpoints and links to original filing documents in the EDGAR archives.',
      'The SEC states that its public EDGAR database is free to access. Automated requests must identify the application with a declared User-Agent and remain within fair-access limits.',
      'FilingMetrics caches normalized responses to reduce unnecessary upstream requests. New filings can appear quickly, while this site may display a cached copy until its cache expires.',
    ],
  },
  editorial: {
    title: 'Editorial policy',
    description: 'Standards for neutral wording, corrections, data limitations, and financial-content safeguards.',
    body: [
      'FilingMetrics separates reported facts from interpretation. It avoids promotional rankings, price targets, investment recommendations, and unsupported claims about a company’s quality or safety.',
      'Automated summaries describe the values shown on the page. They are not written to imply that growth is automatically positive or that a decline is automatically negative.',
      'Corrections are based on the underlying official filing or API response. Visitors should include the company, period, metric, and SEC filing link when reporting a possible issue.',
    ],
  },
  privacy: {
    title: 'Privacy policy',
    description: 'Privacy information for visitors to FilingMetrics.',
    body: [
      'FilingMetrics does not require an account to browse public-company data. Basic hosting logs may record technical information such as IP address, browser type, requested page, and time of access for security and reliability.',
      'Analytics or advertising cookies should not be enabled until the corresponding consent and privacy configuration is complete. Any future advertising provider may process data under its own published policy.',
      'Contact messages are used only to respond to the request and maintain necessary support records.',
    ],
  },
  terms: {
    title: 'Terms of service',
    description: 'Terms governing access to and use of FilingMetrics.',
    body: [
      'FilingMetrics is provided for general informational and research purposes. Access may be changed, suspended, or discontinued without notice.',
      'Visitors may not use the service to overload, bypass, scrape around, or interfere with upstream SEC systems or this site’s technical controls.',
      'Public SEC data remains subject to applicable law and the SEC’s access policies. Third-party marks belong to their respective owners.',
    ],
  },
  cookies: {
    title: 'Cookie policy',
    description: 'How cookies may be used on FilingMetrics.',
    body: [
      'The core site can operate without advertising cookies. A small local-storage value remembers the selected light or dark theme.',
      'Advertising or analytics cookies should remain disabled until those services are configured and, where required, visitors are offered appropriate consent choices.',
    ],
  },
  disclaimer: {
    title: 'Financial information disclaimer',
    description: 'Important limitations on the financial and filing information presented by FilingMetrics.',
    body: [
      'FilingMetrics is not an investment adviser, broker, accountant, lawyer, or financial planner. Nothing on this site is investment, tax, accounting, or legal advice.',
      'Reported values can differ because of fiscal calendars, amendments, restatements, acquisitions, taxonomy changes, unit differences, and company-specific tagging practices.',
      'Always review the original SEC filing and consult a qualified professional before relying on information for an important financial or legal decision.',
    ],
  },
  contact: {
    title: 'Contact',
    description: 'Report a data issue or contact the FilingMetrics team.',
    body: [
      'For a data correction, include the company name, CIK, metric, reporting period, and a link to the relevant SEC filing. This makes the issue much faster to verify.',
      'For privacy, legal, or accessibility questions, use the published support email configured for this deployment.',
    ],
  },
};
