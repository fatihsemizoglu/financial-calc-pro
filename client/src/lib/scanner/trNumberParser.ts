/**
 * Parsers for numbers, dates, and currency strings in Turkish format.
 *
 * Handles:
 *   "1.234,56"     → 1234.56
 *   "1.234,56 TL"  → 1234.56
 *   "₺1.234,56"    → 1234.56
 *   "1234,56"      → 1234.56
 *   "1,5"          → 1.5
 *   "11.06.2026"   → Date(2026, 5, 11)
 *   "11/06/2026"   → Date(2026, 5, 11)
 *   "2026-06-11"   → Date(2026, 5, 11)
 *   "Haziran 2026" → Date(2026, 5, 1)
 */

const TR_MONTHS: Record<string, number> = {
  ocak: 1,
  şubat: 2,
  subat: 2,
  mart: 3,
  nisan: 4,
  mayıs: 5,
  mayis: 5,
  haziran: 6,
  temmuz: 7,
  ağustos: 8,
  agustos: 8,
  eylül: 9,
  eylul: 9,
  ekim: 10,
  kasım: 11,
  kasim: 11,
  aralık: 12,
  aralik: 12,
};

/** Parse a Turkish-formatted number string to JS number. Returns null on failure. */
export function parseTrNumber(input: string | null | undefined): number | null {
  if (!input || typeof input !== 'string') return null;
  let s = input.trim();
  if (!s) return null;

  // Strip currency symbols and letters
  s = s
    .replace(/[₺$€£¥₹]/g, '')
    .replace(/\s+/g, '')
    .replace(/TL|TRY|tl|try/gi, '')
    .replace(/[^\d.,-]/g, '');

  if (!s || s === '-' || s === '.') return null;

  const hasComma = s.includes(',');
  const hasDot = s.includes('.');

  if (hasComma && hasDot) {
    // 1.234,56 — dot is thousands, comma is decimal
    s = s.replace(/\./g, '').replace(',', '.');
  } else if (hasComma) {
    // Could be 1,5 (decimal) or 1,234,567 (thousands — unlikely in TR)
    // Heuristic: if there are multiple commas, treat as thousands.
    const commaCount = (s.match(/,/g) || []).length;
    if (commaCount > 1) {
      s = s.replace(/,/g, '');
    } else {
      // Single comma: 3+ digits after = likely thousands (1,500)
      const afterComma = s.split(',')[1] || '';
      if (afterComma.length === 3) {
        s = s.replace(',', '');
      } else {
        s = s.replace(',', '.');
      }
    }
  }
  // hasDot only: assume 1.234 = 1234 (thousands). Only convert to decimal
  // if there are 1-2 digits after the dot (1.5, 1.55).
  if (!hasComma && hasDot) {
    const afterDot = s.split('.')[1] || '';
    if (afterDot.length !== 3) {
      s = s.replace('.', '#DEC#');
    }
    s = s.replace(/\./g, '').replace('#DEC#', '.');
  }

  const n = Number(s);
  return Number.isFinite(n) ? n : null;
}

/** Parse a Turkish-formatted date string. Returns null on failure. */
export function parseTrDate(input: string | null | undefined): Date | null {
  if (!input || typeof input !== 'string') return null;
  const s = input.trim();
  if (!s) return null;

  // ISO: 2026-06-11
  let m = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
  if (m && m[1] && m[2] && m[3]) return makeDate(+m[1], +m[2], +m[3]);

  // TR: 11.06.2026 or 11/06/2026
  m = s.match(/^(\d{1,2})[./](\d{1,2})[./](\d{2,4})/);
  if (m && m[1] && m[2] && m[3]) {
    const year = m[3].length === 2 ? 2000 + +m[3] : +m[3];
    return makeDate(year, +m[2], +m[1]);
  }

  // "Haziran 2026" / "11 Haziran 2026"
  const monthNameMatch = s
    .toLowerCase()
    .match(
      /(ocak|şubat|subat|mart|nisan|mayıs|mayis|haziran|temmuz|ağustos|agustos|eylül|eylul|ekim|kasım|kasim|aralık|aralik)/,
    );
  if (monthNameMatch && monthNameMatch[1]) {
    const month = TR_MONTHS[monthNameMatch[1]];
    if (month) {
      const yearMatch = s.match(/(\d{4})/);
      const year = yearMatch && yearMatch[1] ? +yearMatch[1] : new Date().getFullYear();
      const dayMatch = s.match(/^(\d{1,2})\s/);
      const day = dayMatch && dayMatch[1] ? +dayMatch[1] : 1;
      return makeDate(year, month, day);
    }
  }

  return null;
}

function makeDate(year: number, month: number, day: number): Date | null {
  if (!year || !month || !day) return null;
  if (month < 1 || month > 12 || day < 1 || day > 31) return null;
  const d = new Date(year, month - 1, day);
  if (d.getFullYear() !== year || d.getMonth() !== month - 1 || d.getDate() !== day) return null;
  return d;
}

/** Test parseTrNumber */
export function _test() {
  const cases: Array<[string, number | null]> = [
    ['1.234,56', 1234.56],
    ['1.234,56 TL', 1234.56],
    ['₺1.234,56', 1234.56],
    ['1234,56', 1234.56],
    ['1,5', 1.5],
    ['1,500', 1500],
    ['1234', 1234],
    ['1.500', 1500],
    ['1.55', 1.55],
    ['', null],
    ['abc', null],
    ['-', null],
  ];
  for (const [input, expected] of cases) {
    const got = parseTrNumber(input);
    console.log(`${input} → ${got} ${got === expected ? '✓' : `✗ (expected ${expected})`}`);
  }
}
