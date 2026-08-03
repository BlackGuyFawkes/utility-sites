import Seo from '../components/Seo';
import Breadcrumbs from '../components/Breadcrumbs';
import { SITE } from '../config/site';

function StaticLayout({ title, eyebrow, description, path, noindex = false, children }) { return <>
  <Seo title={title} description={description} path={path} noindex={noindex}/>
  <div className="container static-page"><Breadcrumbs items={[{ label: title }]}/><header className="page-header"><p className="eyebrow">{eyebrow}</p><h1>{title}</h1><p>{description}</p></header><article className="prose">{children}</article></div>
</>; }

export function AboutPage() { return <StaticLayout title="About DisasterHistory Atlas" eyebrow="Public records with context" description="DisasterHistory Atlas organizes federal disaster declaration and assistance data into useful, readable research pages." path="/about">
  <h2>What the site does</h2><p>DisasterHistory Atlas turns public OpenFEMA datasets into searchable event, state, county, hazard and year pages. It groups duplicate designated-area rows into unique disaster profiles and explains what the source fields mean.</p>
  <h2>What the site does not do</h2><p>The site is not an emergency-alert service, flood-map lookup, insurance quote, property-risk score, damage estimate or eligibility decision. Historical declarations cannot establish what will happen at a particular address.</p>
  <h2>Why the pages add value</h2><p>Raw government datasets are large and can be difficult to interpret. Each page adds grouping, definitions, limitations, links to related places and events, readable timelines and source attribution rather than merely copying an API row.</p>
  <h2>Independence</h2><p>This product uses the Federal Emergency Management Agency’s OpenFEMA API but is not endorsed by FEMA. The Federal Government or FEMA cannot vouch for analyses made after the data are retrieved.</p>
</StaticLayout>; }

export function MethodologyPage() { return <StaticLayout title="Methodology" eyebrow="How records become pages" description="Learn how DisasterHistory Atlas groups FEMA records, calculates summaries and prevents misleading conclusions." path="/methodology">
  <h2>1. Primary event records</h2><p>The primary dataset is <code>DisasterDeclarationsSummaries</code> version 2. A single disaster number often appears in multiple rows because each designated area is recorded separately.</p>
  <h2>2. Event grouping</h2><p>Rows are grouped by disaster number. The event title, state, incident type and declaration dates come from the grouped records, while all distinct designated-area names are retained.</p>
  <h2>3. State, hazard and year summaries</h2><p>Directory pages count unique disaster numbers rather than treating every county row as a separate disaster. The site also displays the source-row count so readers can see the difference.</p>
  <h2>4. County matching</h2><p>County pages use an exact state and designated-area match such as <code>Los Angeles (County)</code>. FEMA also records parishes, boroughs, independent cities, tribal areas and statewide designations, so a generated catalog must preserve the official area type.</p>
  <h2>5. Assistance aggregation</h2><p>When available, event profiles sum public Registration Intake and Individuals Household Program fields such as valid registrations and approved IHP amounts. These figures are not total economic loss and can be revised.</p>
  <h2>6. NFIP claims</h2><p>County pages can request redacted NFIP claim rows using the county FIPS code. The live API limits a response to a finite number of records. If the metadata count exceeds the records analysed, payment sums are explicitly labeled partial.</p>
  <h2>7. No proprietary risk score</h2><p>The site does not turn declaration counts, assistance or claims into a safety, severity or future-risk score. Such a score would require additional hazard, exposure, policy and property-level data plus a defensible model.</p>
  <h2>8. Failure handling</h2><p>If an upstream request fails, the affected section stays blank or shows a clearly labeled preview message. The application never invents live assistance or claim totals.</p>
  <h2>9. Review cycle</h2><p>Technical documentation and policy text were last reviewed on {SITE.lastReviewed}. Dataset names and fields should be checked before every large catalog rebuild.</p>
</StaticLayout>; }

