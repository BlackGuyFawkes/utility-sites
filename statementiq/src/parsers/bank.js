import Papa from 'papaparse';
import { parseMoney, parseDate, categorize, detectRecurring } from './utils.js';

// ---- CSV path ----
export function parseBankCsv(csvText) {
  const { data, meta } = Papa.parse(csvText.trim(), {
    header: true,
    skipEmptyLines: true,
    transformHeader: (h) => h.trim(),
  });
  const headers = meta.fields || [];
  const col = (re) => headers.find((h) => re.test(h.toLowerCase()));

  const dateCol = col(/date|posted|posting/);
  const descCol = col(/desc|memo|detail|narrative|transaction|name|payee/);
  const amountCol = col(/^amount$|amt/);
  const debitCol = col(/debit|withdrawal|paid out|money out/);
  const creditCol = col(/credit|deposit|paid in|money in/);
  const balanceCol = col(/balance/);

  const txns = [];
  for (const row of data) {
    const desc = (descCol && row[descCol]) || '';
    let amount = null;
    if (amountCol && row[amountCol] != null && row[amountCol] !== '') {
      amount = parseMoney(row[amountCol]);
    } else {
      const debit = debitCol ? parseMoney(row[debitCol]) : null;
      const credit = creditCol ? parseMoney(row[creditCol]) : null;
      if (credit != null && credit !== 0) amount = Math.abs(credit);
      else if (debit != null && debit !== 0) amount = -Math.abs(debit);
    }
    if (amount == null && !desc) continue;
    txns.push({
      date: dateCol ? parseDate(row[dateCol]) : null,
      description: String(desc).trim(),
      amount: amount ?? 0,
      balance: balanceCol ? parseMoney(row[balanceCol]) : null,
      category: categorize(desc),
    });
  }
  return finalizeBank(txns);
}

// ---- PDF line path ----
// Match lines like: "03/14  STARBUCKS #123  -5.75  1,204.10"
const AMOUNT_RE = /\(?-?\$?\d{1,3}(?:,\d{3})+(?:\.\d{2})?\)?-?|\(?-?\$?\d+\.\d{2}\)?-?/g;
const DATE_LEAD = /^(\d{1,2}[/-]\d{1,2}(?:[/-]\d{2,4})?|\d{4}-\d{2}-\d{2}|[A-Za-z]{3,9}\.?\s+\d{1,2})/;

export function parseBankPdfLines(lines) {
  const txns = [];
  for (const line of lines) {
    const dm = line.match(DATE_LEAD);
    if (!dm) continue;
    const amounts = line.match(AMOUNT_RE);
    if (!amounts || amounts.length < 1) continue;

    // Description = text between the date and the first amount token.
    const firstAmtIdx = line.indexOf(amounts[0], dm[0].length);
    let desc = line.slice(dm[0].length, firstAmtIdx).trim();
    desc = desc.replace(/\s{2,}/g, ' ');
    if (!desc || desc.length < 2) continue;

    const nums = amounts.map(parseMoney).filter((n) => n != null);
    if (!nums.length) continue;

    // Heuristic: if 2+ numbers, last is running balance, prior is the txn amount.
    let amount, balance = null;
    if (nums.length >= 2) {
      amount = nums[nums.length - 2];
      balance = nums[nums.length - 1];
    } else {
      amount = nums[0];
    }
    // Sign: parenthesized/negative already handled; infer debit if description looks like spend.
    txns.push({
      date: parseDate(dm[0]),
      description: desc,
      amount,
      balance,
      category: categorize(desc),
    });
  }
  return finalizeBank(txns);
}

function finalizeBank(txns) {
  // Drop obvious header/total noise rows.
  const clean = txns.filter(
    (t) => !/^(total|subtotal|balance forward|beginning|ending)/i.test(t.description)
  );
  const income = clean.filter((t) => t.amount > 0).reduce((s, t) => s + t.amount, 0);
  const outflow = clean.filter((t) => t.amount < 0).reduce((s, t) => s + Math.abs(t.amount), 0);

  const byCategory = {};
  for (const t of clean) {
    if (t.amount >= 0) continue;
    byCategory[t.category] = (byCategory[t.category] || 0) + Math.abs(t.amount);
  }
  const categoryBreakdown = Object.entries(byCategory)
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value);

  const dated = clean.filter((t) => t.date).sort((a, b) => a.date - b.date);
  const dailyFlow = buildCashFlow(dated);

  const recurring = detectRecurring(clean);
  const subscriptions = recurring.filter((r) => r.isSubscription || r.category === 'Subscriptions');

  const unusual = flagUnusual(clean);
  const duplicates = flagDuplicates(clean);

  return {
    docType: 'bank',
    transactions: clean,
    summary: {
      count: clean.length,
      income,
      outflow,
      net: income - outflow,
      startDate: dated[0]?.date || null,
      endDate: dated[dated.length - 1]?.date || null,
    },
    categoryBreakdown,
    dailyFlow,
    recurring,
    subscriptions,
    unusual,
    duplicates,
  };
}

// Flag likely double-charges: same description + same amount within 3 days.
function flagDuplicates(txns) {
  const debits = txns.filter((t) => t.amount < 0 && t.date);
  const groups = new Map();
  for (const t of debits) {
    const key = `${t.description.toLowerCase().slice(0, 24)}|${Math.abs(t.amount).toFixed(2)}`;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(t);
  }
  const dupes = [];
  for (const [, group] of groups) {
    if (group.length < 2) continue;
    const sorted = group.slice().sort((a, b) => a.date - b.date);
    let close = false;
    for (let i = 1; i < sorted.length; i++) {
      const days = (sorted[i].date - sorted[i - 1].date) / 86400000;
      if (days <= 3) close = true;
    }
    if (close) {
      dupes.push({
        description: group[0].description,
        amount: group[0].amount,
        times: group.length,
      });
    }
  }
  return dupes.sort((a, b) => Math.abs(b.amount) - Math.abs(a.amount)).slice(0, 5);
}

function buildCashFlow(dated) {
  // Cumulative net over time (uses balance if present, else runs a tally).
  let running = 0;
  const hasBalance = dated.some((t) => t.balance != null);
  return dated.map((t) => {
    running += t.amount;
    return {
      date: t.date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      balance: hasBalance && t.balance != null ? t.balance : running,
    };
  });
}

function flagUnusual(txns) {
  const debits = txns.filter((t) => t.amount < 0).map((t) => Math.abs(t.amount));
  if (debits.length < 4) return [];
  const mean = debits.reduce((a, b) => a + b, 0) / debits.length;
  const sd = Math.sqrt(debits.reduce((a, b) => a + (b - mean) ** 2, 0) / debits.length);
  const threshold = mean + 2 * sd;
  return txns
    .filter((t) => t.amount < 0 && Math.abs(t.amount) > threshold && Math.abs(t.amount) > 100)
    .map((t) => ({
      ...t,
      reason: `Unusually large — ${((Math.abs(t.amount) / mean) || 0).toFixed(1)}× your average spend`,
    }))
    .sort((a, b) => Math.abs(b.amount) - Math.abs(a.amount))
    .slice(0, 8);
}
