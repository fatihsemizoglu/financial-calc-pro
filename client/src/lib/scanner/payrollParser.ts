import { parseTrNumber, parseTrDate } from './trNumberParser';

export type PayrollField =
  | 'gross' // brüt ücret
  | 'net' // net ödenen
  | 'sgk' // SGK işçi payı
  | 'incomeTax' // gelir vergisi
  | 'stampTax' // damga vergisi
  | 'unemployment' // işsizlik sigortası
  | 'period' // bordro dönemi (ay/yıl)
  | 'employeeName' // çalışan adı
  | 'companyName'; // işveren

export interface PayrollExtraction {
  gross: number | null;
  net: number | null;
  sgk: number | null;
  incomeTax: number | null;
  stampTax: number | null;
  unemployment: number | null;
  period: string | null;
  employeeName: string | null;
  companyName: string | null;
  confidence: number; // 0-1
  foundFields: PayrollField[];
  rawText: string;
}

// Order matters — most specific patterns first. Each array: first match wins.
const FIELD_PATTERNS: Record<
  Exclude<PayrollField, 'period' | 'employeeName' | 'companyName'>,
  RegExp[]
> = {
  gross: [
    /(?:brüt|brut)\s*(?:ücret|maaş|maas|kazanç|kazanc|gelir)?[\s:]*([\d.,]+)/i,
    /(?:toplam\s*brüt|brüt\s*toplam|brüt\s*kazanç)[\s:]*([\d.,]+)/i,
    /(?:gross\s*salary|brüt\s*maaş)[\s:]*([\d.,]+)/i,
  ],
  net: [
    /(?:net\s*ücret|net\s*maaş|net\s*maas|net\s*ödeme|net\s*odeme|net\s*ödenen|net\s*alınan|net\s*alinan|ele\s*geçen|ele\s*gecen)[\s:]*([\d.,]+)/i,
    /(?:^|\n)\s*net[\s:]+([\d.,]+)/i,
  ],
  sgk: [
    /(?:sgk\s*işçi|sgk\s*isci|sgk\s*payı|sgk\s*payi)[\s:]*([\d.,]+)/i,
    /(?:sosyal\s*güvenlik|sosyal\s*guvenlik)[\s:]*([\d.,]+)/i,
    /(?:^|\n)\s*sgk[\s:]+([\d.,]+)/i,
  ],
  incomeTax: [
    /(?:gelir\s*vergisi)[\s:]*(?:kesinti)?[\s:]*([\d.,]+)/i,
    /(?:^|\n)\s*(?:g\.?v\.?|gv)[\s:]+([\d.,]+)/i,
  ],
  stampTax: [
    /(?:damga\s*vergisi)[\s:]*(?:kesinti)?[\s:]*([\d.,]+)/i,
    /(?:^|\n)\s*(?:d\.?v\.?|dv)[\s:]+([\d.,]+)/i,
  ],
  unemployment: [
    /(?:işsizlik\s*sigortası|işsizlik\s*sig|işsizlik\s*primi)[\s:]*(?:kesinti)?[\s:]*([\d.,]+)/i,
    /(?:^|\n)\s*işsizlik[\s:]+([\d.,]+)/i,
  ],
};

const PERIOD_PATTERNS = [
  /(\d{1,2})\s*\.?\s*(ocak|şubat|subat|mart|nisan|mayıs|mayis|haziran|temmuz|ağustos|agustos|eylül|eylul|ekim|kasım|kasim|aralık|aralik)\s*\.?\s*(\d{2,4})/i,
  /(ocak|şubat|subat|mart|nisan|mayıs|mayis|haziran|temmuz|ağustos|agustos|eylül|eylul|ekim|kasım|kasim|aralık|aralik)\s*\.?\s*(\d{2,4})/i,
  /(?:bordro\s*dönemi|dönem|ay)[\s:]+(\d{1,2})[./-](\d{4})/i,
];

const EMPLOYEE_NAME_PATTERNS = [
  /(?:ad[ıi]\s*soyad[ıi]|ad\s*soyad|personel|çalışan\s*ad[ıi])[\s:]+([a-zA-ZçğıöşüÇĞIİÖŞÜ\s]{3,40})/i,
];

const COMPANY_NAME_PATTERNS = [
  /(?:işveren|şirket|firma|şirket\s*ad[ıi]|işyeri\s*ad[ıi])[\s:]+([a-zA-ZçğıöşüÇĞIİÖŞÜ\s&]{3,60})/i,
];

function findFirst(patterns: RegExp[], text: string): number | null {
  for (const pat of patterns) {
    const m = text.match(pat);
    if (m) {
      const n = parseTrNumber(m[1]);
      if (n !== null) return n;
    }
  }
  return null;
}

