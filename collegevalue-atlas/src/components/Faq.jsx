export default function Faq({ title = 'Frequently asked questions', items }) {
  return <section className="content-section faq-section"><div className="section-heading"><p className="eyebrow">Helpful context</p><h2>{title}</h2></div><div className="faq-list">{items.map((item) => <details key={item.question}><summary>{item.question}</summary><p>{item.answer}</p></details>)}</div></section>;
}
