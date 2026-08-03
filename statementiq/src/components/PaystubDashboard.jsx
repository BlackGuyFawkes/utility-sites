import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { fmtMoney } from '../parsers/utils.js';
import { paystubInsights } from '../parsers/advice.js';
import { GLOSSARY } from '../parsers/paystub.js';

const toneColor = { warn: 'var(--danger)', ok: 'var(--ok)', info: 'var(--teal-500)' };

function Stat({ label, value, accent }) {
  return (
    <div className="card" style={{ padding: '1.1rem 1.25rem' }}>
      <div className="muted" style={{ fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{label}</div>
      <div style={{ fontSize: '1.6rem', fontWeight: 700, fontFamily: 'var(--font-mono)', color: accent }}>{value}</div>
    </div>
  );
}

export default function PaystubDashboard({ data }) {
  const { gross, net, totalTax, totalDeductions, effectiveTaxRate, taxes, deductions, ytd } = data;
  const insights = paystubInsights(data);

  // Build a simple gross→net breakdown bar dataset.
  const bars = [
    { name: 'Gross', value: gross, fill: 'var(--teal-700)' },
    { name: 'Taxes', value: totalTax, fill: 'var(--danger)' },
    { name: 'Deductions', value: totalDeductions, fill: 'var(--gold-dim)' },
    { name: 'Net', value: net, fill: 'var(--ok)' },
  ];

  return (
    <div>
      <div className="grid-3" style={{ marginBottom: '1.5rem' }}>
        <Stat label="Gross Pay" value={fmtMoney(gross)} accent="var(--teal-500)" />
        <Stat label="Taxes + Deductions" value={fmtMoney(totalTax + totalDeductions)} accent="var(--danger)" />
        <Stat label="Net (Take-home)" value={fmtMoney(net)} accent="var(--ok)" />
      </div>

      <div className="card" style={{ marginBottom: '1.5rem' }}>
        <h3 style={{ marginTop: 0 }}>How gross becomes net</h3>
        <ResponsiveContainer width="100%" height={260}>
          <BarChart data={bars} margin={{ top: 8, right: 8, left: 8, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
            <XAxis dataKey="name" tick={{ fontSize: 12 }} />
            <YAxis tick={{ fontSize: 11 }} width={54} tickFormatter={(v) => `$${Math.round(v)}`} />
            <Tooltip formatter={(v) => fmtMoney(v)} />
            <Bar dataKey="value" radius={[4, 4, 0, 0]}>
              {bars.map((b, i) => <Cell key={i} fill={b.fill} />)}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
        <p className="muted" style={{ fontSize: '0.9rem', margin: '0.5rem 0 0' }}>
          Effective withholding rate: <strong>{(effectiveTaxRate * 100).toFixed(1)}%</strong> of gross.
        </p>
      </div>

      {insights.length > 0 && (
        <section aria-label="Key observations" style={{ marginBottom: '1.5rem' }}>
          <h2>What we noticed</h2>
          <div className="grid-2">
            {insights.map((ins, i) => (
              <div className="card" key={i} style={{ borderLeft: `3px solid ${toneColor[ins.tone]}` }}>
                <strong>{ins.title}</strong>
                <p className="muted" style={{ margin: '0.4rem 0 0' }}>{ins.body}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      <div className="grid-2" style={{ marginBottom: '1.5rem' }}>
        <LineItemTable title="Taxes withheld" items={taxes} total={totalTax} />
        <LineItemTable title="Deductions" items={deductions} total={totalDeductions} emptyMsg="No deductions detected on this stub." />
      </div>

      {data.ficaCheck && data.ficaCheck.checks.length > 0 && (
        <div
          className="card"
          style={{ marginBottom: '1.5rem', borderLeft: `3px solid ${data.ficaCheck.allOk ? 'var(--ok)' : 'var(--danger)'}` }}
        >
          <h3 style={{ marginTop: 0 }}>
            FICA rate check {data.ficaCheck.allOk ? '✓' : '⚠'}
          </h3>
          <p className="muted" style={{ marginTop: 0, fontSize: '0.9rem' }}>
            Social Security is 6.2% and Medicare 1.45% of gross pay. Here's how your withholding
            compares to those statutory rates:
          </p>
          <table className="data">
            <thead>
              <tr><th>Tax</th><th className="num">Withheld</th><th className="num">Expected</th><th>Status</th></tr>
            </thead>
            <tbody>
              {data.ficaCheck.checks.map((c) => (
                <tr key={c.name}>
                  <td>{c.name} ({(c.rate * 100).toFixed(2)}%)</td>
                  <td className="num">{fmtMoney(c.withheld)}</td>
                  <td className="num">{fmtMoney(c.expected)}</td>
                  <td style={{ color: c.ok ? 'var(--ok)' : 'var(--danger-text)' }}>
                    {c.ok ? 'Matches' : 'Review'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {(ytd.gross || ytd.net || ytd.federal) && (
        <div className="card">
          <h3 style={{ marginTop: 0 }}>Year to date</h3>
          <div className="grid-3">
            {ytd.gross != null && <Stat label="YTD Gross" value={fmtMoney(ytd.gross)} accent="var(--teal-500)" />}
            {ytd.federal != null && <Stat label="YTD Federal Tax" value={fmtMoney(ytd.federal)} accent="var(--danger)" />}
            {ytd.net != null && <Stat label="YTD Net" value={fmtMoney(ytd.net)} accent="var(--ok)" />}
          </div>
        </div>
      )}
    </div>
  );
}

function LineItemTable({ title, items, total, emptyMsg }) {
  if (!items.length) return (
    <div className="card"><h3 style={{ marginTop: 0 }}>{title}</h3><p className="muted">{emptyMsg || 'None detected.'}</p></div>
  );
  return (
    <div className="card">
      <h3 style={{ marginTop: 0 }}>{title}</h3>
      <table className="data">
        <thead><tr><th>Line</th><th className="num">Amount</th></tr></thead>
        <tbody>
          {items.map((it) => (
            <tr key={it.key}>
              <td>
                <span title={GLOSSARY[it.key] || ''} style={{ borderBottom: '1px dotted var(--text-muted)', cursor: 'help' }}>
                  {it.label}
                </span>
                <div className="muted" style={{ fontSize: '0.8rem', marginTop: 2 }}>{GLOSSARY[it.key]}</div>
              </td>
              <td className="num">{fmtMoney(it.current)}</td>
            </tr>
          ))}
          <tr style={{ fontWeight: 700 }}>
            <td>Total</td><td className="num">{fmtMoney(total)}</td>
          </tr>
        </tbody>
      </table>
    </div>
  );
}