export function DataSourcesPage() { return <StaticLayout title="Data Sources" eyebrow="Official records used" description="DisasterHistory Atlas uses public OpenFEMA declaration, assistance and flood-insurance datasets." path="/data-sources">
  <h2>Disaster Declarations Summaries v2</h2><p>The primary source lists official FEMA declarations beginning in 1953 and includes disaster number, state, declaration type, title, incident type, dates, designated area and program authorization fields.</p>
  <h2>Registration Intake and Individuals Household Program v2</h2><p>This aggregated, non-PII dataset provides public registration, inspection and approved-assistance measures by disaster and geography. Amounts can be updated and are not FEMA’s official accounting system totals.</p>
  <h2>FIMA NFIP Redacted Claims v2</h2><p>The county flood section uses redacted National Flood Insurance Program claims records. The dataset does not include every flood loss, and public fields can be missing or limited to protect privacy.</p>
  <h2>OpenFEMA API</h2><p>OpenFEMA provides free, read-only access without an API key. The API supports field selection, filtering, ordering and pagination, and individual responses are limited to a maximum number of records.</p>
  <h2>Official verification</h2><p>Use the <a href={SITE.sourceUrl} target="_blank" rel="noreferrer">OpenFEMA portal</a>, the <a href={SITE.apiDocsUrl} target="_blank" rel="noreferrer">API documentation</a> and the <a href={SITE.officialDisasterUrl} target="_blank" rel="noreferrer">official declarations search</a> for source verification.</p>
</StaticLayout>; }

export function EditorialPolicyPage() { return <StaticLayout title="Editorial Policy" eyebrow="Accuracy and responsible context" description="The site separates official source data from interpretation and avoids unsupported disaster-risk claims." path="/editorial-policy">
  <h2>Source-first presentation</h2><p>Material declaration facts should be traceable to OpenFEMA. Event profiles display the disaster number and link to the official FEMA disaster page whenever practical.</p>
  <h2>Neutral language</h2><p>The site describes recorded declarations, designated areas and public assistance fields. It does not label a community safe, unsafe, resilient, uninsurable or certain to experience a future disaster.</p>
  <h2>Original value added</h2><p>Programmatic pages must add grouping, explanations, timelines, related-page navigation, limitations and useful summaries rather than republishing raw rows without context.</p>
  <h2>Corrections</h2><p>Readers can report a suspected display error by emailing <a href={`mailto:${SITE.contactEmail}`}>{SITE.contactEmail}</a> with the page URL, disaster number or county, field in question and an official supporting source.</p>
  <h2>Advertising separation</h2><p>Advertising does not determine page text or ordering. Ad components are disabled until valid publisher configuration is supplied and should never appear to be FEMA guidance.</p>
</StaticLayout>; }

export function ContactPage() { return <StaticLayout title="Contact" eyebrow="Questions and corrections" description="Contact DisasterHistory Atlas about a data-display issue, accessibility problem, policy question or technical error." path="/contact" noindex>
  <h2>Email</h2><p>Send messages to <a href={`mailto:${SITE.contactEmail}`}>{SITE.contactEmail}</a>.</p>
  <h2>For data corrections</h2><p>Include the page URL, disaster number or county name, the field you believe is incorrect and a link to an official source. The site cannot change the underlying FEMA record.</p>
  <h2>For emergency help</h2><p>Do not use this contact address for an active emergency, disaster assistance application or evacuation question. Use official emergency services, local authorities or FEMA channels.</p>
  <h2>Protect sensitive information</h2><p>Do not send Social Security numbers, application identifiers, insurance policy numbers, bank details, medical information or other confidential data.</p>
</StaticLayout>; }

