import type { Calculation } from '@shared/schema';

const fmt = (val: number | string): string => {
  if (typeof val === 'string') return val;
  return val.toLocaleString('tr-TR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
};

const trLabels: Record<string, string> = {
  // Generic
  total: 'Toplam',
  result: 'Sonuç',
  amount: 'Tutar',
  // Credit
  monthly_payment: 'Aylık Taksit',
  total_payment: 'Toplam Ödeme',
  total_interest: 'Toplam Faiz',
  effective_rate: 'Efektif Oran',
  // Tax
  tax_amount: 'Vergi Tutarı',
  net_amount: 'Net Tutar',
  gross_amount: 'Brüt Tutar',
  // KDV
  kdv_amount: 'KDV Tutarı',
  kdv_included: 'KDV Dahil',
  kdv_excluded: 'KDV Hariç',
  // Salary
  net_salary: 'Net Maaş',
  gross_salary: 'Brüt Maaş',
  sgk: 'SGK Kesintisi',
  income_tax: 'Gelir Vergisi',
  stamp_tax: 'Damga Vergisi',
  unemployment: 'İşsizlik Sigortası',
  // Investment
  future_value: 'Gelecek Değer',
  present_value: 'Bugünkü Değer',
  // Period
  years: 'Yıl',
  months: 'Ay',
  days: 'Gün',
  rate: 'Oran',
  installment: 'Taksit',
  principal: 'Ana Para',
  interest: 'Faiz',
  bsmv: 'BSMV',
  kkdf: 'KKDF',
};

function humanizeKey(key: string): string {
  const lower = key.toLowerCase();
  if (trLabels[lower]) return trLabels[lower];
  return key.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
}

/** Build a WhatsApp share URL for a calculation result. */
export function buildWhatsAppUrl(
  calculation: Pick<Calculation, 'title' | 'slug'>,
  results: Record<string, number | string>,
): string {
  const lines = [
    `*${calculation.title}* — Sonuçlar`,
    '',
    ...Object.entries(results).map(([k, v]) => `• ${humanizeKey(k)}: *${fmt(v)}*`),
    '',
    `🔗 ${typeof window !== 'undefined' ? window.location.origin : ''}/hesaplama/${calculation.slug}`,
    '',
    '— FinancialCalcPro ile hesaplandı',
  ];
  const text = encodeURIComponent(lines.join('\n'));
  return `https://wa.me/?text=${text}`;
}

/** Build a mailto: URL for a calculation result. */
export function buildEmailUrl(
  calculation: Pick<Calculation, 'title' | 'slug'>,
  results: Record<string, number | string>,
): string {
  const subject = encodeURIComponent(`${calculation.title} — Hesaplama Sonucu`);
  const body = encodeURIComponent(
    [
      `${calculation.title}`,
      '─────────────────────────────────',
      ...Object.entries(results).map(([k, v]) => `${humanizeKey(k)}: ${fmt(v)}`),
      '─────────────────────────────────',
      '',
      `Detaylı hesaplama: ${typeof window !== 'undefined' ? window.location.origin : ''}/hesaplama/${calculation.slug}`,
      '',
      '— FinancialCalcPro',
    ].join('\n'),
  );
  return `mailto:?subject=${subject}&body=${body}`;
}
