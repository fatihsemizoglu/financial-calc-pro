import { parsePayroll, type PayrollExtraction } from './payrollParser';
import { parseInvoice, type InvoiceExtraction } from './invoiceParser';
import { parseBankStatement, type BankStatementExtraction } from './bankStatementParser';
import { parseEfaturaXml } from './efaturaXmlParser';

export type DocumentType = 'payroll' | 'invoice' | 'bank_statement';

export type AnyExtraction =
  | { type: 'payroll'; data: PayrollExtraction }
  | { type: 'invoice'; data: InvoiceExtraction }
  | { type: 'bank_statement'; data: BankStatementExtraction };

/** Auto-detect document type from OCR text. */
export function detectDocumentType(text: string): DocumentType {
  const lower = text.toLowerCase();

  // Bank statement patterns — look for transaction-like rows
  const hasBankKw = /\b(?:ekstre|hesap\s*hareketi|banka|eft|havale|bakiye|atm)\b/i.test(lower);
  const dateRows = (text.match(/^\d{1,2}[./-]\d{1,2}[./-]\d{2,4}/gm) || []).length;
  if (hasBankKw && dateRows >= 3) return 'bank_statement';

  // Invoice patterns
  if (/\b(?:fatura|matrah|kdv\s*hari[çc]|genel\s*toplam|irsaliye)\b/i.test(lower)) {
    return 'invoice';
  }

  // Payroll patterns
  if (
    /\b(?:bordro|br[uü]t\s*[uü]cret|net\s*[öo]denen|sgk|damga\s*vergisi|gelir\s*vergisi)\b/i.test(
      lower,
    )
  ) {
    return 'payroll';
  }

  // Default — most common
  return 'payroll';
}

/** Process a file — handles both images (OCR) and XML (direct parse). */
export async function processFile(
  file: File | Blob,
  filename: string,
  documentType?: DocumentType,
  onProgress?: (p: { status: string; progress: number }) => void,
): Promise<AnyExtraction> {
  // XML files → e-Fatura direct parse
  if (
    filename.toLowerCase().endsWith('.xml') ||
    file.type === 'application/xml' ||
    file.type === 'text/xml'
  ) {
    const xmlFile =
      file instanceof File ? file : new File([file], filename, { type: 'application/xml' });
    const result = await parseEfaturaXml(xmlFile);
    if (result) {
      onProgress?.({ status: 'done', progress: 1 });
      return { type: 'invoice', data: result };
    }
  }

  // Image → OCR
  const { preprocessImage } = await import('./imagePreprocess');
  const processed = await preprocessImage(file, {
    grayscale: true,
    contrast: 1.3,
    brightness: 1.05,
  });

  const { recognizeImage } = await import('./ocrEngine');
  const text = await recognizeImage(processed, onProgress);

  // Auto-detect if not specified
  const detectedType = documentType ?? detectDocumentType(text);

  switch (detectedType) {
    case 'invoice':
      return { type: 'invoice', data: parseInvoice(text) };
    case 'bank_statement':
      return { type: 'bank_statement', data: parseBankStatement(text) };
    case 'payroll':
    default:
      return { type: 'payroll', data: parsePayroll(text) };
  }
}

export type { PayrollExtraction, InvoiceExtraction, BankStatementExtraction };