export function PrivacyPage() { return <StaticLayout title="Privacy Policy" eyebrow="How site data is handled" description="This policy explains the limited information DisasterHistory Atlas may process when visitors use the site." path="/privacy" noindex>
  <p><strong>Effective date:</strong> August 1, 2026</p>
  <h2>Search information</h2><p>Search terms are used to request public records. Visitors should not enter personal identifiers, application numbers or private property information.</p>
  <h2>Technical logs</h2><p>The hosting provider may process standard request data such as IP address, browser type, requested URL, timestamp and security signals for delivery, abuse prevention and diagnostics.</p>
  <h2>Local storage</h2><p>The light or dark appearance preference may be stored in the browser using local storage. It is not used to identify a visitor.</p>
  <h2>Analytics and advertising</h2><p>The delivered project does not enable analytics or advertising scripts by default. Before adding one, the operator must update this policy and provide consent controls where required.</p>
  <h2>Contact</h2><p>Privacy questions can be sent to <a href={`mailto:${SITE.contactEmail}`}>{SITE.contactEmail}</a>. Do not include confidential disaster-assistance or insurance information.</p>
</StaticLayout>; }

export function TermsPage() { return <StaticLayout title="Terms of Service" eyebrow="Rules for using the site" description="These terms govern use of DisasterHistory Atlas and explain limitations of the public-data service." path="/terms" noindex>
  <p><strong>Effective date:</strong> August 1, 2026</p>
  <h2>Informational use only</h2><p>The site provides public-data organization and general explanations. It is not FEMA, an emergency service, insurer, engineer, lawyer, appraiser or disaster-assistance decision maker.</p>
  <h2>No guarantee</h2><p>Data may be delayed, incomplete, revised or temporarily unavailable. The site does not guarantee that every event, loss, payment or affected location is represented.</p>
  <h2>Responsible use</h2><p>Users may not misrepresent the site as an official FEMA service, bypass technical limits, conduct automated abuse or present partial figures as complete official totals.</p>
  <h2>Third-party links</h2><p>Government and other external links are provided for convenience. Visitors must confirm the identity and current content of the destination site.</p>
  <h2>Changes</h2><p>The operator may update these terms when features, providers or legal requirements change.</p>
</StaticLayout>; }

export function CookiePolicyPage() { return <StaticLayout title="Cookie Policy" eyebrow="Browser storage and consent" description="The delivered site uses minimal browser storage and ships without advertising or analytics cookies enabled." path="/cookie-policy" noindex>
  <h2>Current default</h2><p>The project stores a theme preference in local storage. It does not require an account and does not set a first-party marketing cookie by default.</p>
  <h2>Hosting and security</h2><p>Cloudflare or another hosting provider may use necessary security and delivery technologies depending on the operator’s account configuration.</p>
  <h2>Future advertising</h2><p>If AdSense or another platform is enabled, the operator must implement appropriate consent, disclose advertising technologies and update this page before serving personalized advertising where consent is required.</p>
  <h2>Managing storage</h2><p>Visitors can clear site data through browser settings. Clearing local storage resets the selected appearance theme.</p>
</StaticLayout>; }

export function DisclaimerPage() { return <StaticLayout title="Disclaimer" eyebrow="Important limits" description="Understand what declaration and flood-claim data can and cannot establish before relying on a page." path="/disclaimer" noindex>
  <h2>Not an emergency service</h2><p>The site does not provide current warnings, evacuation instructions or emergency assistance. Follow official local and federal channels during an active event.</p>
  <h2>Not a property-risk assessment</h2><p>Historical declarations and NFIP claims do not determine whether an address is in a flood zone or will experience future damage.</p>
  <h2>Not insurance or legal advice</h2><p>Nothing on the site is an insurance quote, coverage opinion, legal recommendation or eligibility decision.</p>
  <h2>Partial and revised records</h2><p>API limits, redaction, missing fields and revisions can affect totals. Any partial sample is labeled and should not be represented as a complete county or event total.</p>
  <h2>Verify before acting</h2><p>Confirm current declarations, assistance requirements, flood maps, insurance information and local guidance through official sources and qualified professionals.</p>
</StaticLayout>; }
