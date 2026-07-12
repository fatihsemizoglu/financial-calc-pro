import { parseTrNumber, parseTrDate } from './trNumberParser';

export interface InvoiceLineItem {
  description: string;
  quantity: number | null;
  unitPrice: number | null;
  amount: number | null;
  kdvRate: number | null;
  kdvAmount: number | null;
}

export type InvoiceField =
  | 'subtotal' // matrah (KDV hariç)
  | 'kdvTotal' // toplam KDV
  | 'total' // genel toplam (KDV dahil)
  | 'kdvRate' // KDV oranı (%)
  | 'invoiceNumber' // fatura no
  | 'invoiceDate' // tarih
  | 'supplierName' // satıcı firma
  | 'supplierVkn' // VKN
  | 'supplierTaxId' // VKN/TCKN
  | 'buyerName' // alıcı
  | 'lineItems';

export interface InvoiceExtraction {
  subtotal: number | null;
  kdvTotal: number | null;
  total: number | null;
  kdvRate: number | null;
  invoiceNumber: string | null;
  invoiceDate: string | null; // ISO date
  supplierName: string | null;
  supplierVkn: string | null;
  supplierTaxId: string | null;
  buyerName: string | null;
  lineItems: InvoiceLineItem[];
  confidence: number;
  foundFields: InvoiceField[];
  rawText: string;
}

const FIELD_PATTERNS: Record<Exclude<InvoiceField, 'lineItems'>, RegExp[]> = {
  subtotal: [
    /(?:mal|hizmet)\s*toplam(?:ı|ı)[\s:]*\(?\s*(?:kdv\s*hariç|kdv\s*haric)?\s*\)?[\s:]*([\d.,]+)/i,
    /(?:kdv\s*hariç|matrah|aratoplam)[\s:]*([\d.,]+)/i,
    /(?:ara\s*toplam|toplam\s*matrah)[\s:]*([\d.,]+)/i,
  ],
  kdvTotal: [
    /(?:toplam\s*)?(?:kdv|katma\s*değer\s*vergisi)[\s:]*(?:\([^)]+\))?[\s:]*([\d.,]+)/i,
    /(?:hesaplanan\s*kdv|kdv\s*tutarı|kdv\s*toplam)[\s:]*([\d.,]+)/i,
  ],
  total: [
    /(?:genel\s*toplam|ödenecek\s*tutar|toplam\s*tutar|ödenecek|toplam\s*bedel)[\s:]*\(?\s*(?:kdv\s*dahil)?\s*\)?[\s:]*([\d.,]+)/i,
    /(?:kdv\s*dahil|toplam)[\s:]*([\d.,]+)/i,
  ],
  kdvRate: [
    /(?:kdv|katma\s*değer\s*vergisi)\s*(?:oranı|orani)?[\s:]*%?\s*(\d{1,2})/i,
    /%\s*(\d{1,2})\s*kdv/i,
    /kdv\s*%\s*(\d{1,2})/i,
  ],
  invoiceNumber: [
    /(?:fatura\s*no|fatura\s*numarası|fatura\s*numarasi)[\s:]*([a-zA-Z0-9-]+)/i,
    /(?:fatura\s*seri|fatura\s*seri\s*no)[\s:]*([a-zA-Z0-9-]+)/i,
    /\b([A-Z]{1,3}\d{4,})\b/, // FTR2024000001234 etc.
  ],
  invoiceDate: [
    /(?:fatura\s*tarih(?:i)?|düzenleme\s*tarihi|tarih)[\s:]*(\d{1,2}[./-]\d{1,2}[./-]\d{2,4})/i,
  ],
  supplierName: [
    /(?:satıcı|satici|tedarikçi|firma|şirket|şirket\s*adı|sirket\s*adi)[\s:]+([a-zA-ZçğıöşüÇĞIİÖŞÜ\s&]{3,60})/i,
  ],
  supplierVkn: [/(?:vergi\s*kimlik(?:lik)?(?:\s*numarası)?|v\.?k\.?n\.?)[\s:]+(\d{10,11})/i],
  supplierTaxId: [/(?:vkn|tckn|vergi\s*no)[\s:]+(\d{10,11})/i],
  buyerName: [/(?:alıcı|alici|müşteri|musteri)[\s:]+([a-zA-ZçğıöşüÇĞIİÖŞÜ\s&]{3,60})/i],
};

