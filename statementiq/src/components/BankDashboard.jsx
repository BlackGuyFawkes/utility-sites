import {
  PieChart, Pie, Cell, ResponsiveContainer, Tooltip, LineChart, Line, XAxis, YAxis, CartesianGrid,
} from 'recharts';
import { fmtMoney, fmtDate, CATEGORY_COLORS } from '../parsers/utils.js';
import { bankInsights } from '../parsers/advice.js';

function Stat({ label, value, accent }) {
  return (
    <div className="card" style={{ padding: '1.1rem 1.25rem' }}>
      <div className="muted" style={{ fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
        {label}
      </div>
      <div style={{ fontSize: '1.6rem', fontWeight: 700, fontFamily: 'var(--font-mono)', color: accent }}>
        {value}
      </div>
    </div>
  );
}

const toneColor = { warn: 'var(--danger)', ok: 'var(--ok)', info: 'var(--teal-500)' };

export default function BankDashboard({ data }) {
  const { summary, categoryBreakdown, dailyFlow, recurring, subscriptions, transactions, unusual } = data;
  const insights = bankInsights(data);

  return (
    <div>
      <div className="grid-3" style={{ marginBottom: '1.5rem' }}>
        <Stat label="Money In" value={fmtMoney(summary.income)} accent="var(--ok)" />
        <Stat label="Money Out" value={fmtMoney(summary.outflow)} accent="var(--danger)" />
        <Stat label="Net" value={fmtMoney(summary.net)} accent={summary.net >= 0 ? 'var(--ok)' : 'var(--danger)'} />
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
        <div className="card">
          <h3 style={{ marginTop: 0 }}>Spending by category</h3>
          {categoryBreakdown.length ? (
            <ResponsiveContainer width="100%" height={280}>
              <PieChart>
                <Pie data={categoryBreakdown} dataKey="value" nameKey="name" innerRadius={55} outerRadius={95} paddingAngle={2}>
                  {categoryBreakdown.map((c) => (
                    <Cell key={c.name} fill={CATEGORY_COLORS[c.name] || '#9aa5a3'} />
                  ))}
                </Pie>
                <Tooltip formatter={(v) => fmtMoney(v)} />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <p className="muted">No categorized spending found.</p>
          )}
          <ul style={{ listStyle: 'none', padding: 0, margin: '0.5rem 0 0', fontSize: '0.88rem' }}>
            {categoryBreakdown.slice(0, 6).map((c) => (
              <li key={c.name} style={{ display: 'flex', justifyContent: 'space-between', padding: '2px 0' }}>
                <span>
                  <span style={{ display: 'inline-block', width: 10, height: 10, borderRadius: 2, background: CATEGORY_COLORS[c.name] || '#9aa5a3', marginRight: 8 }} />
                  {c.name}
                </span>
                <span className="num">{fmtMoney(c.value)}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="card">
          <h3 style={{ marginTop: 0 }}>Balance over time</h3>
          {dailyFlow.length ? (
            <ResponsiveContainer width="100%" height={280}>
              <LineChart data={dailyFlow} margin={{ top: 8, right: 8, left: 8, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="date" tick={{ fontSize: 11 }} minTickGap={24} />
                <YAxis tick={{ fontSize: 11 }} width={48} tickFormatter={(v) => `$${Math.round(v / 100) / 10}k`} />
                <Tooltip formatter={(v) => fmtMoney(v)} />
                <Line type="monotone" dataKey="balance" stroke="var(--teal-500)" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <p className="muted">Not enough dated transactions to chart a trend.</p>
          )}
        </div>
      </div>

      {recurring.length > 0 && (
        <div className="card" style={{ marginBottom: '1.5rem' }}>
          <h3 style={{ marginTop: 0 }}>
            Recurring charges{' '}
            {subscriptions.length > 0 && <span className="badge">{subscriptions.length} subscriptions</span>}
          </h3>
          <table className="data">
            <thead>
              <tr><th>Merchant</th><th>Category</th><th>Times</th><th className="num">Avg amount</th></tr>
            </thead>
            <tbody>
              {recurring.slice(0, 12).map((r, i) => (
                <tr key={i}>
                  <td>{r.merchant}</td>
                  <td>{r.category}</td>
                  <td>{r.count}</td>
                  <td className="num">{fmtMoney(r.avgAmount)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {unusual.length > 0 && (
        <div className="card" style={{ marginBottom: '1.5rem', borderLeft: '3px solid var(--danger)' }}>
          <h3 style={{ marginTop: 0 }}>Charges worth a second look</h3>
          <table className="data">
            <thead><tr><th>Date</th><th>Description</th><th>Why</th><th className="num">Amount</th></tr></thead>
            <tbody>
              {unusual.map((u, i) => (
                <tr key={i}>
                  <td>{fmtDate(u.date)}</td>
                  <td>{u.description}</td>
                  <td className="muted">{u.reason}</td>
                  <td className="num">{fmtMoney(Math.abs(u.amount))}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {data.duplicates && data.duplicates.length > 0 && (
        <div className="card" style={{ marginBottom: '1.5rem', borderLeft: '3px solid var(--danger)' }}>
          <h3 style={{ marginTop: 0 }}>Possible duplicate charges</h3>
          <p className="muted" style={{ marginTop: 0, fontSize: '0.9rem' }}>
            Same merchant and amount within a few days. Often legitimate, but worth confirming you
            weren't billed twice.
          </p>
          <table className="data">
            <thead><tr><th>Description</th><th>Times</th><th className="num">Amount each</th></tr></thead>
            <tbody>
              {data.duplicates.map((d, i) => (
                <tr key={i}>
                  <td>{d.description}</td>
                  <td>{d.times}</td>
                  <td className="num">{fmtMoney(Math.abs(d.amount))}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <details className="card">
        <summary style={{ cursor: 'pointer', fontWeight: 600 }}>
          All transactions ({transactions.length})
        </summary>
        <div style={{ overflowX: 'auto', marginTop: '1rem' }}>
          <table className="data">
            <thead><tr><th>Date</th><th>Description</th><th>Category</th><th className="num">Amount</th></tr></thead>
            <tbody>
              {transactions.map((t, i) => (
                <tr key={i}>
                  <td>{fmtDate(t.date)}</td>
                  <td>{t.description}</td>
                  <td>{t.category}</td>
                  <td className="num" style={{ color: t.amount >= 0 ? 'var(--ok)' : 'inherit' }}>
                    {fmtMoney(t.amount)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </div>
  );
}
