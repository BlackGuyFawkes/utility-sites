import { parseMoney } from './utils.js';

// Plain-English glossary for each line the parser can recognize.
export const GLOSSARY = {
  gross: 'Your total pay before any taxes or deductions are taken out.',
  net: 'Your take-home pay — what actually lands in your bank account.',
  federal: 'Federal income tax withheld and sent to the IRS on your behalf, based on your W-4.',
  state: 'State income tax withheld and sent to your state tax authority.',
  local: 'Local or city income tax, where applicable.',
  socialSecurity:
    'Social Security (part of FICA). 6.2% of wages up to an annual cap; funds retirement and disability benefits.',
  medicare: 'Medicare (part of FICA). 1.45% of all wages; funds hospital insurance for retirees.',
  fica: 'FICA is Social Security + Medicare combined — payroll taxes required by federal law.',
  retirement:
    'A pre-tax contribution to a retirement plan such as a 401(k). Lowers your taxable income today.',
  health:
    'Your share of health, dental, or vision insurance premiums, usually taken pre-tax.',
  hsa: 'Health Savings Account contribution — pre-tax money set aside for medical expenses.',
  garnishment: 'A court- or agency-ordered deduction, such as child support or debt repayment.',
  other: 'A deduction that did not match a standard category — check your pay stub detail.',
};

const LINE_RULES = [
  ['gross', /gross (pay|earnings|wages)|total earnings|regular earnings/i, 'earning'],
  ['net', /net pay|take home|net earnings/i, 'net'],
  ['federal', /federal (income )?(tax|w\/?h|withholding)|fed(eral)? tax|fit\b/i, 'tax'],
  ['socialSecurity', /social security|soc sec|oasdi|ss tax|fica ss/i, 'tax'],
  ['medicare', /medicare|fica med|med tax/i, 'tax'],
  ['state', /state (income )?(tax|w\/?h|withholding)|sit\b|[a-z]{2} state tax/i, 'tax'],
  ['local', /local (tax|w\/?h)|city tax|county tax/i, 'tax'],
  ['retirement', /401\s?\(?k\)?|403\s?\(?b\)?|retirement|pension|roth/i, 'deduction'],
  ['health', /health|medical|dental|vision|insurance premium|hlth/i, 'deduction'],
  ['hsa', /\bhsa\b|health savings|\bfsa\b|flex spending/i, 'deduction'],
  ['garnishment', /garnish|child support|levy/i, 'deduction'],
];