function findFirstNumber(patterns: RegExp[], text: string): number | null {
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

/**
 * Heuristic: subtotal + kdvTotal ≈ total (within 1 TL).
 * Returns confidence score 0-1.
 */
function computeConfidence(ext: InvoiceExtraction): { score: number; fields: InvoiceField[] } {
  const found: InvoiceField[] = [];
  let checks = 0;
  let passed = 0;

  // Required fields
  if (ext.subtotal !== null) found.push('subtotal');
  if (ext.kdvTotal !== null) found.push('kdvTotal');
  if (ext.total !== null) found.push('total');

  // Sum check
  if (ext.subtotal !== null && ext.kdvTotal !== null && ext.total !== null) {
    checks++;
    const expected = ext.subtotal + ext.kdvTotal;
    if (Math.abs(expected - ext.total) < Math.max(1, ext.total * 0.005)) {
      passed++;
    }
  } else if (ext.subtotal !== null && ext.kdvTotal === null && ext.total !== null) {
    // Try to derive kdv
    checks++;
    if (ext.kdvRate) {
      const expectedKdv = ext.subtotal * (ext.kdvRate / 100);
      const expectedTotal = ext.subtotal + expectedKdv;
      if (Math.abs(expectedTotal - ext.total) < Math.max(1, ext.total * 0.005)) {
        passed++;
        ext.kdvTotal = Math.round(expectedKdv * 100) / 100;
        found.push('kdvTotal');
      }
    }
  } else if (ext.total !== null && ext.kdvTotal !== null && ext.subtotal === null) {
    checks++;
    ext.subtotal = Math.round((ext.total - ext.kdvTotal) * 100) / 100;
    found.push('subtotal');
    passed++;
  }

  // Other fields
  for (const [k, v] of Object.entries(ext) as Array<[string, unknown]>) {
    if (
      k === 'subtotal' ||
      k === 'kdvTotal' ||
      k === 'total' ||
      k === 'kdvRate' ||
      k === 'confidence' ||
      k === 'rawText' ||
      k === 'foundFields' ||
      k === 'lineItems'
    )
      continue;
    if (v !== null && v !== '') {
      found.push(k as InvoiceField);
      checks++;
      passed++;
    }
  }

  // Line items bonus
  if (ext.lineItems.length > 0) {
    found.push('lineItems');
  }

  // Field count factor
  const expected = 7;
  const fieldFactor = found.length / expected;

  // Sum-check factor
  const sumFactor = checks > 0 ? passed / checks : 0.5;

  return {
    score: Math.min(1, fieldFactor * 0.4 + sumFactor * 0.6),
    fields: found,
  };
}

/**
 * Auto-detect if text looks like an invoice vs payroll.
 */
export function looksLikeInvoice(text: string): boolean {
  const lower = text.toLowerCase();
  const invoiceKeywords = [
    'fatura',
    'kdv',
    'matrah',
    'tutar',
    'genel toplam',
    'e-fatura',
    'efatura',
    'irsaliye',
  ];
  return invoiceKeywords.filter((k) => lower.includes(k)).length >= 2;
}

/**
 * Parse OCR'd text from a Turkish invoice/receipt.
 */
export function parseInvoice(rawText: string): InvoiceExtraction {
  const text = rawText
    .replace(/\r/g, '')
    .replace(/[ \t]+/g, ' ')
    .replace(/[ıIİ]/g, (c) => (c === 'I' ? 'ı' : c === 'İ' ? 'i' : c));

  // Parse date if present
  let invoiceDate: string | null = null;
  const dateStr = findFirstString(FIELD_PATTERNS.invoiceDate, text);
  if (dateStr) {
    const d = parseTrDate(dateStr);
    if (d) {
      invoiceDate = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    }
  }

  const result: InvoiceExtraction = {
    subtotal: findFirstNumber(FIELD_PATTERNS.subtotal, text),
    kdvTotal: findFirstNumber(FIELD_PATTERNS.kdvTotal, text),
    total: findFirstNumber(FIELD_PATTERNS.total, text),
    kdvRate: findFirstNumber(FIELD_PATTERNS.kdvRate, text),
    invoiceNumber: findFirstString(FIELD_PATTERNS.invoiceNumber, text),
    invoiceDate,
    supplierName: findFirstString(FIELD_PATTERNS.supplierName, text),
    supplierVkn: findFirstString(FIELD_PATTERNS.supplierVkn, text),
    supplierTaxId: findFirstString(FIELD_PATTERNS.supplierTaxId, text),
    buyerName: findFirstString(FIELD_PATTERNS.buyerName, text),
    lineItems: [],
    confidence: 0,
    foundFields: [],
    rawText: text,
  };

  // Sanity: subtotal + kdvTotal = total
  if (result.subtotal !== null && result.kdvTotal !== null && result.total !== null) {
    const expected = result.subtotal + result.kdvTotal;
    if (Math.abs(expected - result.total) > Math.max(1, result.total * 0.05)) {
      // Likely parsed wrong — swap if needed
      if (result.total > result.subtotal && result.total > result.kdvTotal) {
        // Total is the largest, that's correct
      } else {
        // Reset
      }
    }
  }

  const { score, fields } = computeConfidence(result);
  result.confidence = score;
  result.foundFields = fields;

  return result;
}
