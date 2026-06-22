import { describe, it, expect } from 'vitest';
import {
  formatCurrency,
  formatNumber,
  formatPercentage,
  formatDate,
  formatCompact,
  getCurrencySymbol,
} from '../../../../client/src/lib/formatters';

describe('formatters', () => {
  describe('formatCurrency', () => {
    it('should format TRY by default', () => {
      const result = formatCurrency(1234.56);
      expect(result).toContain('1.234');
      expect(result).toContain('56');
    });

    it('should format USD', () => {
      const result = formatCurrency(1000, 'USD');
      expect(result).toContain('$');
    });

    it('should format EUR', () => {
      const result = formatCurrency(500, 'EUR');
      expect(result).toContain('€');
    });

    it('should format GBP', () => {
      const result = formatCurrency(200, 'GBP');
      expect(result).toContain('£');
    });

    it('should always show 2 decimal places', () => {
      const result = formatCurrency(100);
      expect(result).toMatch(/,00|\.00/);
    });

    it('should handle 0', () => {
      const result = formatCurrency(0);
      expect(result).toBeDefined();
    });

    it('should handle negative values', () => {
      const result = formatCurrency(-500);
      expect(result).toContain('500');
    });
  });

  describe('formatNumber', () => {
    it('should add thousand separators', () => {
      const result = formatNumber(1234567);
      // Turkish locale uses dots as thousands separator
      expect(result).toMatch(/1[.\s]234[.\s]567/);
    });

    it('should handle 0', () => {
      const result = formatNumber(0);
      expect(result).toBe('0');
    });

    it('should show up to 2 decimals', () => {
      const result = formatNumber(123.456);
      expect(result).toContain('123');
    });
  });

  describe('formatPercentage', () => {
    it('should format with % symbol', () => {
      const result = formatPercentage(50);
      expect(result).toContain('%');
      expect(result).toContain('50');
    });

    it('should respect decimals parameter', () => {
      const result = formatPercentage(12.345, 1);
      expect(result).toMatch(/12[,.]3/);
    });

    it('should handle 0', () => {
      const result = formatPercentage(0);
      expect(result).toContain('%');
    });
  });

  describe('formatDate', () => {
    it('should format Date object', () => {
      const date = new Date('2026-06-22');
      const result = formatDate(date);
      expect(result).toContain('2026');
      expect(result).toContain('Haziran');
    });

    it('should format date string', () => {
      const result = formatDate('2026-12-31');
      expect(result).toContain('2026');
      expect(result).toContain('Aralık');
    });

    it('should handle ISO string with time', () => {
      const result = formatDate('2026-01-15T10:30:00Z');
      expect(result).toContain('2026');
    });
  });

  describe('formatCompact', () => {
    it('should format thousands compactly (TR: B = Bin)', () => {
      const result = formatCompact(1500);
      // Turkish locale: 1,5 B (Bin = thousand)
      expect(result).toMatch(/1[,.]?5?\s*B/);
    });

    it('should format millions (TR: Mn = Milyon)', () => {
      const result = formatCompact(2500000);
      // Turkish locale: 2,5 Mn (Milyon)
      expect(result).toMatch(/2[,.]?5?\s*Mn/);
    });

    it('should format billions (TR: Mr = Milyar)', () => {
      const result = formatCompact(1500000000);
      // Turkish locale: 1,5 Mr (Milyar)
      expect(result).toMatch(/1[,.]?5?\s*Mr/);
    });

    it('should return number unchanged when below threshold', () => {
      const result = formatCompact(500);
      expect(result).toMatch(/500/);
    });
  });

  describe('getCurrencySymbol', () => {
    it('should return ₺ for TRY', () => {
      expect(getCurrencySymbol('TRY')).toBe('₺');
    });

    it('should return $ for USD', () => {
      expect(getCurrencySymbol('USD')).toBe('$');
    });

    it('should return € for EUR', () => {
      expect(getCurrencySymbol('EUR')).toBe('€');
    });

    it('should return £ for GBP', () => {
      expect(getCurrencySymbol('GBP')).toBe('£');
    });

    it('should default to ₺ for unknown currency', () => {
      expect(getCurrencySymbol('XYZ' as any)).toBe('₺');
    });
  });
});
