import { Link } from 'react-router-dom';
import { PAGES, SITE, canonical } from '../lib/siteConfig.js';
import { useSeo } from '../lib/useSeo.js';
import { FAQ, faqJsonLd, Disclaimer } from '../components/common.jsx';
import Analyzer from '../components/Analyzer.jsx';

const faqs = [
  {
    q: 'Is StatementIQ really free?',
    a: <p>Yes. Every feature is free to use. The site is supported by ads, which is why you may see advertising alongside the tools.</p>,
    plain: 'Yes. Every feature is free. The site is supported by advertising.',
  },
  {
    q: 'Does my financial data get uploaded anywhere?',
    a: <p>No. Both the bank-statement and paystub analyzers read your files directly in your browser. Your PDF or CSV is never transmitted to a server, never stored, and never logged. When you close the tab, the data is gone.</p>,
    plain: 'No. Files are read entirely in your browser and never uploaded, stored, or logged.',
  },
  {
    q: 'What file types can I use?',
    a: <p>PDF and CSV. Most banks let you export statements as CSV, which gives the most reliable results. PDF statements and ADP paystubs work too. You can also paste raw text if you prefer.</p>,
    plain: 'PDF and CSV files, or pasted text. CSV exports give the most reliable results.',
  },
  {
    q: 'Which banks and paystubs are supported?',
    a: <p>The bank analyzer works with statements and CSV exports from most major US and Canadian banks. The paystub analyzer is tuned for ADP earnings statements but recognizes standard gross, tax, and deduction lines from many payroll providers.</p>,
    plain: 'Most major US and Canadian banks, and ADP-style paystubs plus many other payroll providers.',
  },
  {
    q: 'Is this financial or tax advice?',
    a: <p>No. StatementIQ is an informational tool that helps you read and understand documents you already have. It does not give financial, tax, or legal advice. For decisions that matter, talk to a qualified professional.</p>,
    plain: 'No. It is informational only and not financial, tax, or legal advice.',
  },
];

export default function Home() {
  useSeo(PAGES.home, [
    {
      '@type': 'WebApplication',
      name: SITE.name,
      url: canonical('/'),
      applicationCategory: 'FinanceApplication',
      operatingSystem: 'Web',
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
      description: PAGES.home.description,
    },
    faqJsonLd(faqs),
  ]);

  return (
    <div className="container page">
      <section className="section" style={{ paddingTop: '1.5rem' }}>
        <span className="eyebrow">Private · In-browser · Free</span>
        <h1>Make sense of your bank statements and paystubs</h1>
        <p className="prose" style={{ fontSize: '1.15rem' }}>
          Upload a statement or ADP paystub and StatementIQ breaks it down into plain English —
          where your money goes, which charges repeat, and exactly how your gross pay becomes
          take-home. Everything runs on your device; nothing is uploaded.
        </p>
      </section>

      <section aria-label="Analyzer">
        <Analyzer mode="auto" />
      </section>

      <section className="section">
        <h2>How it works</h2>
        <div className="grid-3">
          <div className="card">
            <span className="eyebrow">Step 1</span>
            <h3 style={{ marginTop: '0.3rem' }}>Add your document</h3>
            <p className="muted">Drop a PDF or CSV, or paste the text. StatementIQ figures out whether it’s a bank statement or a paystub automatically.</p>
          </div>
          <div className="card">
            <span className="eyebrow">Step 2</span>
            <h3 style={{ marginTop: '0.3rem' }}>We read it locally</h3>
            <p className="muted">Your browser parses the file, categorizes transactions or itemizes pay lines, and finds patterns — no server involved.</p>
          </div>
          <div className="card">
            <span className="eyebrow">Step 3</span>
            <h3 style={{ marginTop: '0.3rem' }}>See it clearly</h3>
            <p className="muted">Charts, a plain-English summary, and specific observations you can act on — from unused subscriptions to withholding.</p>
          </div>
        </div>
      </section>

      <section className="section">
        <h2>Two tools, one workflow</h2>
        <div className="grid-2">
          <div className="card">
            <h3 style={{ marginTop: 0 }}>Bank Statement Analyzer</h3>
            <p className="muted">Categorize spending, flag recurring subscriptions, compare income against outflow, and spot unusual charges.</p>
            <Link className="btn" to={PAGES.bankStatement.path}>Analyze a statement</Link>
          </div>
          <div className="card">
            <h3 style={{ marginTop: 0 }}>Paystub Analyzer</h3>
            <p className="muted">See your full gross-to-net breakdown with every tax and deduction explained, plus year-to-date figures.</p>
            <Link className="btn" to={PAGES.paystub.path}>Analyze a paystub</Link>
          </div>
        </div>
      </section>

      <section className="section">
        <h2>Frequently asked questions</h2>
        <FAQ items={faqs} />
      </section>

      <Disclaimer />
    </div>
  );
}