function findFirstString(patterns: RegExp[], text: string): string | null {
  for (const pat of patterns) {
    const m = text.match(pat);
    if (m && m[1]) {
      return m[1].trim().replace(/\s+/g, ' ');
    }
  }
  return null;
}

function findPeriod(text: string): string | null {
  for (const pat of PERIOD_PATTERNS) {
    const m = text.match(pat);
    if (!m) continue;
    if (m.length === 4) {
      // Day + month + year
      const month = m[2] ?? '';
      const year = m[3] ?? '';
      if (!month || !year) continue;
      return formatPeriod(month, year);
    }
    if (m.length === 3) {
      // Month + year
      const month = m[1] ?? '';
      const year = m[2] ?? '';
      if (!month || !year) continue;
      return formatPeriod(month, year);
    }
  }
  return null;
}

function formatPeriod(month: string, year: string): string {
  const monthNum: Record<string, string> = {
    ocak: '01',
    şubat: '02',
    subat: '02',
    mart: '03',
    nisan: '04',
    mayıs: '05',
    mayis: '05',
    haziran: '06',
    temmuz: '07',
    ağustos: '08',
    agustos: '08',
    eylül: '09',
    eylul: '09',
    ekim: '10',
    kasım: '11',
    kasim: '11',
    aralık: '12',
    aralik: '12',
  };
  const m = monthNum[month.toLowerCase()] ?? '01';
  const y = year.length === 2 ? `20${year}` : year;
  return `${y}-${m}`;
}

/**
 * Heuristic: gross = net + sgk + incomeTax + stampTax + unemployment (within ±5 TL).
 * Returns a confidence score in [0, 1].
 */
function computeConfidence(ext: PayrollExtraction): { score: number; fields: PayrollField[] } {
  const found: PayrollField[] = [];
  let checks = 0;
  let passed = 0;

  // gross & net are critical
  if (ext.gross !== null) found.push('gross');
  if (ext.net !== null) found.push('net');

  if (ext.gross !== null && ext.net !== null) {
    checks++;
    const sumDeductions =
      (ext.sgk ?? 0) + (ext.incomeTax ?? 0) + (ext.stampTax ?? 0) + (ext.unemployment ?? 0);
    const expectedNet = ext.gross - sumDeductions;
    const diff = Math.abs(expectedNet - ext.net);
    if (diff < Math.max(5, ext.gross * 0.02)) {
      passed++;
    }
  }

  // Other fields are bonus
  for (const [k, v] of Object.entries(ext) as Array<[string, number | string | null]>) {
    if (
      k === 'gross' ||
      k === 'net' ||
      k === 'confidence' ||
      k === 'rawText' ||
      k === 'foundFields'
    )
      continue;
    if (typeof v === 'number' && v !== null) {
      found.push(k as PayrollField);
      checks++;
      // If we have a value, count as a pass
      passed++;
    }
  }

  // Field count factor: 6 expected
  const fieldFactor = found.length / 6;

  // Sum-check factor
  const sumFactor = checks > 0 ? passed / checks : 0.5;

  return {
    score: Math.min(1, fieldFactor * 0.5 + sumFactor * 0.5),
    fields: found,
  };
}

/**
 * Parse OCR'd text from a Turkish payroll (maaş bordrosu).
 */
export function parsePayroll(rawText: string): PayrollExtraction {
  // Normalize: collapse whitespace, fix common OCR misreads
  const text = rawText
    .replace(/[Oo]cret/g, 'ücret') // Ocret → ücret
    .replace(/[Oo]deme/g, 'ödeme')
    .replace(/[ıIİ]/g, (c) => (c === 'I' ? 'ı' : c === 'İ' ? 'i' : c))
    .replace(/\r/g, '')
    .replace(/[ \t]+/g, ' ');

  const result: PayrollExtraction = {
    gross: findFirst(FIELD_PATTERNS.gross, text),
    net: findFirst(FIELD_PATTERNS.net, text),
    sgk: findFirst(FIELD_PATTERNS.sgk, text),
    incomeTax: findFirst(FIELD_PATTERNS.incomeTax, text),
    stampTax: findFirst(FIELD_PATTERNS.stampTax, text),
    unemployment: findFirst(FIELD_PATTERNS.unemployment, text),
    period: findPeriod(text),
    employeeName: findFirstString(EMPLOYEE_NAME_PATTERNS, text),
    companyName: findFirstString(COMPANY_NAME_PATTERNS, text),
    confidence: 0,
    foundFields: [],
    rawText: text,
  };

  // Sanity check: net should be ≤ gross
  if (result.gross !== null && result.net !== null && result.net > result.gross) {
    // Swap if net is actually larger than gross
    [result.gross, result.net] = [result.net, result.gross];
  }

  const { score, fields } = computeConfidence(result);
  result.confidence = score;
  result.foundFields = fields;

  return result;
}

export { parseTrNumber, parseTrDate };
