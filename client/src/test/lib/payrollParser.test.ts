import { describe, it, expect } from 'vitest';
import { parsePayroll } from '../../../../client/src/lib/scanner/payrollParser';

describe('payrollParser', () => {
  describe('parsePayroll - gross/net', () => {
    it('should extract gross salary', () => {
      const text = `
        MAYIS 2026 BORDROSU
        Adı Soyadı: Ahmet Yılmaz
        Brüt Ücret: 50.000,00
        SGK İşçi Payı: 7.000,00
        Gelir Vergisi: 8.500,00
        Damga Vergisi: 380,00
        Net Ödenen: 34.120,00
      `;
      const result = parsePayroll(text);
      expect(result.gross).toBe(50000);
    });

    it('should extract net salary', () => {
      const text = `
        Brüt Ücret: 50.000,00
        Net Ödenen: 34.120,00
      `;
      const result = parsePayroll(text);
      expect(result.net).toBe(34120);
    });

    it('should extract both gross and net together', () => {
      const text = 'Brüt Ücret: 30.000,00\nNet Ödeme: 22.500,00';
      const result = parsePayroll(text);
      expect(result.gross).toBe(30000);
      expect(result.net).toBe(22500);
    });

    it('should swap gross/net if net > gross (mis-parsed)', () => {
      // If parser accidentally swapped values, sanity check fixes it
      const text = 'Brüt Ücret: 20.000,00\nNet Ödenen: 30.000,00';
      const result = parsePayroll(text);
      // After swap, gross should be larger
      expect(result.gross).toBeGreaterThanOrEqual(result.net!);
    });

    it('should handle "Ocret" (capital O, OCR error) variant', () => {
      const text = 'Brut Ocret: 15.000,00';
      const result = parsePayroll(text);
      // "Ocret" → "ücret" via OCR normalization
      expect(result.gross).toBe(15000);
    });

    it('should extract "ele geçen" as net', () => {
      const text = 'Ele geçen: 25.000,00';
      const result = parsePayroll(text);
      expect(result.net).toBe(25000);
    });
  });

  describe('parsePayroll - deductions', () => {
    it('should extract SGK (short form)', () => {
      const text = 'SGK: 7.000,00';
      const result = parsePayroll(text);
      expect(result.sgk).toBe(7000);
    });

    it('should extract income tax', () => {
      const text = 'Gelir Vergisi: 8.500,00';
      const result = parsePayroll(text);
      expect(result.incomeTax).toBe(8500);
    });

    it('should extract stamp tax (Damga Vergisi)', () => {
      const text = 'Damga Vergisi: 380,00';
      const result = parsePayroll(text);
      expect(result.stampTax).toBe(380);
    });

    it('should extract unemployment insurance', () => {
      const text = 'İşsizlik Sigortası: 500,00';
      const result = parsePayroll(text);
      expect(result.unemployment).toBe(500);
    });
  });

  describe('parsePayroll - period', () => {
    it('should extract month/year period', () => {
      const text = 'Dönem: 05/2026\nBrüt: 30.000,00';
      const result = parsePayroll(text);
      expect(result.period).not.toBeNull();
      expect(result.period).toMatch(/2026/);
    });

    it('should handle written month names', () => {
      const text = 'Mayıs 2026 Bordrosu\nBrüt: 30.000,00';
      const result = parsePayroll(text);
      expect(result.period).toContain('2026');
    });

    it('should handle different months', () => {
      const months = [
        'Ocak',
        'Şubat',
        'Mart',
        'Nisan',
        'Mayıs',
        'Haziran',
        'Temmuz',
        'Ağustos',
        'Eylül',
        'Ekim',
        'Kasım',
        'Aralık',
      ];
      for (const m of months) {
        const text = `${m} 2026 Brüt: 30.000,00`;
        const result = parsePayroll(text);
        expect(result.period).toContain('2026');
      }
    });
  });

  describe('parsePayroll - employee/company', () => {
    it('should extract employee name (best-effort)', () => {
      const text = 'Adı Soyadı: Mehmet Demir';
      const result = parsePayroll(text);
      // Parser captures up to first non-name char (greedy 3-50 char range)
      expect(result.employeeName).toContain('Mehmet Demir');
    });

    it('should extract company name (best-effort)', () => {
      const text = 'İşveren: ABC Teknoloji';
      const result = parsePayroll(text);
      expect(result.companyName).toContain('ABC');
    });

    it('should handle "personel" pattern for employee', () => {
      const text = 'Personel: Ali Veli';
      const result = parsePayroll(text);
      expect(result.employeeName).toContain('Ali Veli');
    });
  });

  describe('parsePayroll - confidence', () => {
    it('should have high confidence for complete payroll', () => {
      const text = `
        MAYIS 2026 BORDROSU
        Ad Soyadı: Test
        Brüt: 50.000,00
        Net: 34.000,00
        SGK: 7.000,00
        Gelir Vergisi: 8.500,00
        Damga Vergisi: 380,00
      `;
      const result = parsePayroll(text);
      expect(result.confidence).toBeGreaterThan(0.5);
    });

    it('should have low confidence for empty input', () => {
      const result = parsePayroll('');
      expect(result.confidence).toBeLessThan(0.5);
      expect(result.foundFields).toEqual([]);
    });

    it('should include rawText', () => {
      const result = parsePayroll('test text');
      expect(result.rawText).toBe('test text');
    });
  });

  describe('parsePayroll - edge cases', () => {
    it('should handle empty input', () => {
      const result = parsePayroll('');
      expect(result.gross).toBeNull();
      expect(result.net).toBeNull();
      expect(result.sgk).toBeNull();
      expect(result.incomeTax).toBeNull();
      expect(result.stampTax).toBeNull();
      expect(result.unemployment).toBeNull();
    });

    it('should handle missing fields gracefully', () => {
      const result = parsePayroll('Brüt: 30.000,00');
      expect(result.gross).toBe(30000);
      expect(result.net).toBeNull();
    });

    it('should fix common OCR errors (Ocret → ücret)', () => {
      const text = 'Brut Ocret: 25.000,00';
      const result = parsePayroll(text);
      // "Ocret" → "ücret" via normalize
      expect(result.gross).toBe(25000);
    });
  });
});
