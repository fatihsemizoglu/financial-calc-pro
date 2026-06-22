import { describe, it, expect } from 'vitest';
import { parseInvoice, looksLikeInvoice } from '../../../../client/src/lib/scanner/invoiceParser';

describe('invoiceParser', () => {
  describe('looksLikeInvoice', () => {
    it('should return true for text with multiple invoice keywords', () => {
      expect(looksLikeInvoice('E-Fatura KDV Matrah Tutar 1000 TL')).toBe(true);
    });

    it('should return true with 2+ keywords like "fatura" and "kdv"', () => {
      expect(looksLikeInvoice('Fatura No: 12345 KDV: 180')).toBe(true);
    });

    it('should return false for text with no invoice keywords', () => {
      expect(looksLikeInvoice('Bu bir günlük nottur, hiçbir şey yok.')).toBe(false);
    });

    it('should return false with only 1 keyword', () => {
      expect(looksLikeInvoice('Sadece fatura kelimesi var.')).toBe(false);
    });

    it('should handle case-insensitive matching', () => {
      expect(looksLikeInvoice('FATURA KDV toplam tutar')).toBe(true);
    });

    it('should recognize "irsaliye" as invoice keyword', () => {
      expect(looksLikeInvoice('İrsaliye Fatura No tutar')).toBe(true);
    });
  });

  describe('parseInvoice - subtotal', () => {
    it('should extract "mal/hizmet toplamı" (KDV hariç)', () => {
      const text = 'Mal/Hizmet Toplamı (KDV Hariç): 1.000,00';
      const result = parseInvoice(text);
      expect(result.subtotal).toBe(1000);
    });

    it('should extract "matrah" pattern', () => {
      const text = 'Matrah: 500,00';
      const result = parseInvoice(text);
      expect(result.subtotal).toBe(500);
    });

    it('should extract "ara toplam" pattern', () => {
      const text = 'Ara Toplam: 250,50';
      const result = parseInvoice(text);
      expect(result.subtotal).toBe(250.5);
    });

    it('should return null when no subtotal pattern matches', () => {
      const text = 'Bu metinde subtotal yok';
      const result = parseInvoice(text);
      expect(result.subtotal).toBeNull();
    });
  });

  describe('parseInvoice - kdvTotal', () => {
    it('should extract "toplam KDV"', () => {
      const text = 'Toplam KDV: 180,00';
      const result = parseInvoice(text);
      expect(result.kdvTotal).toBe(180);
    });

    it('should extract "KDV tutarı"', () => {
      const text = 'KDV Tutarı: 90,00';
      const result = parseInvoice(text);
      expect(result.kdvTotal).toBe(90);
    });

    it('should extract "hesaplanan KDV"', () => {
      const text = 'Hesaplanan KDV: 36,00';
      const result = parseInvoice(text);
      expect(result.kdvTotal).toBe(36);
    });
  });

  describe('parseInvoice - total', () => {
    it('should extract "genel toplam"', () => {
      const text = 'Genel Toplam (KDV Dahil): 1.180,00';
      const result = parseInvoice(text);
      expect(result.total).toBe(1180);
    });

    it('should extract "ödenecek tutar"', () => {
      const text = 'Ödenecek Tutar: 590,00';
      const result = parseInvoice(text);
      expect(result.total).toBe(590);
    });

    it('should extract "toplam"', () => {
      const text = 'Toplam: 100,00';
      const result = parseInvoice(text);
      expect(result.total).toBe(100);
    });
  });

  describe('parseInvoice - kdvRate', () => {
    it('should extract "KDV oranı: %20"', () => {
      const text = 'KDV Oranı: %20';
      const result = parseInvoice(text);
      expect(result.kdvRate).toBe(20);
    });

    it('should extract "%10 KDV"', () => {
      const text = 'Ürün - %10 KDV';
      const result = parseInvoice(text);
      expect(result.kdvRate).toBe(10);
    });

    it('should extract "KDV %18"', () => {
      const text = 'KDV %18 dahil';
      const result = parseInvoice(text);
      expect(result.kdvRate).toBe(18);
    });
  });

  describe('parseInvoice - invoiceNumber', () => {
    it('should extract "Fatura No: XXX"', () => {
      const text = 'Fatura No: FTR2024000001234';
      const result = parseInvoice(text);
      expect(result.invoiceNumber).toBe('FTR2024000001234');
    });

    it('should extract "Fatura Numarası: XXX"', () => {
      const text = 'Fatura Numarası: ABC12345';
      const result = parseInvoice(text);
      expect(result.invoiceNumber).toBe('ABC12345');
    });

    it('should fallback to alphanumeric pattern', () => {
      const text = 'Belge: FTR2024000001234 diğer metin';
      const result = parseInvoice(text);
      expect(result.invoiceNumber).toBe('FTR2024000001234');
    });
  });

  describe('parseInvoice - invoiceDate', () => {
    it('should parse and convert date to ISO', () => {
      const text = 'Fatura Tarihi: 11.06.2026';
      const result = parseInvoice(text);
      expect(result.invoiceDate).toBe('2026-06-11');
    });

    it('should parse dd/mm/yyyy format', () => {
      const text = 'Tarih: 15/03/2025';
      const result = parseInvoice(text);
      expect(result.invoiceDate).toBe('2025-03-15');
    });

    it('should return null when no date pattern matches', () => {
      const text = 'Tarih belirtilmemiş';
      const result = parseInvoice(text);
      expect(result.invoiceDate).toBeNull();
    });
  });

  describe('parseInvoice - supplier/buyer info', () => {
    it('should extract supplier name', () => {
      const text = 'Satıcı: ABC Ltd Şti';
      const result = parseInvoice(text);
      expect(result.supplierName).toBe('ABC Ltd Şti');
    });

    it('should extract VKN', () => {
      const text = 'Vergi Kimlik Numarası: 1234567890';
      const result = parseInvoice(text);
      expect(result.supplierVkn).toBe('1234567890');
    });

    it('should extract buyer name', () => {
      const text = 'Alıcı: XYZ AŞ';
      const result = parseInvoice(text);
      expect(result.buyerName).toBe('XYZ AŞ');
    });
  });

  describe('parseInvoice - confidence and foundFields', () => {
    it('should set confidence > 0 when fields are found', () => {
      const text = `
        Fatura No: FTR001
        Tarih: 11.06.2026
        Satıcı: Test Firma
        Matrah: 1.000,00
        KDV: 180,00
        Genel Toplam: 1.180,00
      `;
      const result = parseInvoice(text);
      expect(result.confidence).toBeGreaterThan(0);
      expect(result.confidence).toBeLessThanOrEqual(1);
      expect(result.foundFields).toContain('subtotal');
      expect(result.foundFields).toContain('kdvTotal');
      expect(result.foundFields).toContain('total');
      expect(result.foundFields).toContain('invoiceNumber');
    });

    it('should have low confidence for empty input', () => {
      const result = parseInvoice('');
      // Empty input → fieldFactor=0, sumFactor=0.5 → score=0.3
      expect(result.confidence).toBeLessThan(0.5);
      expect(result.foundFields).toEqual([]);
    });

    it('should derive subtotal from total - kdvTotal when subtotal is missing', () => {
      const text = 'KDV: 180,00 Genel Toplam: 1.180,00';
      const result = parseInvoice(text);
      expect(result.subtotal).not.toBeNull();
      expect(result.subtotal).toBe(1000);
    });

    it('should include rawText in result', () => {
      const result = parseInvoice('test text');
      expect(result.rawText).toBe('test text');
    });
  });

  describe('parseInvoice - edge cases', () => {
    it('should normalize multiple spaces', () => {
      const text = 'Fatura   No:   ABC123';
      const result = parseInvoice(text);
      expect(result.invoiceNumber).toBe('ABC123');
    });

    it('should handle carriage returns', () => {
      const text = 'Fatura No: ABC\r\nKDV: 100';
      const result = parseInvoice(text);
      expect(result.invoiceNumber).toBe('ABC');
      expect(result.kdvTotal).toBe(100);
    });

    it('should handle empty text gracefully', () => {
      const result = parseInvoice('');
      expect(result.subtotal).toBeNull();
      expect(result.kdvTotal).toBeNull();
      expect(result.total).toBeNull();
      expect(result.invoiceNumber).toBeNull();
      expect(result.lineItems).toEqual([]);
    });
  });
});
