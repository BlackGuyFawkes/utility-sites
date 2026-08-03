import { Link } from 'react-router-dom';
import Seo from '../components/Seo';
import Breadcrumbs from '../components/Breadcrumbs';
import { SITE } from '../config/site';

function StaticLayout({ title, eyebrow, description, path, children, noindex = false }) {
  return <>
    <Seo title={title} description={description} path={path} noindex={noindex}/>
    <div className="container static-page"><Breadcrumbs items={[{ label: title }]}/><header className="page-header compact-header"><p className="eyebrow">{eyebrow}</p><h1>{title}</h1><p>{description}</p></header><div className="prose">{children}</div></div>
  </>;
}

export function AboutPage() { return <StaticLayout title="About BankScope" eyebrow="Independent public-data guide" description="BankScope organizes FDIC institution, financial, branch and failure data into understandable research pages." path="/about">
  <h2>Why this site exists</h2><p>Bank names are often confusing. A consumer-facing brand, a bank holding company and the legal FDIC-insured institution can have different names. BankScope starts with the FDIC certificate number so readers can connect a familiar name to the correct public record.</p>
  <h2>What BankScope does</h2><p>The site retrieves public information from the FDIC BankFind Suite and turns it into institution profiles, state directories, city branch pages, historical failure archives and side-by-side comparisons. Each substantive page explains the source, the available reporting date and major limitations.</p>
  <h2>What BankScope does not do</h2><p>BankScope does not provide banking, investment, legal or deposit-insurance advice. It does not publish confidential supervisory ratings, predict bank failures or claim that a single ratio proves a bank is safe or unsafe.</p>
  <h2>Ownership and independence</h2><p>BankScope is an independent website. It is not operated, sponsored or endorsed by the Federal Deposit Insurance Corporation, any bank, or any company shown in the directory.</p>
  <p>Read the <Link to="/methodology">methodology</Link> and <Link to="/data-sources">data-source notes</Link> before using the numbers for research.</p>
</StaticLayout>; }

export function MethodologyPage() { return <StaticLayout title="Methodology" eyebrow="How pages are built" description="Learn how BankScope retrieves, normalizes, explains and publishes FDIC bank data without creating proprietary safety ratings." path="/methodology">
  <h2>1. Institution identity</h2><p>Each bank profile is keyed to the FDIC certificate number. The certificate number is retained in URLs and page content because it is a more reliable identifier than a consumer brand alone.</p>
  <h2>2. Source retrieval</h2><p>BankScope uses the public BankFind Suite API endpoints for institutions, financials, locations and failures. Requests are routed through a Cloudflare Pages Function, cached, limited to approved query parameters and normalized before being sent to the browser.</p>
  <h2>3. Financial units</h2><p>Many FDIC financial fields are reported in thousands of U.S. dollars. The server-side normalizer converts those values to full dollars before the interface applies standard or compact currency formatting.</p>
  <h2>4. Trend calculations</h2><p>Trend text compares the oldest and newest returned records in the displayed series. It does not annualize the change, forecast future results or infer causation. Mergers, acquisitions, reporting changes and an incomplete series can materially affect the comparison.</p>
  <h2>5. No proprietary bank grade</h2><p>BankScope deliberately avoids a simplified “health,” “safety” or CAMELS-style score. Confidential supervisory ratings are not available in this public dataset, and an unofficial score could create false confidence.</p>
  <h2>6. Indexing rules</h2><p>Search-result and user-generated comparison URLs are marked <code>noindex</code>. Programmatic bank, state, city and annual archive pages are intended for indexing only when they return substantive data, source context, unique metadata and useful internal links.</p>
  <h2>7. Error handling</h2><p>If an upstream request fails, BankScope leaves the affected field or section blank and displays a status message. The application does not invent a financial value to make a profile appear complete.</p>
  <h2>8. Review cycle</h2><p>Technical documentation and policy text were last reviewed on {SITE.lastReviewed}. API fields and page templates should be rechecked before every large catalog rebuild.</p>
</StaticLayout>; }

