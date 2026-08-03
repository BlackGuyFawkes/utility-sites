import { Link } from 'react-router-dom';
import { PAGES } from '../lib/siteConfig.js';
import { useSeo } from '../lib/useSeo.js';

export function About() {
  useSeo(PAGES.about);
  return (
    <div className="container page prose">
      <h1>About StatementIQ</h1>
      <p>
        StatementIQ started from a simple frustration: financial documents are written for
        institutions, not for the people who receive them. A bank statement is a wall of cryptic
        merchant codes. A paystub compresses your entire compensation into a column of abbreviations.
        Both hold answers to questions you actually care about — and both make you work to find them.
      </p>
      <p>
        This tool does that work for you, and does it privately. When you drop in a statement or
        paystub, the file is read entirely inside your browser. There is no upload step, no account,
        and no server that ever sees your numbers. That design isn’t an afterthought; for documents
        this sensitive, it’s the whole point.
      </p>
      <h2>What it does</h2>
      <p>
        The <Link to={PAGES.bankStatement.path}>Bank Statement Analyzer</Link> categorizes your
        spending, surfaces recurring charges and subscriptions, compares what came in against what
        went out, and flags anything unusually large. The{' '}
        <Link to={PAGES.paystub.path}>Paystub Analyzer</Link> breaks your pay down from gross to net,
        itemizing every tax and deduction with a plain-English explanation of what it is and where it
        goes.
      </p>
      <h2>What it isn’t</h2>
      <p>
        StatementIQ is an informational tool, not a financial advisor. It helps you understand
        documents you already have; it doesn’t tell you what to do with your money. For decisions that
        carry real weight, a qualified professional is the right call. See our{' '}
        <Link to={PAGES.disclaimer.path}>disclaimer</Link> for the details.
      </p>
      <h2>How it stays free</h2>
      <p>
        The site is supported by advertising, which lets us keep every feature free with no account
        required. We don’t sell data — there’s no data to sell, since nothing leaves your device.
      </p>
      <p>
        Questions or feedback? <Link to={PAGES.contact.path}>Get in touch</Link>.
      </p>
    </div>
  );
}

export function Contact() {
  useSeo(PAGES.contact);
  return (
    <div className="container page prose">
      <h1>Contact</h1>
      <p>
        We’d like to hear from you — whether something didn’t parse correctly, you have an idea for a
        feature, or you just have a question about how StatementIQ works.
      </p>
      <h2>Email</h2>
      <p>
        Reach us at <a href="mailto:hello@statementiq.example">hello@statementiq.example</a>. We read
        every message and aim to reply within a few business days.
      </p>
      <h2>Reporting a parsing issue</h2>
      <p>
        If a statement or paystub didn’t read correctly, it helps to know the document type (bank
        statement or paystub), the file format (PDF or CSV), and which figures looked wrong. Please
        don’t send us the document itself — we never want to receive your financial data. A
        description of the problem is enough for us to improve the parser.
      </p>
      <h2>Privacy questions</h2>
      <p>
        For anything about how your data is handled, our <Link to={PAGES.privacy.path}>Privacy Policy</Link>{' '}
        covers the full model, and we’re glad to answer specifics by email.
      </p>
    </div>
  );
}
