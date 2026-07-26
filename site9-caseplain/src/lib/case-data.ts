export interface CaseRecord {
  title: string
  court: string
  courtLevel: 'Federal' | 'State' | 'Administrative'
  date: string
  citation?: string
  docket?: string
  snippet: string
  sourceUrl: string
}

export interface LegalTopic {
  id: string
  title: string
  query: string
  resultCount: number
  audience: string
  overview: string
  keyIssues: string[]
  questionsForAttorney: string[]
  glossary: { term: string; definition: string }[]
  urgency: string
  sourceUrl: string
  cases: CaseRecord[]
}

const source = (query: string) => `https://www.courtlistener.com/?q=${encodeURIComponent(query)}&type=o`
const caseSearch = (title: string) => `https://www.courtlistener.com/?q=${encodeURIComponent(`"${title}"`)}&type=o`

export const LEGAL_TOPICS: LegalTopic[] = [
  {
    id: 'non-compete-agreements',
    title: 'Non-compete agreements',
    query: 'non-compete',
    resultCount: 4900,
    audience: 'Employees, contractors, founders, and employers',
    overview: 'Non-compete disputes usually turn on scope, duration, geography, consideration, legitimate business interests, and state-law enforceability. Cases also overlap with non-solicitation, confidentiality, trade-secret, and fiduciary-duty claims.',
    keyIssues: ['Scope and duration', 'Legitimate business interest', 'Consideration', 'Non-solicitation overlap', 'State-law differences', 'Injunctions and damages'],
    questionsForAttorney: ['Which state law governs the agreement?', 'Is the restriction broader than needed?', 'What consideration supported the covenant?', 'Could a non-solicit or confidentiality clause still apply?', 'What immediate response deadline applies?'],
    glossary: [
      { term: 'Covenant', definition: 'A contractual promise restricting or requiring conduct.' },
      { term: 'Consideration', definition: 'Something of value exchanged to support a contract.' },
      { term: 'Injunction', definition: 'A court order requiring or prohibiting specific action.' },
    ],
    urgency: 'Contract and injunction deadlines can move quickly; preserve the agreement and related communications.',
    sourceUrl: source('"non-compete"'),
    cases: [
      { title: 'Dr. Safadi & Assocs., Inc. v. McColley', court: 'Ohio Court of Appeals', courtLevel: 'State', date: 'April 14, 2023', citation: '2023 Ohio 1234', docket: 'L-22-1182', snippet: 'The employee expressed concern regarding the non-compete provision of her employment agreement.', sourceUrl: caseSearch('Dr. Safadi & Assocs., Inc. v. McColley') },
      { title: 'Baughman v. Baughman', court: 'Ohio Court of Appeals', courtLevel: 'State', date: 'June 16, 2021', citation: '173 N.E.3d 938; 2021 Ohio 2019', docket: '29870', snippet: 'The dispute involved payment in exchange for signing a five-year non-compete agreement.', sourceUrl: caseSearch('Baughman v. Baughman') },
      { title: 'Industrial Boiler & Mechanical Co. v. Evatt', court: 'Tennessee Court of Appeals', courtLevel: 'State', date: 'August 8, 2025', docket: 'E2024-00952-COA-R3-CV', snippet: 'The plaintiff raised several causes of action in a non-compete dispute.', sourceUrl: caseSearch('Industrial Boiler & Mechanical Co. v. Evatt') },
      { title: 'SandiCare, L.L.C. v. Wilson', court: 'Ohio Court of Appeals', courtLevel: 'State', date: 'September 13, 2017', citation: '2017 Ohio 7596; 97 N.E.3d 752', docket: '28306', snippet: 'The agreement was drafted to remain in effect after a transfer of client services.', sourceUrl: caseSearch('SandiCare, L.L.C. v. Wilson') },
      { title: 'Sterling Title Company v. Martin', court: 'North Carolina Court of Appeals', courtLevel: 'State', date: 'August 6, 2019', citation: '831 S.E.2d 627; 266 N.C. App. 593', docket: 'COA18-1189', snippet: 'Claims included breach of a non-compete agreement and breach of the implied duty of good faith.', sourceUrl: caseSearch('Sterling Title Company v. Martin') },
    ],
  },
  {
    id: 'wrongful-termination',
    title: 'Wrongful termination',
    query: 'wrongful termination',
    resultCount: 15000,
    audience: 'Employees, HR teams, managers, and public-sector workers',
    overview: 'Wrongful-termination cases often involve public-policy exceptions, retaliation, discrimination, contract rights, whistleblower protections, or statutory procedures. The label alone does not establish a claim; the legal source and forum matter.',
    keyIssues: ['Public-policy exception', 'Retaliation', 'Employment contract terms', 'Administrative exhaustion', 'Statutory deadlines', 'Available remedies'],
    questionsForAttorney: ['Which statute or public policy applies?', 'Was an internal or agency complaint required first?', 'What is the filing deadline?', 'What evidence connects the protected activity to the termination?', 'What remedies are realistically available?'],
    glossary: [
      { term: 'At-will employment', definition: 'A default employment relationship that can end without cause, subject to legal exceptions.' },
      { term: 'Retaliation', definition: 'Adverse action allegedly taken because of protected activity.' },
      { term: 'Public policy', definition: 'A legal interest that may limit an employer’s termination discretion.' },
    ],
    urgency: 'Administrative and court deadlines can be short; document dates, witnesses, policies, and termination communications.',
    sourceUrl: source('"wrongful termination"'),
    cases: [
      { title: 'Logan v. Champaign County Board of Elections', court: 'Ohio Court of Appeals', courtLevel: 'State', date: 'January 31, 2025', citation: '2025 Ohio 297', docket: '2024-CA-13', snippet: 'The appeal involved declaratory judgment and wrongful termination in violation of public-policy claims.', sourceUrl: caseSearch('Logan v. Champaign County Board of Elections') },
      { title: 'Smith v. Lincoln Electric Co.', court: 'Ohio Court of Appeals', courtLevel: 'State', date: 'October 31, 2024', citation: '2024 Ohio 5209', docket: '113340', snippet: 'The lawsuit alleged wrongful termination against public policy and other claims.', sourceUrl: caseSearch('Smith v. Lincoln Electric Co.') },
      { title: 'Hall v. Kosei St. Marys Corp.', court: 'Ohio Court of Appeals', courtLevel: 'State', date: 'June 20, 2023', citation: '218 N.E.3d 205; 2023 Ohio 2021', docket: '2-22-26', snippet: 'The employee raised wrongful-termination and retaliation claims.', sourceUrl: caseSearch('Hall v. Kosei St. Marys Corp.') },
      { title: 'House v. Iacovelli', court: 'Supreme Court of Ohio', courtLevel: 'State', date: 'February 12, 2020', citation: '159 Ohio St. 3d 466; 152 N.E.3d 178', docket: '2018-0434', snippet: 'The case addressed tort liability for wrongful termination in violation of public policy.', sourceUrl: caseSearch('House v. Iacovelli') },
      { title: 'Melanie Lemon v. Williamson County Schools', court: 'Supreme Court of Tennessee', courtLevel: 'State', date: 'January 7, 2021', docket: 'M2018-01878-SC-R11-CV', snippet: 'The court considered whether a wrongful-termination claim could be asserted under the relevant framework.', sourceUrl: caseSearch('Melanie Lemon v. Williamson County Schools') },
    ],
  },
  {
    id: 'employment-discrimination',
    title: 'Employment discrimination',
    query: 'employment discrimination',
    resultCount: 39000,
    audience: 'Employees, applicants, HR teams, and labor counsel',
    overview: 'Employment-discrimination opinions address protected classifications, adverse actions, comparators, hostile environments, retaliation, accommodations, and procedural requirements. Federal, state, and local frameworks may differ.',
    keyIssues: ['Protected classification', 'Adverse employment action', 'Comparator evidence', 'Accommodation process', 'Retaliation', 'Summary judgment standards'],
    questionsForAttorney: ['Which federal, state, or local law applies?', 'Was an EEOC or agency charge required?', 'What evidence shows motive or pretext?', 'Were accommodations requested and documented?', 'What deadlines and damages rules apply?'],
    glossary: [
      { term: 'Protected class', definition: 'A characteristic protected by anti-discrimination law.' },
      { term: 'Hostile environment', definition: 'Harassment alleged to be severe or pervasive under the governing standard.' },
      { term: 'Pretext', definition: 'Evidence suggesting the stated reason was not the real reason.' },
    ],
    urgency: 'Agency charge deadlines may arrive before court deadlines; preserve evaluations, complaints, and comparator information.',
    sourceUrl: source('"employment discrimination"'),
    cases: [
      { title: 'Linson v. Ohio Department of Rehabilitation & Correction', court: 'Ohio Court of Claims', courtLevel: 'State', date: 'April 10, 2024', citation: '2024 Ohio 1970', docket: '2022-00700JD', snippet: 'Claims alleged employment discrimination based on age and disability.', sourceUrl: caseSearch('Linson v. Ohio Department of Rehabilitation & Correction') },
      { title: 'Asea v. University of Toledo College of Medicine', court: 'Ohio Court of Claims', courtLevel: 'State', date: 'August 16, 2024', citation: '2024 Ohio 4572', docket: '2021-00686JD', snippet: 'The opinion discusses proof of discriminatory conduct in an employment-discrimination case.', sourceUrl: caseSearch('Asea v. University of Toledo College of Medicine') },
      { title: 'Leach v. Ohio State University', court: 'Ohio Court of Appeals', courtLevel: 'State', date: 'December 5, 2024', citation: '258 N.E.3d 723; 2024 Ohio 5694', docket: '24AP-111', snippet: 'Claims included discrimination based on sex and race and a hostile work environment.', sourceUrl: caseSearch('Leach v. Ohio State University') },
      { title: 'John Wetherbee v. Southern Nuclear Operating Co.', court: 'U.S. Court of Appeals for the Eleventh Circuit', courtLevel: 'Federal', date: 'June 11, 2014', citation: '754 F.3d 901', docket: '13-10305', snippet: 'The appeal involved alleged disability discrimination based on information obtained during a required medical evaluation.', sourceUrl: caseSearch('John Wetherbee v. Southern Nuclear Operating Co.') },
      { title: 'Wilson v. Regions Financial Corp.', court: 'U.S. District Court, Northern District of Georgia', courtLevel: 'Federal', date: 'August 28, 2015', citation: '352 F. Supp. 3d 1241', docket: '2:14-cv-00105-RWS', snippet: 'The order addressed a putative class action and motions in an employment-practices dispute.', sourceUrl: caseSearch('Wilson v. Regions Financial Corp.') },
    ],
  },
  {
    id: 'wage-and-hour',
    title: 'Wage and hour',
    query: 'wage and hour',
    resultCount: 6900,
    audience: 'Workers, payroll teams, class-action researchers, and employers',
    overview: 'Wage-and-hour litigation commonly covers unpaid overtime, off-the-clock work, classification, meal and rest breaks, wage statements, tips, commissions, and class or collective certification.',
    keyIssues: ['Overtime classification', 'Off-the-clock work', 'Meal and rest breaks', 'Class certification', 'Damages and penalties', 'Arbitration clauses'],
    questionsForAttorney: ['Which employee classification applies?', 'What time records and policies exist?', 'Is arbitration or a class waiver implicated?', 'What state wage statutes apply?', 'How are damages and penalties calculated?'],
    glossary: [
      { term: 'Collective action', definition: 'A procedure used for certain federal wage claims by similarly situated workers.' },
      { term: 'Misclassification', definition: 'Treating a worker as exempt or independent when the applicable test says otherwise.' },
      { term: 'Liquidated damages', definition: 'Additional damages authorized by some wage statutes.' },
    ],
    urgency: 'Wage limitations periods vary; collect pay stubs, schedules, time records, policies, and arbitration documents.',
    sourceUrl: source('"wage and hour"'),
    cases: [
      { title: 'Safeway Wage and Hour Cases', court: 'California Court of Appeal', courtLevel: 'State', date: 'December 19, 2019', docket: 'B287103', snippet: 'A coordinated California wage-and-hour case from Los Angeles County.', sourceUrl: caseSearch('Safeway Wage and Hour Cases') },
      { title: 'In re Uber Technologies Wage and Hour Cases', court: 'California Court of Appeal', courtLevel: 'State', date: 'September 29, 2023', docket: 'A166355', snippet: 'Coordinated Uber Technologies wage-and-hour cases from San Francisco.', sourceUrl: caseSearch('In re Uber Technologies Wage and Hour Cases') },
      { title: 'In re Novartis Wage and Hour Litigation', court: 'U.S. Court of Appeals for the Second Circuit', courtLevel: 'Federal', date: 'July 6, 2010', citation: '611 F.3d 141', docket: '09-0437-cv', snippet: 'A federal wage-and-hour appeal involving Novartis.', sourceUrl: caseSearch('In re Novartis Wage and Hour Litigation') },
      { title: 'In re Certified Tire & Service Centers Wage & Hour Cases', court: 'Supreme Court of California', courtLevel: 'State', date: 'January 16, 2019', citation: '242 Cal. Rptr. 3d 417; 433 P.3d 1', docket: 'S252517', snippet: 'A California wage-and-hour class-action matter deferred pending a related issue.', sourceUrl: caseSearch('In re Certified Tire & Service Centers Wage & Hour Cases') },
      { title: 'In re Wal-Mart Wage and Hour Employment Practices Litigation', court: 'Judicial Panel on Multidistrict Litigation', courtLevel: 'Administrative', date: 'February 16, 2006', citation: '416 F. Supp. 2d 1356', docket: '1735', snippet: 'A multidistrict litigation proceeding involving Wal-Mart wage-and-hour employment practices.', sourceUrl: caseSearch('In re Wal-Mart Wage and Hour Employment Practices Litigation') },
    ],
  },
  {
    id: 'landlord-tenant',
    title: 'Landlord and tenant',
    query: 'landlord tenant',
    resultCount: 11000,
    audience: 'Tenants, landlords, property managers, and housing advocates',
    overview: 'Landlord-tenant opinions often address possession, notices, habitability, repairs, deposits, statutory damages, leases, public housing, and emergency rental protections. State and local procedure can control the outcome.',
    keyIssues: ['Notice requirements', 'Possession and eviction', 'Habitability', 'Security deposits', 'Lease interpretation', 'Statutory damages'],
    questionsForAttorney: ['Which state or local landlord-tenant act applies?', 'Was the required notice served correctly?', 'What repair and habitability evidence exists?', 'Are deposit deductions itemized?', 'What emergency housing protections may apply?'],
    glossary: [
      { term: 'Habitability', definition: 'Legal standards for safe and livable rental conditions.' },
      { term: 'Possession', definition: 'The legal right to occupy or recover the property.' },
      { term: 'Notice to quit', definition: 'A formal notice that may be required before an eviction filing.' },
    ],
    urgency: 'Eviction timelines can be very short; keep the lease, notices, rent ledger, photos, repair requests, and service records.',
    sourceUrl: source('"landlord tenant"'),
    cases: [
      { title: 'Rader v. RLJ Management Co.', court: 'Ohio Court of Appeals', courtLevel: 'State', date: 'February 5, 2024', citation: '235 N.E.3d 608; 2024 Ohio 391', docket: '5-23-37', snippet: 'The appeal considered whether a claim under the Landlord-Tenant Act was adequately pleaded.', sourceUrl: caseSearch('Rader v. RLJ Management Co.') },
      { title: 'Brazzil v. RSH 506, L.L.C.', court: 'Ohio Court of Appeals', courtLevel: 'State', date: 'May 2, 2025', citation: '2025 Ohio 1581', docket: 'L-24-1158', snippet: 'The opinion discusses Ohio’s Landlord-Tenant Act and its balance of competing interests.', sourceUrl: caseSearch('Brazzil v. RSH 506, L.L.C.') },
      { title: 'Hegenes Apartment Management v. Borlay', court: 'Supreme Court of North Dakota', courtLevel: 'State', date: 'July 7, 2023', citation: '993 N.W.2d 374; 2023 ND 123', docket: '20220349', snippet: 'A North Dakota Supreme Court landlord-tenant opinion.', sourceUrl: caseSearch('Hegenes Apartment Management v. Borlay') },
      { title: 'Mandzuch v. Affordable Reasonable Rentals, L.L.C.', court: 'Ohio Court of Appeals', courtLevel: 'State', date: 'May 28, 2019', citation: '2019 Ohio 2092', docket: '2018-G-0179', snippet: 'Claims included statutory damages under the Landlord Tenant Act and reasonable attorney fees.', sourceUrl: caseSearch('Mandzuch v. Affordable Reasonable Rentals, L.L.C.') },
      { title: 'Goodman v. Dan Rich, L.L.C.', court: 'Ohio Court of Appeals', courtLevel: 'State', date: 'March 11, 2021', citation: '2021 Ohio 690', docket: '109581', snippet: 'The dispute concerned duties imposed by Ohio’s Landlord-Tenant Act.', sourceUrl: caseSearch('Goodman v. Dan Rich, L.L.C.') },
    ],
  },
  {
    id: 'data-breach',
    title: 'Data breach',
    query: 'data breach',
    resultCount: 510,
    audience: 'Consumers, employers, cybersecurity teams, insurers, and privacy counsel',
    overview: 'Data-breach opinions often focus on standing, actual or increased-risk injury, negligence, statutory claims, insurance coverage, class certification, and the adequacy of security practices.',
    keyIssues: ['Standing and injury', 'Increased-risk theory', 'Negligence and duty', 'Class certification', 'Insurance coverage', 'Statutory remedies'],
    questionsForAttorney: ['What data was exposed and how was it confirmed?', 'Did misuse or only increased risk occur?', 'Which state privacy statutes apply?', 'Is arbitration or class treatment implicated?', 'What evidence shows reasonable safeguards?'],
    glossary: [
      { term: 'Standing', definition: 'The legal right to bring a claim based on a concrete injury.' },
      { term: 'PII', definition: 'Personally identifiable information.' },
      { term: 'Duty of care', definition: 'A legal obligation to act with reasonable care under the circumstances.' },
    ],
    urgency: 'Preserve breach notices, credit-monitoring offers, account records, fraud evidence, and mitigation costs.',
    sourceUrl: source('"data breach"'),
    cases: [
      { title: 'In re Anthem, Inc. Data Breach Litigation', court: 'U.S. District Court, Northern District of California', courtLevel: 'Federal', date: 'February 14, 2016', citation: '162 F. Supp. 3d 953', docket: '15-MD-02617-LHK', snippet: 'The multidistrict litigation concerned healthcare information compromised in a data breach.', sourceUrl: caseSearch('In re Anthem, Inc. Data Breach Litigation') },
      { title: 'In re Horizon Healthcare Services Inc. Data Breach Litigation', court: 'U.S. Court of Appeals for the Third Circuit', courtLevel: 'Federal', date: 'January 20, 2017', citation: '846 F.3d 625', docket: '15-2309', snippet: 'The opinions discuss whether increased risk of identity theft or fraud alone establishes the required injury.', sourceUrl: caseSearch('In re Horizon Healthcare Services Inc. Data Breach Litigation') },
      { title: 'In re Community Health Systems, Inc.', court: 'Judicial Panel on Multidistrict Litigation', courtLevel: 'Administrative', date: 'February 4, 2015', citation: '84 F. Supp. 3d 1362', docket: 'MDL No. 2595', snippet: 'A customer-security data-breach multidistrict litigation proceeding.', sourceUrl: caseSearch('In re Community Health Systems, Inc.') },
      { title: 'Olson v. Ferrara Candy Co.', court: 'Illinois Appellate Court', courtLevel: 'State', date: 'June 25, 2025', citation: '2025 IL App (1st) 241126', docket: '1-24-1126', snippet: 'Former employees filed a data-breach class-action complaint.', sourceUrl: caseSearch('Olson v. Ferrara Candy Co.') },
      { title: 'Webb v. Injured Workers Pharmacy, LLC', court: 'U.S. Court of Appeals for the First Circuit', courtLevel: 'Federal', date: 'June 30, 2023', citation: '72 F.4th 365', docket: '22-1896', snippet: 'State-law claims related to a data breach that allegedly exposed personally identifiable information.', sourceUrl: caseSearch('Webb v. Injured Workers Pharmacy, LLC') },
    ],
  },
  {
    id: 'personal-injury',
    title: 'Personal injury',
    query: 'personal injury',
    resultCount: 150000,
    audience: 'Injured people, insurers, employers, and civil-litigation researchers',
    overview: 'Personal-injury opinions can involve negligence, causation, damages, insurance, settlement trusts, product exposure, maritime claims, and multidistrict litigation. The controlling statute and proof of causation are central.',
    keyIssues: ['Duty and breach', 'Causation', 'Damages', 'Insurance coverage', 'Settlement trusts', 'Limitations periods'],
    questionsForAttorney: ['Which legal theory fits the injury?', 'What evidence proves causation?', 'What insurance or trust recovery sources exist?', 'How should damages be documented?', 'What filing deadline applies?'],
    glossary: [
      { term: 'Negligence', definition: 'A claim based on duty, breach, causation, and damages.' },
      { term: 'Causation', definition: 'The link between conduct and claimed harm.' },
      { term: 'MDL', definition: 'Multidistrict litigation coordinated for pretrial proceedings.' },
    ],
    urgency: 'Seek appropriate medical care and preserve incident reports, photos, witness names, bills, and insurance communications.',
    sourceUrl: source('"personal injury"'),
    cases: [
      { title: 'In re Personal Injury Litigation', court: 'Texas Judicial Panel on Multidistrict Litigation', courtLevel: 'Administrative', date: 'March 7, 2007', citation: '283 S.W.3d 547', docket: 'MDL No. 07-0025', snippet: 'The panel considered maritime-worker personal-injury cases involving common factual issues.', sourceUrl: caseSearch('In re Personal Injury Litigation') },
      { title: 'Jackson v. Owens Corning/Fibreboard Asbestos Personal Injury Settlement Trust', court: 'U.S. Court of Appeals for the Seventh Circuit', courtLevel: 'Federal', date: 'December 1, 2014', citation: '585 F. App’x 908', docket: '14-2471', snippet: 'The appeal involved an asbestos personal-injury settlement trust.', sourceUrl: caseSearch('Jackson v. Owens Corning/Fibreboard Asbestos Personal Injury Settlement Trust') },
      { title: 'Manville Personal Injury Settlement Fund v. Blankenship', court: 'Supreme Court of Appeals of West Virginia', courtLevel: 'State', date: 'September 12, 2013', citation: '749 S.E.2d 329', docket: '11-1488', snippet: 'The opinions arose from a civil-contempt proceeding involving the Manville Personal Injury Settlement Trust.', sourceUrl: caseSearch('Manville Personal Injury Settlement Fund v. Blankenship') },
      { title: 'In re E.I. Du Pont De Nemours & Co. C-8 Personal Injury Litigation', court: 'U.S. District Court, Southern District of Ohio', courtLevel: 'Federal', date: 'May 26, 2016', citation: '348 F. Supp. 3d 698', docket: '2:13-md-2433', snippet: 'The multidistrict litigation involved claims for personal injury and wrongful death.', sourceUrl: caseSearch('In re E.I. Du Pont De Nemours & Co. C-8 Personal Injury Litigation') },
      { title: 'Federal-Mogul U.S. Asbestos Personal Injury Trust v. Continental Casualty Co.', court: 'U.S. Court of Appeals for the Sixth Circuit', courtLevel: 'Federal', date: 'July 8, 2011', citation: '666 F.3d 384', docket: '10-1290', snippet: 'An asbestos personal-injury trust pursued an insurance-related appeal.', sourceUrl: caseSearch('Federal-Mogul U.S. Asbestos Personal Injury Trust v. Continental Casualty Co.') },
    ],
  },
]

export function formatNumber(value: number): string {
  return new Intl.NumberFormat('en-US').format(value)
}

export function parseTopicYear(topic: LegalTopic): number[] {
  return topic.cases.map((record) => Number(record.date.slice(-4))).filter(Number.isFinite)
}

export function allCases(): CaseRecord[] {
  return LEGAL_TOPICS.flatMap((topic) => topic.cases)
}

export function totalResults(): number {
  return LEGAL_TOPICS.reduce((sum, topic) => sum + topic.resultCount, 0)
}