export function DataSourcesPage() { return <StaticLayout title="Data Sources" eyebrow="Official records used" description="BankScope is powered by the public FDIC BankFind Suite API and links readers back to official records." path="/data-sources">
  <h2>FDIC BankFind Suite API</h2><p>The primary source is the <a href={SITE.apiDocsUrl} target="_blank" rel="noreferrer">FDIC BankFind Suite API documentation</a>. The API provides public institution, branch, financial, history, failure, Summary of Deposits and demographic datasets.</p>
  <h2>Institution records</h2><p>Institution fields can include legal name, certificate number, headquarters location, active status, establishment date, charter class, regulator code, reported offices and selected current financial measures.</p>
  <h2>Quarterly financial records</h2><p>Financial pages use selected fields such as assets, deposits, domestic deposits, net income, net loans, equity, return on assets, return on equity and net interest margin when returned by the endpoint.</p>
  <h2>Location records</h2><p>Branch pages use institution location data including office name, address, city, state, ZIP code and service-type description. A listed record is not a guarantee that the office is open at the moment a user visits the page.</p>
  <h2>Failure records</h2><p>Historical archive pages use the FDIC failure dataset. Fields can include institution name, certificate number, failure date, location, pre-failure assets and deposits, resolution type and acquiring institution.</p>
  <h2>Official verification</h2><p>For decisions about deposit insurance, account ownership or a specific bank, verify the information using the <a href={SITE.sourceUrl} target="_blank" rel="noreferrer">official BankFind Suite</a> and the FDIC’s <a href={SITE.officialInsuranceUrl} target="_blank" rel="noreferrer">deposit-insurance resources</a>.</p>
</StaticLayout>; }

export function EditorialPolicyPage() { return <StaticLayout title="Editorial Policy" eyebrow="Accuracy and responsible context" description="BankScope separates public records from interpretation and avoids unsupported claims about banks." path="/editorial-policy">
  <h2>Source-first presentation</h2><p>Material financial and institutional facts should be traceable to the FDIC source. Pages identify the certificate number and link to the official BankFind record whenever practical.</p>
  <h2>Neutral language</h2><p>BankScope describes reported values and historical events. It does not call an institution “good,” “bad,” “safe,” “unsafe,” “failing” or “fraudulent” based solely on public ratios, complaints, rumors or name similarity.</p>
  <h2>Original value added</h2><p>Programmatic pages must add definitions, source context, trend explanations, navigation and comparison tools rather than simply republishing rows from an API.</p>
  <h2>Corrections</h2><p>Public datasets can be revised. Readers can report a suspected error by emailing <a href={`mailto:${SITE.contactEmail}`}>{SITE.contactEmail}</a> with the page URL, field in question and an official supporting source.</p>
  <h2>Advertising separation</h2><p>Advertising does not determine rankings or profile text. Ad components remain disabled until valid publisher configuration is added, and ads should not be placed so they appear to be official bank recommendations.</p>
</StaticLayout>; }

export function ContactPage() { return <StaticLayout title="Contact" eyebrow="Questions and corrections" description="Contact BankScope about a data issue, accessibility problem, policy question or technical error." path="/contact" noindex>
  <h2>Email</h2><p>Send messages to <a href={`mailto:${SITE.contactEmail}`}>{SITE.contactEmail}</a>.</p>
  <h2>For data corrections</h2><p>Include the BankScope page URL, FDIC certificate number, the field you believe is incorrect and a link to an official source. BankScope cannot change the underlying FDIC record.</p>
  <h2>For deposit or account questions</h2><p>Do not send account numbers, Social Security numbers, passwords, access codes or other sensitive financial information. Contact your institution or the FDIC through its official channels.</p>
  <h2>Response scope</h2><p>BankScope can investigate site bugs and source-display issues. It cannot provide personalized financial, legal or deposit-insurance advice.</p>
</StaticLayout>; }

