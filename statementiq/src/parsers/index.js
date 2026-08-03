import Papa from 'papaparse';
import { extractPdfText } from './pdf.js';
import { detectDocType } from './detect.js';
import { parseBankCsv, parseBankPdfLines } from './bank.js';
import { parsePaystubLines, parsePaystubCsv } from './paystub.js';

// Force a doc type when the user is on a specific analyzer page; 'auto' detects.
export async function analyzeFile(file, force = 'auto') {
  const name = (file.name || '').toLowerCase();
  const isCsv = name.endsWith('.csv') || file.type === 'text/csv';
  if (isCsv) {
    const text = await file.text();
    return analyzeText(text, force, 'csv');
  }
  if (name.endsWith('.pdf') || file.type === 'application/pdf') {
    const lines = await extractPdfText(file);
    return routeLines(lines, force);
  }
  throw new Error('Unsupported file. Please upload a PDF or CSV, or paste your statement text.');
}

// Pasted text or CSV string.
export function analyzeText(text, force = 'auto', hint = 'text') {
  const trimmed = text.trim();
  if (!trimmed) throw new Error('No text to analyze.');

  const looksCsv =
    hint === 'csv' ||
    (trimmed.includes(',') && trimmed.split('\n')[0].split(',').length >= 3);

  if (looksCsv) {
    const parsed = Papa.parse(trimmed, { header: true, skipEmptyLines: true });
    const headers = parsed.meta.fields || [];
    const det = force !== 'auto' ? { type: force } : detectDocType({ csvHeaders: headers });
    if (det.type === 'paystub') return parsePaystubCsv(parsed.data, headers);
    return parseBankCsv(trimmed);
  }

  const lines = trimmed.split('\n').map((l) => l.trim()).filter(Boolean);
  return routeLines(lines, force);
}

function routeLines(lines, force) {
  const det = force !== 'auto' ? { type: force, confidence: 1 } : detectDocType({ lines });
  if (det.type === 'paystub') {
    const result = parsePaystubLines(lines);
    result.detection = det;
    return result;
  }
  if (det.type === 'unknown') {
    // Best effort: try bank parsing; if nothing found, surface a clear error.
    const bank = parseBankPdfLines(lines);
    if (bank.transactions.length === 0) {
      throw new Error(
        "Couldn't recognize this as a bank statement or paystub. Try the CSV export from your bank, or paste the transaction lines directly."
      );
    }
    bank.detection = det;
    return bank;
  }
  const bank = parseBankPdfLines(lines);
  bank.detection = det;
  return bank;
}
