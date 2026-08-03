// Shared parsing utilities: money, dates, categorization, recurrence detection.

export function parseMoney(raw) {
  if (raw == null) return null;
  let s = String(raw).trim();
  if (!s) return null;
  let negative = false;
  // Parenthesized negatives: (123.45)
  if (/^\(.*\)$/.test(s)) {
    negative = true;
    s = s.slice(1, -1);
  }
  if (/-\s*$/.test(s) || /^\s*-/.test(s)) negative = true;
  // Trailing DR/CR markers
  if (/dr\b/i.test(s)) negative = true;
  if (/cr\b/i.test(s)) negative = false;
  s = s.replace(/[^0-9.]/g, '');
  if (!s || s === '.') return null;
  const n = parseFloat(s);
  if (Number.isNaN(n)) return null;
  return negative ? -Math.abs(n) : n;
}

export function parseDate(raw) {
  if (!raw) return null;
  const s = String(raw).trim();
  // ISO
  let m = s.match(/^(\d{4})[-/](\d{1,2})[-/](\d{1,2})/);
  if (m) return new Date(+m[1], +m[2] - 1, +m[3]);
  // M/D/Y or D/M/Y (assume US M/D/Y for statements)
  m = s.match(/^(\d{1,2})[-/](\d{1,2})[-/](\d{2,4})/);
  if (m) {
    let [, a, b, y] = m;
    y = y.length === 2 ? 2000 + +y : +y;
    return new Date(y, +a - 1, +b);
  }
  // Mon DD, YYYY  or  DD Mon YYYY
  const mon = 'jan feb mar apr may jun jul aug sep oct nov dec';
  m = s.match(/([a-z]{3,})\.?\s+(\d{1,2}),?\s*(\d{4})?/i);
  if (m) {
    const idx = mon.indexOf(m[1].slice(0, 3).toLowerCase()) / 4;
    if (idx >= 0) return new Date(m[3] ? +m[3] : new Date().getFullYear(), idx, +m[2]);
  }
  const d = new Date(s);
  return Number.isNaN(d.getTime()) ? null : d;
}

export function fmtMoney(n, currency = 'USD') {
  if (n == null || Number.isNaN(n)) return '—';
  return new Intl.NumberFormat('en-US', { style: 'currency', currency }).format(n);
}