export function PrivacyPage() { return <StaticLayout title="Privacy Policy" eyebrow="How site data is handled" description="This policy explains the limited information BankScope may process when visitors use the site." path="/privacy" noindex>
  <p><strong>Effective date:</strong> August 1, 2026</p>
  <h2>Information entered into searches</h2><p>Search terms and FDIC certificate numbers are used to request public records. Visitors should not enter private account details or personal identifiers.</p>
  <h2>Technical logs</h2><p>The hosting provider may process standard request information such as IP address, browser type, requested URL, timestamp and security signals for delivery, abuse prevention and diagnostics.</p>
  <h2>Local storage</h2><p>The light or dark appearance preference may be stored in the browser using local storage. It is not used to identify a visitor.</p>
  <h2>Analytics and advertising</h2><p>The delivered project does not enable an analytics or advertising script by default. Before adding one, the site operator must update this policy, provide consent controls where legally required and accurately describe the provider’s data practices.</p>
  <h2>Contact</h2><p>Privacy questions can be sent to <a href={`mailto:${SITE.contactEmail}`}>{SITE.contactEmail}</a>. Do not include confidential banking information.</p>
</StaticLayout>; }

export function TermsPage() { return <StaticLayout title="Terms of Service" eyebrow="Rules for using BankScope" description="These terms govern use of BankScope and explain important limitations of the public-data service." path="/terms" noindex>
  <p><strong>Effective date:</strong> August 1, 2026</p>
  <h2>Informational use only</h2><p>BankScope provides public-data organization and general explanations. It is not a financial adviser, bank, insurer, regulator, law firm or credit-rating agency.</p>
  <h2>No guarantee</h2><p>Data may be delayed, incomplete, revised or temporarily unavailable. BankScope does not guarantee that a branch is open, that a website link is authentic or that a displayed value is suitable for a particular decision.</p>
  <h2>Responsible use</h2><p>Users may not use the site to impersonate an institution, misrepresent FDIC coverage, conduct automated abuse, bypass technical limits or publish misleading claims that BankScope has rated or endorsed a bank.</p>
  <h2>Third-party links</h2><p>Links to government and institution websites are provided for convenience. Visitors are responsible for confirming the identity and security of any site before entering information or transacting.</p>
  <h2>Changes</h2><p>The site operator may update these terms when features, providers or legal requirements change. The effective date should be updated with any material revision.</p>
</StaticLayout>; }

export function CookiePolicyPage() { return <StaticLayout title="Cookie Policy" eyebrow="Browser storage and future consent" description="BankScope uses minimal browser storage and ships without advertising or analytics cookies enabled." path="/cookie-policy" noindex>
  <h2>Current default</h2><p>The delivered project stores a theme preference in local storage. It does not require an account and does not set a first-party marketing cookie by default.</p>
  <h2>Hosting and security</h2><p>Cloudflare or another hosting provider may use necessary security and delivery technologies. Their exact behavior depends on the operator’s account configuration.</p>
  <h2>Future advertising</h2><p>If AdSense or another advertising platform is enabled, the site operator must implement an appropriate consent system, disclose advertising cookies and update this page before serving personalized advertising where consent is required.</p>
  <h2>Managing storage</h2><p>Visitors can clear site data through browser settings. Clearing local storage resets the selected appearance theme.</p>
</StaticLayout>; }

export function DisclaimerPage() { return <StaticLayout title="Disclaimer" eyebrow="Important limits" description="Understand what BankScope data can and cannot establish before relying on a bank profile or comparison." path="/disclaimer" noindex>
  <h2>Not financial advice</h2><p>Nothing on BankScope is a recommendation to open, close, fund, avoid or invest in an institution.</p>
  <h2>No official safety rating</h2><p>BankScope does not have access to confidential supervisory assessments and does not reproduce an official CAMELS rating. Public metrics cannot be reduced responsibly to a guaranteed safety conclusion.</p>
  <h2>Deposit insurance depends on account details</h2><p>FDIC coverage can depend on the legal institution, ownership category, balances and other facts. A directory page cannot calculate a visitor’s coverage. Use official FDIC tools or qualified assistance.</p>
  <h2>Historical records</h2><p>A failure record describes a specific institution at a particular time. It does not prove that a similarly named current institution is connected to that event.</p>
  <h2>Verify before acting</h2><p>Confirm current data, institution identity, branch hours, website addresses and insurance status through official sources before making a decision.</p>
</StaticLayout>; }
