import { Link } from 'react-router-dom';
import { PAGES, canonical } from '../lib/siteConfig.js';
import { useSeo } from '../lib/useSeo.js';
import { FAQ, faqJsonLd, Disclaimer } from '../components/common.jsx';
import Analyzer from '../components/Analyzer.jsx';

const faqs = [
  { q: 'What’s the best file to upload?', a: <p>A CSV export from your online banking gives the cleanest results, because the columns are already structured. PDF statements work too — StatementIQ reads the transaction lines directly. If a format gives odd results, paste the transaction rows as text.</p>, plain: 'A CSV export gives the cleanest results; PDF statements and pasted text also work.' },
  { q: 'How does categorization work?', a: <p>Each transaction description is matched against a library of merchant and keyword patterns — groceries, dining, transport, subscriptions, utilities, and more. Matching happens entirely in your browser. Anything unrecognized is grouped under “Other.”</p>, plain: 'Transaction descriptions are matched to categories using keyword patterns, all in your browser.' },
  { q: 'How are subscriptions detected?', a: <p>StatementIQ looks for charges from the same merchant that repeat with a similar amount. Two or more consistent charges are flagged as recurring, and known subscription services are tagged specifically so you can review them.</p>, plain: 'Repeated charges from the same merchant with similar amounts are flagged as recurring or subscriptions.' },
  { q: 'What counts as “unusual” activity?', a: <p>Debits that are statistically far larger than your typical spending for the period (more than two standard deviations above your average) are surfaced for review. It’s a prompt to double-check, not an accusation of fraud.</p>, plain: 'Charges far larger than your typical spending are surfaced for review.' },
  { q: 'Can it handle multiple accounts?', a: <p>Analyze one statement at a time for the clearest picture. You can run several statements in sequence — each is processed independently and nothing carries over between them.</p>, plain: 'Analyze one statement at a time; run several in sequence if needed.' },
  { q: 'How does it spot duplicate charges?', a: <p>StatementIQ groups debits by merchant and amount, then flags any that repeat within a few days. That pattern often points to accidental double-billing — a retry that went through twice, or a subscription charged on overlapping cycles. It’s a prompt to verify, since legitimate repeat purchases happen too.</p>, plain: 'It flags debits with the same merchant and amount occurring within a few days, a common sign of double-billing.' },
];

export default function BankStatement() {
  useSeo(PAGES.bankStatement, [
    { '@type': 'WebApplication', name: 'Bank Statement Analyzer', url: canonical(PAGES.bankStatement.path), applicationCategory: 'FinanceApplication', operatingSystem: 'Web', offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' } },
    faqJsonLd(faqs),
  ]);

  return (
    <div className="container page">
      <span className="eyebrow">Bank Statements</span>
      <h1>Bank Statement Analyzer</h1>
      <p className="prose" style={{ fontSize: '1.1rem' }}>
        See where your money actually goes. Upload a bank statement and get spending broken down by
        category, recurring charges and subscriptions flagged, income measured against outflow, and
        a running view of your balance — all without your data leaving your browser.
      </p>

      <Disclaimer compact />
      <Analyzer mode="bank" />

      <section className="section prose">
        <h2>What you’ll see</h2>
        <p>
          Once your statement is read, StatementIQ builds a dashboard around four questions people
          most often ask about their money:
        </p>
        <h3>Where does it go?</h3>
        <p>Every debit is sorted into a category and totalled, so you can see at a glance whether dining, groceries, or shopping is taking the biggest bite — and what share of your outflow each represents.</p>
        <h3>What repeats every month?</h3>
        <p>Recurring charges are grouped by merchant. Subscriptions you forgot about are the most common “found money” on any statement, and they’re called out specifically.</p>
        <h3>Am I net positive?</h3>
        <p>Income and outflow are tallied and compared, with a clear net figure and the percentage of income you kept for the period.</p>
        <h3>Anything I should double-check?</h3>
        <p>Charges that are unusually large relative to your normal spending are flagged so nothing slips past unnoticed. StatementIQ also looks for possible duplicate charges — the same merchant and amount hitting your account within a few days — so you can rule out accidental double-billing.</p>
      </section>

      <section className="section">
        <h2>Frequently asked questions</h2>
        <FAQ items={faqs} />
      </section>

      <section className="section">
        <p>Looking at a paycheck instead? Try the <Link to={PAGES.paystub.path}>Paystub Analyzer</Link>, or read <Link to={PAGES.about.path}>how StatementIQ works</Link>.</p>
      </section>

      <Disclaimer />
    </div>
  );
}
