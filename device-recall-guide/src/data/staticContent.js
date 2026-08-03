export const STATIC_CONTENT = {
  about: {
    title: 'About DeviceRecall Guide',
    description: 'Why DeviceRecall Guide organizes public FDA medical-device recall records.',
    body: [
      'DeviceRecall Guide is an independent reference site that organizes public FDA medical-device recall data into searchable, source-linked pages.',
      'The goal is to help patients, caregivers, healthcare workers, researchers, compliance teams, and buyers locate the official record more quickly. The site does not decide whether a device is safe, diagnose a medical problem, or replace instructions from a clinician, manufacturer, or regulator.',
      'DeviceRecall Guide is not affiliated with, endorsed by, or operated by the U.S. Food and Drug Administration.',
    ],
  },
  methodology: {
    title: 'Methodology',
    description: 'How recall, enforcement, classification, and directory pages are assembled.',
    sections: [
      { heading: 'Primary records', paragraphs: ['Recall detail pages use the openFDA Device Recall endpoint and, when a matching record is available, the Device Enforcement endpoint. Product-code context uses the Device Classification endpoint.'] },
      { heading: 'No safety score', paragraphs: ['The site does not convert recall counts into a device-safety, manufacturer-quality, or medical-risk score. Recall totals are descriptive and can be affected by market size, reporting practices, product mix, and record structure.'] },
      { heading: 'Grouping rules', paragraphs: ['Records may be grouped by recall number, recalling firm, product code, FDA device class, posting year, and medical specialty. Manufacturer names can contain spelling, punctuation, or corporate-name variations, so directory totals may not represent a perfectly consolidated corporate family.'] },
      { heading: 'Indexing rules', paragraphs: ['Pages containing only fictional preview data are marked noindex. Search-result pages are also noindex. Programmatic pages should be indexed only after they contain source-linked live records, useful explanatory copy, internal links, and unique metadata.'] },
      { heading: 'Corrections', paragraphs: ['The official FDA source controls if a displayed value conflicts with this site. Use the contact page to report a parsing, labeling, or linking problem.'] },
    ],
  },
  sources: {
    title: 'Data Sources',
    description: 'Official FDA data sources used by DeviceRecall Guide.',
    sections: [
      { heading: 'Device Recall API', paragraphs: ['Provides device recall reports including product descriptions, recalling firms, recall actions, reasons, dates, and product codes when available.'] },
      { heading: 'Device Enforcement API', paragraphs: ['Provides recall-enforcement records from the FDA Recall Enterprise System, including FDA recall classification and status when available.'] },
      { heading: 'Device Classification API', paragraphs: ['Provides device names, product codes, medical specialty panels, regulation numbers, and regulatory class information.'] },
      { heading: 'Official verification', paragraphs: ['Each live record page links to its openFDA query. Users should also verify urgent or product-specific information through FDA recall communications and the manufacturer.'] },
    ],
  },
  editorial: {
    title: 'Editorial Policy',
    description: 'Standards for wording, updates, corrections, and medical-safety context.',
    sections: [
      { heading: 'Neutral descriptions', paragraphs: ['We describe what an FDA record says without declaring that a manufacturer acted unlawfully, that every unit is affected, or that a product is generally unsafe.'] },
      { heading: 'Medical context', paragraphs: ['Recall pages include a clear warning that the information is not medical advice and should not be the only basis for changing treatment or device use.'] },
      { heading: 'Source separation', paragraphs: ['Official fields are visually separated from our explanatory notes. Fictional fallback data is prominently labeled and excluded from search-engine indexing.'] },
      { heading: 'Updates and corrections', paragraphs: ['Live pages request current openFDA data through a cached server endpoint. Material site corrections should be documented promptly.'] },
    ],
  },
  privacy: {
    title: 'Privacy Policy',
    description: 'How DeviceRecall Guide handles basic site and contact information.',
    body: [
      'The core recall-search experience does not require an account. Standard hosting logs may record technical information such as IP address, browser type, requested URL, and request time for security and reliability.',
      'If analytics or advertising is enabled, the relevant provider may use cookies or similar technologies subject to its own policy and applicable consent requirements. Advertising remains disabled in this starter project until valid publisher details and any required consent controls are configured.',
      'Contact messages are used to answer the request and maintain necessary records. Do not send private medical records, device serial numbers, or other sensitive health information through the general contact channel.',
    ],
  },
  terms: {
    title: 'Terms of Service',
    description: 'Terms for using DeviceRecall Guide.',
    body: [
      'DeviceRecall Guide is provided for general informational and research purposes. It is not medical, legal, regulatory, procurement, or investment advice.',
      'You are responsible for verifying information with the FDA, the recalling firm, your healthcare professional, and any other appropriate authority before acting.',
      'The site may be unavailable, delayed, incomplete, or incorrect. Automated access must respect the site, hosting provider, and upstream API limits.',
    ],
  },
  cookies: {
    title: 'Cookie Policy',
    description: 'How cookies may be used if analytics or advertising is enabled.',
    body: [
      'The starter version uses local storage to remember the selected light or dark theme. It does not require an account cookie.',
      'Analytics and AdSense are disabled by default. Before enabling either service, implement the consent behavior required for the regions you serve and update this page with the providers, purposes, retention periods, and opt-out controls.',
    ],
  },
  disclaimer: {
    title: 'Medical and Data Disclaimer',
    description: 'Important limitations of FDA recall data and this independent site.',
    body: [
      'Do not rely on this site or openFDA alone to make decisions regarding medical care. Do not stop using a prescribed or medically necessary device without guidance from a qualified healthcare professional unless emergency instructions from an appropriate authority say otherwise.',
      'A recall can involve correction, inspection, software update, labeling change, replacement, removal, or another action. A recall record does not necessarily mean every unit, model, lot, or patient is affected.',
      'FDA data can be updated, corrected, delayed, incomplete, or organized differently across endpoints. Verify identifiers, affected codes, dates, and instructions in the official record and manufacturer communication.',
    ],
  },
  contact: {
    title: 'Contact',
    description: 'Report a site error or ask a question about DeviceRecall Guide.',
    body: [
      'Use your published business email or contact-form service here before launch. Do not use this contact channel for medical emergencies, adverse-event reporting, or urgent recall instructions.',
      'For a site correction, include the page URL, the field that appears wrong, and the official FDA source showing the correction. Do not include private medical information.',
    ],
  },
};
