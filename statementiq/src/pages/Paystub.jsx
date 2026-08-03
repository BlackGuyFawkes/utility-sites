import { Link } from 'react-router-dom';
import { PAGES, canonical } from '../lib/siteConfig.js';
import { useSeo } from '../lib/useSeo.js';
import { FAQ, faqJsonLd, Disclaimer } from '../components/common.jsx';
import Analyzer from '../components/Analyzer.jsx';

const faqs = [
  { q: 'What is the difference between gross and net pay?', a: <p>Gross pay is your total earnings before anything is taken out. Net pay — your take-home — is what remains after taxes and deductions. StatementIQ shows every step between the two.</p>, plain: 'Gross is total earnings before deductions; net is take-home after taxes and deductions.' },
  { q: 'What is FICA and can I change it?', a: <p>FICA is Social Security (6.2%) plus Medicare (1.45%), required by federal law on your wages. Unlike income tax, you can’t reduce FICA through your W-4 — the rates are fixed.</p>, plain: 'FICA is Social Security plus Medicare, a fixed federal payroll tax you cannot adjust via your W-4.' },
  { q: 'Why is my withholding higher or lower than my tax bracket?', a: <p>Withholding is an estimate your employer sends to the IRS each pay period based on your W-4. It rarely matches your final tax exactly — that’s reconciled when you file. Large gaps can mean a refund or a balance due.</p>, plain: 'Withholding is a per-paycheck estimate from your W-4; it is reconciled when you file your taxes.' },
  { q: 'What does YTD mean?', a: <p>Year-to-date: the running total of a figure from January 1 through the current pay date. YTD gross and YTD tax help you see whether your withholding is on track for the year.</p>, plain: 'Year-to-date is the running total from January 1 through the current pay date.' },
  { q: 'Does this work with non-ADP paystubs?', a: <p>It’s tuned for ADP earnings statements but recognizes the standard gross, tax, and deduction lines used by most payroll providers. If a line isn’t recognized, paste the paystub text to help it read the figures.</p>, plain: 'It is tuned for ADP but recognizes standard pay lines from most payroll providers.' },
  { q: 'How does the FICA rate check work?', a: <p>Social Security is withheld at 6.2% and Medicare at 1.45% of your gross pay — rates fixed by federal law. StatementIQ multiplies your gross by those rates and compares the result to what was actually withheld. Small differences are normal (pre-tax benefits, the Social Security wage cap, multiple pay types), but a large gap is worth raising with your payroll department.</p>, plain: 'It compares your withheld Social Security and Medicare against the statutory 6.2% and 1.45% rates applied to your gross pay.' },
];

export default function Paystub() {
  useSeo(PAGES.paystub, [
    { '@type': 'WebApplication', name: 'ADP Paystub Analyzer', url: canonical(PAGES.paystub.path), applicationCategory: 'FinanceApplication', operatingSystem: 'Web', offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' } },
    faqJsonLd(faqs),
  ]);

  return (
    <div className="container page">
      <span className="eyebrow">Paystubs</span>
      <h1>ADP Paystub Analyzer</h1>
      <p className="prose" style={{ fontSize: '1.1rem' }}>
        Understand your paycheck line by line. Upload an ADP earnings statement and StatementIQ shows
        how your gross pay becomes take-home — every tax and deduction itemized and explained in plain
        English, with year-to-date figures. It all happens in your browser.
      </p>

      <Disclaimer compact />
      <Analyzer mode="paystub" />

      <section className="section prose">
        <h2>Every line, explained</h2>
        <p>Paystubs pack a lot into a small space. StatementIQ separates the figures into three buckets and explains each one:</p>
        <h3>Taxes</h3>
        <p>Federal income tax, state and local tax, and FICA (Social Security and Medicare). We show the amount for the period and, where available, the year-to-date total — plus what each tax actually funds.</p>
        <h3>Deductions</h3>
        <p>Retirement contributions (401(k)/403(b)), health, dental, and vision premiums, HSA/FSA, and any garnishments. Pre-tax deductions are noted because they lower your taxable income.</p>
        <h3>The bottom line</h3>
        <p>Your effective withholding rate — the share of gross that went to taxes this period — and your take-home percentage, so you can see the full picture at a glance. StatementIQ also runs a FICA rate check: because Social Security (6.2%) and Medicare (1.45%) are set by law, it compares what was withheld against what those rates imply for your gross pay, and flags anything that looks off.</p>
      </section>

      <section className="section">
        <h2>Frequently asked questions</h2>
        <FAQ items={faqs} />
      </section>

      <section className="section">
        <p>Want to see where that take-home goes? Try the <Link to={PAGES.bankStatement.path}>Bank Statement Analyzer</Link>.</p>
      </section>

      <Disclaimer />
    </div>
  );
}
