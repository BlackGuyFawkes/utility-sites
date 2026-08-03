import { fmtMoney } from './utils.js';

// Produces plain-English observations. Framed as neutral observations, never
// directives, to stay on the right side of the "informational only" disclaimer.

export function bankInsights(data) {
  const out = [];
  const { summary, subscriptions, recurring, categoryBreakdown, unusual } = data;

  if (summary.net < 0) {
    out.push({
      tone: 'warn',
      title: 'Spending exceeded income this period',
      body: `Money out (${fmtMoney(summary.outflow)}) was higher than money in (${fmtMoney(
        summary.income
      )}), a gap of ${fmtMoney(Math.abs(summary.net))}. At this pace that is about ${fmtMoney(
        Math.abs(summary.net) * 12
      )} over a year — worth reviewing where the difference went.`,
    });
  } else if (summary.income > 0) {
    const rate = summary.net / summary.income;
    const savedPct = (rate * 100).toFixed(0);
    // Benchmark against common personal-finance savings-rate guideposts.
    let bench;
    if (rate >= 0.2) bench = 'That is at or above the commonly cited 20% savings-rate guidepost.';
    else if (rate >= 0.1) bench = 'That is in the 10–20% range many budgeting frameworks aim for.';
    else bench = 'Many budgeting frameworks suggest aiming for 10–20% if your situation allows.';
    out.push({
      tone: rate >= 0.1 ? 'ok' : 'info',
      title: `You kept about ${savedPct}% of what came in`,
      body: `Net positive of ${fmtMoney(summary.net)} across ${summary.count} transactions. ${bench}`,
    });
  }

  if (subscriptions.length) {
    const monthly = subscriptions.reduce((s, r) => s + r.avgAmount, 0);
    out.push({
      tone: 'info',
      title: `${subscriptions.length} likely subscription${subscriptions.length > 1 ? 's' : ''} detected`,
      body: `These recurring charges total about ${fmtMoney(monthly)} per cycle — roughly ${fmtMoney(
        monthly * 12
      )} a year: ${subscriptions
        .slice(0, 5)
        .map((s) => s.merchant)
        .join(', ')}. Cancelling ones you no longer use is a common quick win.`,
    });
  }

  const topCat = categoryBreakdown[0];
  if (topCat && summary.outflow > 0) {
    const pct = ((topCat.value / summary.outflow) * 100).toFixed(0);
    out.push({
      tone: 'info',
      title: `${topCat.name} was your biggest spending category`,
      body: `${fmtMoney(topCat.value)} (${pct}% of outflow), about ${fmtMoney(
        topCat.value * 12
      )} annualized. ${pct > 40 ? 'That is a large share concentrated in one area.' : ''}`,
    });
  }

  const fees = categoryBreakdown.find((c) => c.name === 'Fees & Interest');
  if (fees) {
    out.push({
      tone: 'warn',
      title: `You paid ${fmtMoney(fees.value)} in fees or interest`,
      body: `That is roughly ${fmtMoney(
        fees.value * 12
      )} a year if it repeats. Bank fees, overdraft charges, and interest are often avoidable — many banks waive them or offer no-fee accounts.`,
    });
  }

  if (unusual.length) {
    out.push({
      tone: 'warn',
      title: `${unusual.length} unusually large charge${unusual.length > 1 ? 's' : ''} to review`,
      body: `Largest: ${unusual[0].description} at ${fmtMoney(
        Math.abs(unusual[0].amount)
      )}. Make sure each is one you recognize.`,
    });
  }

  if (data.duplicates && data.duplicates.length) {
    const d = data.duplicates[0];
    out.push({
      tone: 'warn',
      title: `Possible duplicate charge${data.duplicates.length > 1 ? 's' : ''} found`,
      body: `${d.description} for ${fmtMoney(Math.abs(d.amount))} appears ${d.times} times within a few days. This can be legitimate, but double-billing is worth ruling out.`,
    });
  }

  return out;
}

export function paystubInsights(data) {
  const out = [];
  const { gross, net, totalTax, effectiveTaxRate, ficaTotal, deductions, ytd } = data;

  if (gross) {
    out.push({
      tone: 'info',
      title: `Your effective withholding rate is about ${(effectiveTaxRate * 100).toFixed(1)}%`,
      body: `${fmtMoney(totalTax)} of your ${fmtMoney(gross)} gross went to taxes this period. This is withholding, not your final tax bill — that is settled when you file.`,
    });
  }

  if (net && gross) {
    const takeHome = ((net / gross) * 100).toFixed(0);
    out.push({
      tone: 'ok',
      title: `You take home roughly ${takeHome}% of gross`,
      body: `Net pay of ${fmtMoney(net)} after ${fmtMoney(gross - net)} in taxes and deductions.`,
    });
  }

  const ficaCheck = data.ficaCheck;
  if (ficaCheck && ficaCheck.checks.length) {
    if (ficaCheck.allOk) {
      out.push({
        tone: 'ok',
        title: 'FICA withholding matches the statutory rates',
        body: `Social Security (6.2%) and Medicare (1.45%) came out as expected for your gross pay — ${fmtMoney(
          ficaTotal
        )} total. These are fixed by law and can't be changed via your W-4.`,
      });
    } else {
      const off = ficaCheck.checks.find((c) => !c.ok);
      out.push({
        tone: 'warn',
        title: `${off.name} withholding looks off from the expected rate`,
        body: `Expected about ${fmtMoney(off.expected)} (${(off.rate * 100).toFixed(
          2
        )}% of gross) but ${fmtMoney(
          off.withheld
        )} was withheld. This can happen with pre-tax benefits, multiple pay types, or the Social Security wage cap — but if none of those apply, it's worth asking payroll.`,
      });
    }
  } else if (ficaTotal) {
    out.push({
      tone: 'info',
      title: 'FICA (Social Security + Medicare) is a fixed payroll tax',
      body: `${fmtMoney(
        ficaTotal
      )} this period. Unlike income tax, you cannot adjust FICA via your W-4 — the rates are set by law.`,
    });
  }

  const retirement = deductions.find((d) => d.key === 'retirement');
  if (!retirement) {
    out.push({
      tone: 'info',
      title: 'No retirement contribution detected',
      body: 'If your employer offers a 401(k) match, contributing at least enough to capture it is a common consideration — this is an observation, not advice.',
    });
  } else {
    out.push({
      tone: 'ok',
      title: `You're contributing ${fmtMoney(retirement.current)} to retirement`,
      body: 'Pre-tax retirement contributions reduce your taxable income for the period.',
    });
  }

  if (ytd.federal && ytd.gross) {
    out.push({
      tone: 'info',
      title: 'Year-to-date snapshot',
      body: `So far this year: ${fmtMoney(ytd.gross)} gross, ${fmtMoney(
        ytd.federal
      )} federal tax withheld. If your withholding looks far off from your expected bracket, a W-4 review is worth considering.`,
    });
  }

  return out;
}
