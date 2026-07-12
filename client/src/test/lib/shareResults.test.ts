import { describe, it, expect } from 'vitest';
import { buildWhatsAppUrl, buildEmailUrl } from '../../../../client/src/lib/shareResults';

describe('shareResults', () => {
  const sampleCalc = {
    title: 'Kredi Hesaplama',
    slug: 'kredi-hesaplama',
  };

  describe('buildWhatsAppUrl', () => {
    it('should return a wa.me URL', () => {
      const url = buildWhatsAppUrl(sampleCalc, { monthly_payment: 1000 });
      expect(url).toMatch(/^https:\/\/wa\.me\/\?text=/);
    });

    it('should include calculation title in text', () => {
      const url = buildWhatsAppUrl(sampleCalc, { monthly_payment: 1000 });
      const text = decodeURIComponent(url.split('text=')[1] ?? '');
      expect(text).toContain('Kredi Hesaplama');
    });

    it('should include all results with labels (Turkish)', () => {
      const url = buildWhatsAppUrl(sampleCalc, {
        monthly_payment: 1000,
        total_payment: 12000,
        total_interest: 2000,
      });
      const text = decodeURIComponent(url.split('text=')[1] ?? '');
      expect(text).toContain('Aylık Taksit');
      expect(text).toContain('Toplam Ödeme');
      expect(text).toContain('Toplam Faiz');
      expect(text).toContain('1.000,00');
    });

    it('should include calculation link', () => {
      const url = buildWhatsAppUrl(sampleCalc, { amount: 100 });
      const text = decodeURIComponent(url.split('text=')[1] ?? '');
      expect(text).toContain('/hesaplama/kredi-hesaplama');
    });

    it('should include FinancialCalcPro signature', () => {
      const url = buildWhatsAppUrl(sampleCalc, { amount: 100 });
      const text = decodeURIComponent(url.split('text=')[1] ?? '');
      expect(text).toContain('FinancialCalcPro');
    });

    it('should handle empty results', () => {
      const url = buildWhatsAppUrl(sampleCalc, {});
      const text = decodeURIComponent(url.split('text=')[1] ?? '');
      expect(text).toContain('Kredi Hesaplama');
    });

    it('should accept string values', () => {
      const url = buildWhatsAppUrl(sampleCalc, { note: 'Aciklama metni' });
      const text = decodeURIComponent(url.split('text=')[1] ?? '');
      expect(text).toContain('Aciklama metni');
    });
  });

  describe('buildEmailUrl', () => {
    it('should return a mailto: URL', () => {
      const url = buildEmailUrl(sampleCalc, { amount: 100 });
      expect(url).toMatch(/^mailto:\?/);
    });

    it('should include subject with title', () => {
      const url = buildEmailUrl(sampleCalc, { amount: 100 });
      const subject = decodeURIComponent(url.match(/subject=([^&]+)/)?.[1] ?? '');
      expect(subject).toContain('Kredi Hesaplama');
    });

    it('should include results in body', () => {
      const url = buildEmailUrl(sampleCalc, { monthly_payment: 1000 });
      const body = decodeURIComponent(url.match(/body=([^&]+)/)?.[1] ?? '');
      expect(body).toContain('Kredi Hesaplama');
      expect(body).toContain('1.000,00');
    });

    it('should include calculation link in body', () => {
      const url = buildEmailUrl(sampleCalc, { amount: 100 });
      const body = decodeURIComponent(url.match(/body=([^&]+)/)?.[1] ?? '');
      expect(body).toContain('/hesaplama/kredi-hesaplama');
    });

    it('should include separator lines', () => {
      const url = buildEmailUrl(sampleCalc, { amount: 100 });
      const body = decodeURIComponent(url.match(/body=([^&]+)/)?.[1] ?? '');
      expect(body).toContain('─');
    });
  });
});
