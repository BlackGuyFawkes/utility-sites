export const STATIC_PAGES = {
  about: {
    title: 'About MarketEntry Atlas',
    description: 'How MarketEntry Atlas organizes official Census statistics for practical local business research.',
    body: [
      'MarketEntry Atlas is a local-market research interface built from public U.S. Census Bureau datasets. It brings customer demographics, establishment counts, employment, and payroll into a consistent set of market and industry pages.',
      'The site is designed to help visitors screen a location, understand the size and shape of a local customer base, and compare descriptive industry indicators before conducting deeper research.',
      'MarketEntry Atlas is independent. This product uses the Census Bureau Data API but is not endorsed or certified by the Census Bureau.',
    ],
  },
  methodology: {
    title: 'Methodology',
    description: 'How MarketEntry Atlas calculates and presents local demographic and business indicators.',
    body: [
      'Demographic estimates come from the latest configured American Community Survey five-year Data Profiles. Five-year estimates are used because they support counties and places of many population sizes.',
      'Industry counts come from the latest configured County Business Patterns vintage. The site displays establishments, employment, and annual payroll for a selected NAICS industry and county. It calculates simple ratios such as establishments per 10,000 residents and payroll per employee when the required values are available.',
      'Ratios are descriptive and are not predictions of demand, profitability, or business success. A market with many establishments may reflect strong demand, intense competition, or both. A market with few establishments may reflect an opening, weak demand, data suppression, or a classification issue.',
      'Pages with synthetic preview values are clearly labeled and marked noindex. Missing values are shown as unavailable rather than silently estimated on live-data pages.',
    ],
  },
  sources: {
    title: 'Data sources',
    description: 'Official Census datasets and vintages used by MarketEntry Atlas.',
    body: [
      'American Community Survey five-year Data Profiles provide population, age, income, education, employment, housing, and rent estimates for counties and incorporated places.',
      'County Business Patterns provides annual establishment, employment, and payroll statistics by county and NAICS industry. It covers businesses with paid employees in most industries and applies disclosure safeguards.',
      'The application uses server-side caching to reduce repeated API calls. Data vintages are displayed on pages, and the configured years can be updated through environment variables when newer releases are verified.',
    ],
  },
  editorial: {
    title: 'Editorial policy',
    description: 'Standards for neutral wording, data limitations, corrections, and programmatic content quality.',
    body: [
      'MarketEntry Atlas separates official statistics from site-generated calculations. Every calculated indicator is labeled and can be reproduced from displayed source values.',
      'The site does not issue “best city,” “guaranteed opportunity,” investment, lending, legal, tax, or insurance recommendations. Automated explanations use cautious wording and state important limitations.',
      'Corrections are made against the underlying Census dataset or API response. A correction request should include the market, industry, data vintage, variable, and source URL when possible.',
    ],
  },
  privacy: {
    title: 'Privacy policy',
    description: 'Privacy information for visitors to MarketEntry Atlas.',
    body: [
      'An account is not required to browse MarketEntry Atlas. Hosting providers may process routine technical logs, such as IP address, browser type, requested page, and access time, for security and reliability.',
      'The core site uses local storage only to remember the selected light or dark theme. Advertising and analytics should remain disabled until their privacy and consent requirements are configured.',
      'Contact messages are used to respond to the request and maintain necessary support records.',
    ],
  },
  terms: {
    title: 'Terms of service',
    description: 'Terms governing access to and use of MarketEntry Atlas.',
    body: [
      'MarketEntry Atlas is provided for general informational and research purposes. Availability, datasets, and functionality may change without notice.',
      'Visitors may not overload the service, bypass technical limits, or use the application to attempt to identify any individual person, household, business, or survey respondent.',
      'Census data remains subject to applicable Census Bureau terms and policies. Third-party names and marks belong to their respective owners.',
    ],
  },
  cookies: {
    title: 'Cookie policy',
    description: 'How browser storage and future advertising cookies may be used.',
    body: [
      'The core site can operate without advertising cookies. A local-storage value remembers the visitor’s selected color theme.',
      'Advertising or analytics cookies should remain disabled until the services are configured and visitors receive any legally required notices or consent choices.',
    ],
  },
  disclaimer: {
    title: 'Business information disclaimer',
    description: 'Important limitations on local market and industry information presented by MarketEntry Atlas.',
    body: [
      'MarketEntry Atlas does not provide business, investment, lending, legal, tax, insurance, accounting, or real-estate advice. Statistics and ratios do not predict revenue, profitability, customer demand, or business survival.',
      'ACS values are survey estimates and can have margins of error. CBP values can be suppressed or affected by industry classification, geographic coverage, and disclosure protections.',
      'Use the official source tables and consult qualified local professionals before making an important financial or business decision.',
    ],
  },
  contact: {
    title: 'Contact',
    description: 'Report a data issue or contact the MarketEntry Atlas team.',
    body: [
      'For a data correction, include the market, industry, data vintage, value in question, and the official Census source or API query. This makes the issue faster to verify.',
      'For privacy, legal, accessibility, or partnership questions, use the support email configured for this deployment.',
    ],
  },
};
