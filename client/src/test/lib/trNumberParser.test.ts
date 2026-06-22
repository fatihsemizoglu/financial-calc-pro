import { describe, it, expect } from 'vitest';
import { parseTrNumber, parseTrDate } from '../../../../client/src/lib/scanner/trNumberParser';

describe('trNumberParser', () => {
  describe('parseTrNumber', () => {
    describe('Turkish-formatted numbers (dot=thousands, comma=decimal)', () => {
      it('should parse "1.234,56" as 1234.56', () => {
        expect(parseTrNumber('1.234,56')).toBe(1234.56);
      });

      it('should parse "1.234.567,89" as 1234567.89', () => {
        expect(parseTrNumber('1.234.567,89')).toBe(1234567.89);
      });

      it('should parse "12.345,00" as 12345', () => {
        expect(parseTrNumber('12.345,00')).toBe(12345);
      });
    });

    describe('Currency stripping', () => {
      it('should strip ₺ symbol', () => {
        expect(parseTrNumber('₺1.234,56')).toBe(1234.56);
      });

      it('should strip TL suffix (case-insensitive)', () => {
        expect(parseTrNumber('1.234,56 TL')).toBe(1234.56);
        expect(parseTrNumber('1.234,56 tl')).toBe(1234.56);
        expect(parseTrNumber('1.234,56 TRY')).toBe(1234.56);
      });

      it('should strip other currency symbols', () => {
        expect(parseTrNumber('€500,00')).toBe(500);
        expect(parseTrNumber('£100,00')).toBe(100);
      });

      it('should preserve dot/comma when both are present (TR convention)', () => {
        // "1.234,56" stays as 1234.56 (TR: dot=thousands, comma=decimal)
        expect(parseTrNumber('₺1.234,56')).toBe(1234.56);
      });

      it('should handle whitespace within currency', () => {
        expect(parseTrNumber('  1.234,56  ')).toBe(1234.56);
      });
    });

    describe('Decimal comma only', () => {
      it('should parse "1,5" as 1.5', () => {
        expect(parseTrNumber('1,5')).toBe(1.5);
      });

      it('should parse "1234,56" as 1234.56', () => {
        expect(parseTrNumber('1234,56')).toBe(1234.56);
      });

      it('should treat single comma with 3 digits after as thousands (1,500 → 1500)', () => {
        expect(parseTrNumber('1,500')).toBe(1500);
      });

      it('should treat multiple commas as thousands separators', () => {
        expect(parseTrNumber('1,234,567')).toBe(1234567);
      });
    });

    describe('Decimal dot only', () => {
      it('should parse "1.55" as 1.55', () => {
        expect(parseTrNumber('1.55')).toBe(1.55);
      });

      it('should parse "1.5" as 1.5', () => {
        expect(parseTrNumber('1.5')).toBe(1.5);
      });

      it('should treat single dot with 3 digits after as thousands (1.500 → 1500)', () => {
        expect(parseTrNumber('1.500')).toBe(1500);
      });

      it('should treat "1.234.567" as 1234567 (thousands)', () => {
        expect(parseTrNumber('1.234.567')).toBe(1234567);
      });
    });

    describe('Simple integers', () => {
      it('should parse plain integer "1234"', () => {
        expect(parseTrNumber('1234')).toBe(1234);
      });

      it('should parse "0"', () => {
        expect(parseTrNumber('0')).toBe(0);
      });
    });

    describe('Negative numbers', () => {
      it('should parse "-1234,56" as -1234.56', () => {
        expect(parseTrNumber('-1234,56')).toBe(-1234.56);
      });
    });

    describe('Invalid input', () => {
      it('should return null for empty string', () => {
        expect(parseTrNumber('')).toBeNull();
      });

      it('should return null for null/undefined', () => {
        expect(parseTrNumber(null)).toBeNull();
        expect(parseTrNumber(undefined)).toBeNull();
      });

      it('should return null for non-string input', () => {
        expect(parseTrNumber(123 as unknown as string)).toBeNull();
      });

      it('should return null for "-" alone', () => {
        expect(parseTrNumber('-')).toBeNull();
      });

      it('should return null for "." alone', () => {
        expect(parseTrNumber('.')).toBeNull();
      });

      it('should return null for "abc"', () => {
        expect(parseTrNumber('abc')).toBeNull();
      });
    });
  });

  describe('parseTrDate', () => {
    describe('ISO format', () => {
      it('should parse "2026-06-11"', () => {
        const d = parseTrDate('2026-06-11');
        expect(d).toBeInstanceOf(Date);
        expect(d?.getFullYear()).toBe(2026);
        expect(d?.getMonth()).toBe(5);
        expect(d?.getDate()).toBe(11);
      });

      it('should parse "2026-1-1" (single-digit month/day)', () => {
        const d = parseTrDate('2026-1-1');
        expect(d?.getFullYear()).toBe(2026);
        expect(d?.getMonth()).toBe(0);
        expect(d?.getDate()).toBe(1);
      });
    });

    describe('TR format (dd.mm.yyyy)', () => {
      it('should parse "11.06.2026"', () => {
        const d = parseTrDate('11.06.2026');
        expect(d?.getFullYear()).toBe(2026);
        expect(d?.getMonth()).toBe(5);
        expect(d?.getDate()).toBe(11);
      });

      it('should parse "11/06/2026"', () => {
        const d = parseTrDate('11/06/2026');
        expect(d?.getFullYear()).toBe(2026);
        expect(d?.getMonth()).toBe(5);
        expect(d?.getDate()).toBe(11);
      });

      it('should parse 2-digit year as 20XX', () => {
        const d = parseTrDate('11.06.26');
        expect(d?.getFullYear()).toBe(2026);
        expect(d?.getMonth()).toBe(5);
        expect(d?.getDate()).toBe(11);
      });
    });

    describe('Turkish month name format', () => {
      it('should parse "Haziran 2026"', () => {
        const d = parseTrDate('Haziran 2026');
        expect(d?.getFullYear()).toBe(2026);
        expect(d?.getMonth()).toBe(5);
        expect(d?.getDate()).toBe(1);
      });

      it('should parse "11 Haziran 2026"', () => {
        const d = parseTrDate('11 Haziran 2026');
        expect(d?.getFullYear()).toBe(2026);
        expect(d?.getMonth()).toBe(5);
        expect(d?.getDate()).toBe(11);
      });

      it('should parse normalized "mayis" (without dotless i)', () => {
        const d = parseTrDate('mayis 2026');
        expect(d?.getMonth()).toBe(4);
        expect(d?.getFullYear()).toBe(2026);
      });
    });

    describe('Invalid input', () => {
      it('should return null for empty string', () => {
        expect(parseTrDate('')).toBeNull();
      });

      it('should return null for null/undefined', () => {
        expect(parseTrDate(null)).toBeNull();
        expect(parseTrDate(undefined)).toBeNull();
      });

      it('should return null for non-date string', () => {
        expect(parseTrDate('hello world')).toBeNull();
      });

      it('should return null for invalid month (13)', () => {
        expect(parseTrDate('11.13.2026')).toBeNull();
      });

      it('should return null for invalid day (32)', () => {
        expect(parseTrDate('32.01.2026')).toBeNull();
      });
    });
  });
});
