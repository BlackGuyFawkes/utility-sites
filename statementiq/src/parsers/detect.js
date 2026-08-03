// Decide whether input looks like an ADP paystub or a bank statement.
export function detectDocType({ lines = [], csvHeaders = [] }) {
  const text = lines.join(' \n ').toLowerCase();
  const headers = csvHeaders.map((h) => String(h).toLowerCase());

  const paystubSignals = [
    /\badp\b/,
    /earnings statement/,
    /gross pay|net pay/,
    /federal (income )?tax|fica|medicare|social security/,
    /year to date|ytd/,
    /pay period|pay date/,
    /employee id|employer/,
  ];
  const bankSignals = [
    /beginning balance|ending balance|available balance/,
    /statement period/,
    /deposits and credits|withdrawals and debits/,
    /posting date|transaction date/,
    /account number|routing/,
  ];

  let paystubScore = paystubSignals.reduce((s, re) => s + (re.test(text) ? 1 : 0), 0);
  let bankScore = bankSignals.reduce((s, re) => s + (re.test(text) ? 1 : 0), 0);

  // CSV header hints
  if (headers.some((h) => /gross|net pay|withholding|deduction/.test(h))) paystubScore += 2;
  if (headers.some((h) => /balance|debit|credit|withdrawal|deposit/.test(h))) bankScore += 2;
  if (headers.some((h) => /date/.test(h)) && headers.some((h) => /amount|debit|credit/.test(h)))
    bankScore += 1;

  if (paystubScore === 0 && bankScore === 0) return { type: 'unknown', confidence: 0 };
  const type = paystubScore > bankScore ? 'paystub' : 'bank';
  const total = paystubScore + bankScore;
  const confidence = Math.max(paystubScore, bankScore) / total;
  return { type, confidence, paystubScore, bankScore };
}