export function parsePaystubLines(lines) {
  const items = {};
  const found = [];

  for (const line of lines) {
    for (const [key, re, kind] of LINE_RULES) {
      if (items[key]) continue;
      if (!re.test(line)) continue;
      // Pull the last 1–2 monetary figures on the line (current, then YTD).
      // Matches grouped (1,234.56), ungrouped (2900 or 2900.00), and parenthesized negatives.
      const amts = (line.match(/\(?-?\$?\d{1,3}(?:,\d{3})+(?:\.\d{2})?|\(?-?\$?\d+(?:\.\d{2})?\)?/g) || [])
        .map(parseMoney)
        .filter((n) => n != null && Math.abs(n) >= 0.01);
      if (!amts.length) continue;
      const current = Math.abs(amts[0]);
      const ytd = amts.length >= 2 ? Math.abs(amts[amts.length - 1]) : null;
      items[key] = { key, label: prettyLabel(key), kind, current, ytd, raw: line };
      found.push(items[key]);
      break;
    }
  }

  return finalizePaystub(items, found);
}

// CSV path: expects columns like Description, Current, YTD (or Amount).
export function parsePaystubCsv(rows, headers) {
  const h = headers.map((x) => x.toLowerCase());
  const descCol = headers[h.findIndex((x) => /desc|item|type|earning|deduction/.test(x))] || headers[0];
  const curCol =
    headers[h.findIndex((x) => /current|amount|this period|^amt/.test(x))] || headers[1];
  const ytdCol = headers[h.findIndex((x) => /ytd|year to date/.test(x))];

  const items = {};
  const found = [];
  for (const row of rows) {
    const desc = String(row[descCol] || '');
    for (const [key, re, kind] of LINE_RULES) {
      if (items[key]) continue;
      if (!re.test(desc)) continue;
      const current = Math.abs(parseMoney(row[curCol]) ?? 0);
      const ytd = ytdCol ? Math.abs(parseMoney(row[ytdCol]) ?? 0) || null : null;
      if (!current && !ytd) continue;
      items[key] = { key, label: prettyLabel(key), kind, current, ytd, raw: desc };
      found.push(items[key]);
      break;
    }
  }
  return finalizePaystub(items, found);
}

function finalizePaystub(items, found) {
  const get = (k) => items[k]?.current || 0;

  const taxes = found.filter((i) => i.kind === 'tax');
  const deductions = found.filter((i) => i.kind === 'deduction');

  const totalTax = taxes.reduce((s, i) => s + i.current, 0);
  const totalDeductions = deductions.reduce((s, i) => s + i.current, 0);

  let gross = get('gross');
  const net = get('net');
  // If gross wasn't labeled but net was, reconstruct it.
  if (!gross && net) gross = net + totalTax + totalDeductions;
  const effectiveNet = net || Math.max(gross - totalTax - totalDeductions, 0);

  const ficaTotal = get('socialSecurity') + get('medicare');
  const effectiveTaxRate = gross ? totalTax / gross : 0;

  // Statutory FICA check: SS is 6.2% and Medicare 1.45% of gross (pre-tax
  // deductions like 401k don't reduce FICA wages, so gross is the right base
  // for a first-pass sanity check). We compare the withheld amount to expected.
  const ficaCheck = validateFica(gross, get('socialSecurity'), get('medicare'));

  return {
    docType: 'paystub',
    gross,
    net: effectiveNet,
    totalTax,
    totalDeductions,
    ficaTotal,
    effectiveTaxRate,
    ficaCheck,
    taxes,
    deductions,
    lineItems: found,
    ytd: {
      gross: items.gross?.ytd || null,
      net: items.net?.ytd || null,
      federal: items.federal?.ytd || null,
    },
    // Waterfall data: gross → minus each tax/deduction → net
    waterfall: buildWaterfall(gross, [...taxes, ...deductions], effectiveNet),
  };
}

// Statutory US payroll-tax rates (2025/2026). Social Security has an annual
// wage base cap; per-paycheck we can only flag gross mismatches, so we treat
// the check as informational and skip it when figures are missing.
const SS_RATE = 0.062;
const MEDICARE_RATE = 0.0145;

function validateFica(gross, ssWithheld, medWithheld) {
  if (!gross) return null;
  const checks = [];
  const near = (a, b) => Math.abs(a - b) <= Math.max(1, b * 0.02); // within 2% or $1

  if (ssWithheld > 0) {
    const expected = gross * SS_RATE;
    checks.push({
      name: 'Social Security',
      withheld: ssWithheld,
      expected,
      rate: SS_RATE,
      ok: near(ssWithheld, expected) || ssWithheld < expected, // < can mean wage-cap reached
    });
  }
  if (medWithheld > 0) {
    const expected = gross * MEDICARE_RATE;
    checks.push({
      name: 'Medicare',
      withheld: medWithheld,
      expected,
      rate: MEDICARE_RATE,
      ok: near(medWithheld, expected),
    });
  }
  if (!checks.length) return null;
  return { checks, allOk: checks.every((c) => c.ok) };
}

function buildWaterfall(gross, subtractions, net) {
  const rows = [{ name: 'Gross', value: gross, type: 'total' }];
  for (const s of subtractions) {
    rows.push({ name: s.label, value: -s.current, type: 'sub' });
  }
  rows.push({ name: 'Net', value: net, type: 'total' });
  return rows;
}

function prettyLabel(key) {
  const map = {
    gross: 'Gross Pay',
    net: 'Net Pay',
    federal: 'Federal Income Tax',
    state: 'State Income Tax',
    local: 'Local Tax',
    socialSecurity: 'Social Security',
    medicare: 'Medicare',
    retirement: 'Retirement (401k/403b)',
    health: 'Health Insurance',
    hsa: 'HSA / FSA',
    garnishment: 'Garnishment',
    other: 'Other Deduction',
  };
  return map[key] || key;
}
