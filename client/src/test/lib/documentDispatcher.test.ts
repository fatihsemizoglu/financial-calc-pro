import { describe, it, expect, vi, beforeAll, beforeEach } from 'vitest';

// Mock OCR engine and image preprocessing
vi.mock('../../../../client/src/lib/scanner/imagePreprocess', () => ({
  preprocessImage: vi.fn().mockResolvedValue({
    data: new ArrayBuffer(8),
    width: 100,
    height: 100,
  }),
}));

vi.mock('../../../../client/src/lib/scanner/ocrEngine', () => ({
  recognizeImage: vi.fn().mockResolvedValue('Sample OCR text'),
}));

// jsdom polyfill for File.text()
beforeAll(() => {
  if (typeof File !== 'undefined' && !File.prototype.text) {
    File.prototype.text = function () {
      return Promise.resolve((this as any)._text || '');
    };
  }
});

function createXmlFile(name: string, content: string, type = 'application/xml'): File {
  const file = new File([content], name, { type });
  (file as any)._text = content;
  return file;
}

import { detectDocumentType, processFile } from '../../../../client/src/lib/scanner/documentDispatcher';

describe('documentDispatcher', () => {
  describe('detectDocumentType', () => {
    it('should detect bank statement from keywords and 3+ date rows', () => {
      // Dates at the start of each line (^ with m flag requires this)
      const text = 'Banka Hesap Hareketi\n01.05.2026 -100.00\n02.05.2026 -200.00\n03.05.2026 -300.00\n04.05.2026 -400.00';
      expect(detectDocumentType(text)).toBe('bank_statement');
    });

    it('should detect invoice from Fatura keyword', () => {
      const text = 'Fatura No: FTR001 Matrah: 1000 KDV Hariç: 180 Genel Toplam: 1180';
      expect(detectDocumentType(text)).toBe('invoice');
    });

    it('should detect invoice from KDV/Genel Toplam', () => {
      const text = 'Matrah: 500 Genel Toplam: 590';
      expect(detectDocumentType(text)).toBe('invoice');
    });

    it('should detect invoice from irsaliye (lowercase)', () => {
      // Note: toLowerCase() converts "İ" → "i̇" (i + combining dot), so use lowercase
      const text = 'irsaliye No: 12345';
      expect(detectDocumentType(text)).toBe('invoice');
    });

    it('should detect payroll from Bordro keyword', () => {
      const text = 'Mayıs 2026 Bordrosu Brüt Ücret: 30000 Net Ödenen: 22500';
      expect(detectDocumentType(text)).toBe('payroll');
    });

    it('should detect payroll from SGK/Damga Vergisi', () => {
      const text = 'SGK: 1000 Damga Vergisi: 50 Gelir Vergisi: 2000';
      expect(detectDocumentType(text)).toBe('payroll');
    });

    it('should default to payroll for unrecognized text', () => {
      const text = 'Bu metin hiçbir şey ifade etmiyor';
      expect(detectDocumentType(text)).toBe('payroll');
    });

    it('should default to payroll for empty text', () => {
      expect(detectDocumentType('')).toBe('payroll');
    });

    it('should require 3+ date rows for bank statement', () => {
      // Only 1 date row → not enough
      const text = 'Bakiye 01.05.2026 -100';
      expect(detectDocumentType(text)).not.toBe('bank_statement');
    });
  });

  describe('processFile - XML', () => {
    const validXml = `<?xml version="1.0"?>
      <Invoice xmlns="urn:oasis:names:specification:ubl:schema:xsd:Invoice-2"
               xmlns:cbc="urn:oasis:names:specification:ubl:schema:xsd:CommonBasicComponents-2"
               xmlns:cac="urn:oasis:names:specification:ubl:schema:xsd:CommonAggregateComponents-2">
        <cbc:ID>FTR-001</cbc:ID>
        <cac:LegalMonetaryTotal>
          <cbc:PayableAmount>100.00</cbc:PayableAmount>
        </cac:LegalMonetaryTotal>
      </Invoice>`;

    beforeEach(() => {
      vi.clearAllMocks();
    });

    it('should process XML files as invoice (e-fatura)', async () => {
      const file = createXmlFile('test.xml', validXml);
      const result = await processFile(file, 'test.xml');
      expect(result.type).toBe('invoice');
    });

    it('should accept text/xml MIME type', async () => {
      const content = `<?xml version="1.0"?>
        <Invoice xmlns="urn:oasis:names:specification:ubl:schema:xsd:Invoice-2"
                 xmlns:cbc="urn:oasis:names:specification:ubl:schema:xsd:CommonBasicComponents-2">
          <cbc:ID>FTR-X</cbc:ID>
        </Invoice>`;
      const file = createXmlFile('test.xml', content, 'text/xml');
      const result = await processFile(file, 'test.xml', undefined, () => {});
      expect(result.type).toBe('invoice');
    });

    it('should call onProgress when XML parse succeeds', async () => {
      const file = createXmlFile('test.xml', validXml);
      const onProgress = vi.fn();
      await processFile(file, 'test.xml', undefined, onProgress);
      expect(onProgress).toHaveBeenCalledWith({ status: 'done', progress: 1 });
    });

    it('should fall back to OCR for invalid XML', async () => {
      const file = createXmlFile('bad.xml', '<not-valid-xml><<<');
      const onProgress = vi.fn();
      const result = await processFile(file, 'bad.xml', undefined, onProgress);
      // Bad XML falls back to OCR
      expect(result.type).toBe('payroll');
    });
  });

  describe('processFile - Image OCR', () => {
    beforeEach(() => {
      vi.clearAllMocks();
    });

    it('should process image and route to invoice parser', async () => {
      const { recognizeImage } = await import('../../../../client/src/lib/scanner/ocrEngine');
      vi.mocked(recognizeImage).mockResolvedValueOnce(
        'Fatura No: FTR001 Matrah: 1000 Genel Toplam: 1180',
      );

      const file = new Blob([new ArrayBuffer(8)], { type: 'image/jpeg' });
      const result = await processFile(file as File, 'receipt.jpg');
      expect(result.type).toBe('invoice');
    });

    it('should process image and route to payroll parser', async () => {
      const { recognizeImage } = await import('../../../../client/src/lib/scanner/ocrEngine');
      vi.mocked(recognizeImage).mockResolvedValueOnce(
        'Mayıs 2026 Bordrosu Brüt: 30000 Net: 22500',
      );

      const file = new Blob([new ArrayBuffer(8)], { type: 'image/jpeg' });
      const result = await processFile(file as File, 'payroll.jpg');
      expect(result.type).toBe('payroll');
    });

    it('should process image and route to bank statement parser', async () => {
      const { recognizeImage } = await import('../../../../client/src/lib/scanner/ocrEngine');
      vi.mocked(recognizeImage).mockResolvedValueOnce(
        'Banka Hesap Hareketi\n01.05.2026 -100.00\n02.05.2026 -200.00\n03.05.2026 -300.00',
      );

      const file = new Blob([new ArrayBuffer(8)], { type: 'image/jpeg' });
      const result = await processFile(file as File, 'statement.jpg');
      expect(result.type).toBe('bank_statement');
    });

    it('should respect explicit documentType parameter', async () => {
      const { recognizeImage } = await import('../../../../client/src/lib/scanner/ocrEngine');
      vi.mocked(recognizeImage).mockResolvedValueOnce('Fatura metni ama force payroll');

      const file = new Blob([new ArrayBuffer(8)], { type: 'image/jpeg' });
      const result = await processFile(file as File, 'doc.jpg', 'payroll');
      expect(result.type).toBe('payroll');
    });

    it('should call onProgress through OCR pipeline', async () => {
      const { recognizeImage } = await import('../../../../client/src/lib/scanner/ocrEngine');
      // The mock already provides the progress callback
      const onProgress = vi.fn();
      vi.mocked(recognizeImage).mockImplementationOnce(async (_file, callback) => {
        callback?.({ status: 'progress', progress: 0.5 });
        return 'OCR result';
      });

      const file = new Blob([new ArrayBuffer(8)], { type: 'image/jpeg' });
      await processFile(file as File, 'doc.jpg', 'payroll', onProgress);
      expect(onProgress).toHaveBeenCalled();
    });
  });
});