export function fmtDate(d) {
  if (!d) return '—';
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

// ---- Categorization ----
// Keyword → category. Order matters; first match wins.
// Each rule: [category, regex, subcategory-map?]. First match wins.
// The subFn (optional) refines a subcategory from the same description.
const RULES = [
  ['Income', /payroll|direct dep|salary|adp|gusto|paychex|deposit|refund|interest paid|dividend|zelle from|venmo from|cash app from|e-?transfer from|irs|cra |tax return|reimburs/i],
  ['Transfers', /transfer|xfer|to savings|from savings|autosave|withdrawal to|internal|to checking|to chequing|wire to|e-?transfer to/i],
  ['Rent & Mortgage', /\brent\b|mortgage|landlord|property mgmt|apartments?|realty|leasing|strata|hoa|condo fee/i],
  ['Utilities', /electric|hydro|water(?!\s*bottle)|gas co\b|utility|natural gas|comcast|xfinity|at&t|verizon|t-?mobile|rogers|bell|telus|internet|wireless|fibre|fido|koodo|sewer|waste|recycl/i],
  ['Groceries', /grocery|supermarket|whole foods|trader joe|safeway|kroger|aldi|costco|walmart|loblaws|no frills|metro\b|sobeys|freshco|superstore|save-?on|instacart|food ?basics|farm ?boy|publix|wegmans|h-?e-?b|market\b/i],
  ['Dining', /restaurant|cafe|caf[eé]|coffee|starbucks|tim hortons|mcdonald|chipotle|doordash|uber ?eats|grubhub|skip ?the ?dish|postmates|pizza|\bbar\b|brewing|brewery|diner|bakery|deli\b|sushi|thai|burrito|taco|kitchen|grill|bistro|pub\b|wendy|burger|subway|dunkin|chick-?fil/i],
  ['Transport', /uber(?! ?eats)|lyft|gas station|shell|chevron|exxon|petro-?can|esso|husky|mobil|bp\b|transit|metro ?card|parking|toll|presto|ttc|via rail|go transit|amtrak|greyhound|flixbus|zipcar|car2go|scooter|bird|lime/i],
  ['Travel', /airline|air ?canada|westjet|delta|united air|american air|southwest|jetblue|expedia|booking\.com|airbnb|vrbo|hotel|marriott|hilton|hyatt|travelocity|kayak|priceline|flight|airport|rental car|hertz|enterprise|avis|budget rent/i],
  ['Subscriptions', /netflix|spotify|hulu|disney ?\+|apple\.com\/bill|apple music|amazon prime|prime video|youtube ?premium|youtube ?music|hbo|max\b|paramount|peacock|patreon|substack|adobe|dropbox|icloud|google (storage|one)|nyt|wsj|the athletic|audible|notion|github|openai|chatgpt|claude|anthropic|midjourney|canva|linkedin premium|grammarly|1password|nordvpn|expressvpn|twitch|onlyfans/i],
  ['Shopping', /amazon(?! ?prime)|amzn|ebay|etsy|target|best buy|ikea|shein|temu|nike|adidas|lululemon|shopify|aliexpress|wayfair|home depot|lowe'?s|canadian tire|the bay|winners|marshalls|dollarama|dollar tree|zara|h&m|uniqlo|sephora|ulta|apple store/i],
  ['Health', /pharmacy|cvs|walgreens|clinic|dental|dentist|\bdoctor\b|hospital|medical|shoppers drug|rexall|jean coutu|optical|optometr|physio|therapy|chiro|lab ?corp|quest diag|urgent care|walk-?in|prescription|rx\b/i],
  ['Insurance', /insurance|geico|allstate|state farm|progressive|sun ?life|manulife|intact|aviva|desjardins|wawanesa|belairdirect|td insurance|policy premium|life ins|auto ins|home ins/i],
  ['Entertainment', /cinema|cineplex|amc\b|movie|theatre|theater|steam|playstation|xbox|nintendo|epic games|ticketmaster|eventbrite|stubhub|concert|museum|zoo|aquarium|bowling|arcade|golf|ski\b/i],
  ['Fees & Interest', /\bfee\b|service charge|nsf|overdraft|interest charge|atm fee|maintenance fee|annual fee|late (fee|charge)|foreign (transaction|exchange)|fx fee|overlimit/i],
  ['Cash & ATM', /\batm\b|cash withdrawal|withdrawal|cash advance/i],
  ['Education', /tuition|university|college|udemy|coursera|edx|skillshare|masterclass|duolingo|textbook|student loan|osap|sallie mae|nelnet|school\b/i],
  ['Fitness', /\bgym\b|fitness|planet fitness|goodlife|la ?fitness|equinox|anytime fitness|peloton|yoga|pilates|crossfit|orangetheory|climbing/i],
  ['Kids & Family', /daycare|childcare|nanny|babysit|toys?[' ]?r[' ]?us|children|kids|diaper|school ?supplies|tutor/i],
  ['Pets', /\bpet\b|petco|petsmart|petsupplies|chewy|veterinar|\bvet\b|animal hospital|dog ?food|cat ?food/i],
  ['Charity & Gifts', /donation|donate|charity|red cross|unicef|goodwill|salvation army|gofundme|church|mosque|synagogue|temple\b|tithe/i],
  ['Personal Care', /salon|barber|haircut|spa\b|nail|beauty|cosmetic|massage|waxing|esthetic/i],
];

// Lightweight merchant-name cleaner for display in insights.
export function cleanMerchantName(desc) {
  return (desc || '')
    .replace(/\b(pos|purchase|debit|payment|recurring|autopay|ach|web|pmt|card|visa|mastercard|interac)\b/gi, '')
    .replace(/\d{2,}/g, '')
    .replace(/[*#].*$/, '')
    .replace(/\s+/g, ' ')
    .trim()
    .split(' ')
    .slice(0, 3)
    .join(' ')
    .replace(/\b\w/g, (c) => c.toUpperCase()) || (desc || '').trim();
}

export function categorize(description) {
  const d = description || '';
  for (const [cat, re] of RULES) {
    if (re.test(d)) return cat;
  }
  return 'Other';
}

export const CATEGORY_COLORS = {
  Income: '#2f7d4f',
  Transfers: '#7a8b88',
  'Rent & Mortgage': '#0b3d3a',
  Utilities: '#1c8078',
  Groceries: '#5a9e5a',
  Dining: '#e4a93c',
  Transport: '#3b7dd8',
  Subscriptions: '#8b5cf6',
  Shopping: '#d86f3b',
  Health: '#e0577b',
  Insurance: '#4a7a9e',
  Entertainment: '#b054c8',
  'Fees & Interest': '#c1492e',
  'Cash & ATM': '#9e8b4a',
  Education: '#2a9d9d',
  Fitness: '#6aa84f',
  Travel: '#2b8fb3',
  'Kids & Family': '#d98cae',
  Pets: '#b07a4a',
  'Charity & Gifts': '#c85a8a',
  'Personal Care': '#c99ad0',
  Other: '#9aa5a3',
};

// Detect recurring charges: same normalized merchant appearing 2+ times with similar amount.
export function detectRecurring(transactions) {
  const groups = new Map();
  for (const t of transactions) {
    if (t.amount >= 0) continue; // outflows only
    const key = normalizeMerchant(t.description);
    if (!key) continue;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(t);
  }
  const recurring = [];
  for (const [key, txns] of groups) {
    if (txns.length < 2) continue;
    const amts = txns.map((t) => Math.abs(t.amount));
    const avg = amts.reduce((a, b) => a + b, 0) / amts.length;
    const spread = Math.max(...amts) - Math.min(...amts);
    const consistent = avg > 0 && spread / avg < 0.25; // within 25%
    if (consistent) {
      recurring.push({
        merchant: prettyMerchant(key),
        count: txns.length,
        avgAmount: avg,
        category: categorize(txns[0].description),
        lastDate: txns.map((t) => t.date).filter(Boolean).sort((a, b) => b - a)[0] || null,
        isSubscription: categorize(txns[0].description) === 'Subscriptions',
      });
    }
  }
  return recurring.sort((a, b) => b.avgAmount * b.count - a.avgAmount * a.count);
}

function normalizeMerchant(desc) {
  return (desc || '')
    .toLowerCase()
    .replace(/\d{2,}/g, '') // strip long digit runs (dates, card tails, ref #s)
    .replace(/[*#].*$/, '')
    .replace(/\b(pos|purchase|debit|payment|recurring|autopay|ach|web|pmt)\b/g, '')
    .replace(/[^a-z\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .split(' ')
    .slice(0, 3)
    .join(' ');
}

function prettyMerchant(key) {
  return key.replace(/\b\w/g, (c) => c.toUpperCase());
}
