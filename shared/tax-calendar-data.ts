export type DeclarationCategory = 'vergi' | 'sgk' | 'beyanname' | 'odeme' | 'defter';

export interface BeyannameDef {
  tax_type: string;
  display_name: string;
  slug: string;
  description: string;
  period_type:
    | 'monthly'
    | 'yearly'
    | 'quarterly'
    | 'semi_annual'
    | 'semi_monthly_first'
    | 'semi_monthly_second';
  deadline_dates: string[];
  category: DeclarationCategory;
  color: string;
  icon: string;
  reminder_days_before: number[];
  link: string;
  notes?: string;
}

export function monthlyDay(...days: number[]): string[] {
  const months = ['01', '02', '03', '04', '05', '06', '07', '08', '09', '10', '11', '12'];
  const out: string[] = [];
  for (const m of months) {
    for (const d of days) {
      out.push(`${m}-${String(d).padStart(2, '0')}`);
    }
  }
  return out;
}

export const BEYANNAMELER: BeyannameDef[] = [
  {
    tax_type: 'kdv',
    display_name: 'KDV Beyannamesi',
    slug: 'kdv-beyannamesi',
    description: 'Aylık katma değer vergisi beyannamesi verme ve ödeme',
    period_type: 'monthly',
    deadline_dates: monthlyDay(28),
    category: 'beyanname',
    color: '#0284c7',
    icon: 'receipt',
    reminder_days_before: [7, 3],
    link: '/hesaplama/kdv-hesaplama',
  },
  {
    tax_type: 'muhtasar',
    display_name: 'Muhtasar ve Prim Hizmet Beyannamesi',
    slug: 'muhtasar-beyannamesi',
    description: 'Aylık stopaj ve SGK prim hizmet beyannamesi',
    period_type: 'monthly',
    deadline_dates: monthlyDay(26),
    category: 'beyanname',
    color: '#0284c7',
    icon: 'file-text',
    reminder_days_before: [7, 3],
    link: '/hesaplama/muhtasar-beyanname',
  },
  {
    tax_type: 'kdv_2',
    display_name: 'KDV 2 Tevkifat Beyannamesi',
    slug: 'kdv-2-tevkifat-beyannamesi',
    description: 'Tevkifat uygulayan mükellefler için KDV 2 beyannamesi',
    period_type: 'monthly',
    deadline_dates: monthlyDay(24),
    category: 'beyanname',
    color: '#0284c7',
    icon: 'file-text',
    reminder_days_before: [7, 3],
    link: '',
  },
  {
    tax_type: 'damga',
    display_name: 'Damga Vergisi Beyannamesi',
    slug: 'damga-vergisi-beyannamesi',
    description: 'Aylık damga vergisi beyannamesi',
    period_type: 'monthly',
    deadline_dates: monthlyDay(26),
    category: 'beyanname',
    color: '#0284c7',
    icon: 'file-text',
    reminder_days_before: [7, 3],
    link: '/hesaplama/damga-vergisi',
  },
  {
    tax_type: 'gvk_gecici_67',
    display_name: 'GVK Geçici 67 Stopaj Beyannamesi',
    slug: 'gvk-gecici-67-stopaj-beyannamesi',
    description: 'Menkul kıymet gelirleri üzerinden yapılan stopaj',
    period_type: 'monthly',
    deadline_dates: monthlyDay(23),
    category: 'beyanname',
    color: '#0284c7',
    icon: 'file-text',
    reminder_days_before: [7, 3],
    link: '',
  },
  {
    tax_type: 'otv_1a',
    display_name: 'ÖTV I Sayılı Liste Beyannamesi (İlk 15 Gün)',
    slug: 'otv-beyannamesi',
    description: 'ÖTV I sayılı liste — ayın ilk 15 günü',
    period_type: 'semi_monthly_first',
    deadline_dates: [],
    category: 'beyanname',
    color: '#0284c7',
    icon: 'receipt',
    reminder_days_before: [7, 3],
    link: '',
    notes: "Her ayın 1-15 dönemi için ayın 25'i",
  },
  {
    tax_type: 'otv_1b',
    display_name: 'ÖTV I Sayılı Liste Beyannamesi (İkinci 15 Gün)',
    slug: 'otv-beyannamesi',
    description: 'ÖTV I sayılı liste — ayın ikinci 15 günü',
    period_type: 'semi_monthly_second',
    deadline_dates: [],
    category: 'beyanname',
    color: '#0284c7',
    icon: 'receipt',
    reminder_days_before: [7, 3],
    link: '',
    notes: "Her ayın 16-son gün dönemi için takip eden ayın 10'u",
  },
  {
    tax_type: 'otv_2',
    display_name: 'ÖTV II Sayılı Liste Beyannamesi',
    slug: 'otv-beyannamesi',
    description: 'Motorlu taşıtlar için ÖTV beyannamesi',
    period_type: 'monthly',
    deadline_dates: monthlyDay(15),
    category: 'beyanname',
    color: '#0284c7',
    icon: 'car',
    reminder_days_before: [7, 3],
    link: '/hesaplama/motorlu-tasitlar-vergisi',
  },
  {
    tax_type: 'otv_3a',
    display_name: 'ÖTV III Sayılı Liste Beyannamesi (İlk 15 Gün)',
    slug: 'otv-beyannamesi',
    description: 'Alkol, tütün, kolalı içecekler — ilk 15 gün',
    period_type: 'semi_monthly_first',
    deadline_dates: [],
    category: 'beyanname',
    color: '#0284c7',
    icon: 'receipt',
    reminder_days_before: [7, 3],
    link: '',
  },
  {
    tax_type: 'otv_3b',
    display_name: 'ÖTV III Sayılı Liste Beyannamesi (İkinci 15 Gün)',
    slug: 'otv-beyannamesi',
    description: 'Alkol, tütün, kolalı içecekler — ikinci 15 gün',
    period_type: 'semi_monthly_second',
    deadline_dates: [],
    category: 'beyanname',
    color: '#0284c7',
    icon: 'receipt',
    reminder_days_before: [7, 3],
    link: '',
  },
  {
    tax_type: 'otv_4a',
    display_name: 'ÖTV IV Sayılı Liste Beyannamesi (İlk 15 Gün)',
    slug: 'otv-beyannamesi',
    description: 'Dayanıklı tüketim malları — ilk 15 gün',
    period_type: 'semi_monthly_first',
    deadline_dates: [],
    category: 'beyanname',
    color: '#0284c7',
    icon: 'receipt',
    reminder_days_before: [7, 3],
    link: '',
  },
  {
    tax_type: 'otv_4b',
    display_name: 'ÖTV IV Sayılı Liste Beyannamesi (İkinci 15 Gün)',
    slug: 'otv-beyannamesi',
    description: 'Dayanıklı tüketim malları — ikinci 15 gün',
    period_type: 'semi_monthly_second',
    deadline_dates: [],
    category: 'beyanname',
    color: '#0284c7',
    icon: 'receipt',
    reminder_days_before: [7, 3],
    link: '',
  },
  {
    tax_type: 'oiv',
    display_name: 'Özel İletişim Vergisi (ÖİV) Beyannamesi',
    slug: 'oiv-ozel-iletisim-vergisi-beyannamesi',
    description: 'Aylık özel iletişim vergisi beyannamesi',
    period_type: 'monthly',
    deadline_dates: monthlyDay(15),
    category: 'beyanname',
    color: '#0284c7',
    icon: 'file-text',
    reminder_days_before: [7, 3],
    link: '',
  },
  {
    tax_type: 'bsmv',
    display_name: 'BSMV Beyannamesi',
    slug: 'bsmv-beyannamesi',
    description: 'Banka ve sigorta muameleleri vergisi beyannamesi',
    period_type: 'monthly',
    deadline_dates: monthlyDay(15),
    category: 'beyanname',
    color: '#0284c7',
    icon: 'file-text',
    reminder_days_before: [7, 3],
    link: '',
  },
  {
    tax_type: 'sans_oyunlari',
    display_name: 'Şans Oyunları Vergisi Beyannamesi',
    slug: 'sans-oyunlari-vergisi-beyannamesi',
    description: 'Aylık şans oyunları vergisi beyannamesi',
    period_type: 'monthly',
    deadline_dates: monthlyDay(20),
    category: 'beyanname',
    color: '#0284c7',
    icon: 'file-text',
    reminder_days_before: [7, 3],
    link: '',
  },
  {
    tax_type: 'konaklama',
    display_name: 'Konaklama Vergisi Beyannamesi',
    slug: 'konaklama-vergisi-beyannamesi',
    description: 'Konaklama hizmeti veren tesisler için aylık beyanname',
    period_type: 'monthly',
    deadline_dates: monthlyDay(28),
    category: 'beyanname',
    color: '#0284c7',
    icon: 'file-text',
    reminder_days_before: [7, 3],
    link: '',
  },
  {
    tax_type: 'dijital_hizmet',
    display_name: 'Dijital Hizmet Vergisi Beyannamesi',
    slug: 'dijital-hizmet-vergisi-beyannamesi',
    description: 'Aylık beyan ve ödeme',
    period_type: 'monthly',
    deadline_dates: monthlyDay(30, 31),
    category: 'beyanname',
    color: '#0284c7',
    icon: 'file-text',
    reminder_days_before: [7, 3],
    link: '',
  },
  {
    tax_type: 'turizm_payi',
    display_name: 'Turizm Payı Beyannamesi',
    slug: 'turizm-payi-beyannamesi',
    description: 'Aylık turizm payı beyannamesi',
    period_type: 'monthly',
    deadline_dates: monthlyDay(30, 31),
    category: 'beyanname',
    color: '#0284c7',
    icon: 'file-text',
    reminder_days_before: [7, 3],
    link: '',
  },
  {
    tax_type: 'gekap',
    display_name: 'GEKAP Beyannamesi',
    slug: 'gekap-beyannamesi',
    description: 'Gerçek kullanıcılar tarafından ödenen çevre katkı payı',
    period_type: 'monthly',
    deadline_dates: monthlyDay(30, 31),
    category: 'beyanname',
    color: '#0284c7',
    icon: 'file-text',
    reminder_days_before: [7, 3],
    link: '',
  },
  {
    tax_type: 'e_defter',
    display_name: 'E-Defter Berat Yükleme',
    slug: 'e-defter-berat-yukleme',
    description: "Aylık e-defter berat dosyasının GİB'e yüklenmesi",
    period_type: 'monthly',
    deadline_dates: monthlyDay(30, 31),
    category: 'defter',
    color: '#7c3aed',
    icon: 'book',
    reminder_days_before: [7, 3],
    link: '',
  },
  {
    tax_type: 'gecici_vergi',
    display_name: 'Geçici Vergi Beyannamesi',
    slug: 'gecici-vergi-beyannamesi',
    description: '3 aylık dönemler halinde beyan edilen geçici vergi',
    period_type: 'quarterly',
    deadline_dates: ['05-17', '08-17', '11-17', '02-17'],
    category: 'beyanname',
    color: '#0891b2',
    icon: 'chart',
    reminder_days_before: [14, 7, 3],
    link: '',
  },
  {
    tax_type: 'muhtasar_3ay',
    display_name: 'Muhtasar 3 Aylık (Ocak-Haziran)',
    slug: 'muhtasar-3-aylik-beyanname',
    description: '3 aylık dönem muhtasar beyannamesi',
    period_type: 'quarterly',
    deadline_dates: ['07-23'],
    category: 'beyanname',
    color: '#0891b2',
    icon: 'file-text',
    reminder_days_before: [14, 7, 3],
    link: '',
    notes: 'Yıllık gelir vergisi mükellefleri için üçer aylık dönemler halinde verilir.',
  },
  {
    tax_type: 'sgk_prim_belge',
    display_name: 'SGK Prim Hizmet Belgesi (10 ve daha az işçi)',
    slug: 'sgk-prim-hizmet-belgesi',
    description: '6 aylık dönem — Nisan-Haziran / Ekim-Aralık',
    period_type: 'semi_annual',
    deadline_dates: ['07-23', '01-23'],
    category: 'sgk',
    color: '#0ea5e9',
    icon: 'shield',
    reminder_days_before: [14, 7, 3],
    link: '',
  },
  {
    tax_type: 'sgk_prim_basit',
    display_name: 'SGK Prim Hizmet Belgesi (Basit Usul)',
    slug: 'sgk-prim-hizmet-belgesi',
    description: '6 aylık dönem — basit usulde vergilendirilenler',
    period_type: 'semi_annual',
    deadline_dates: ['07-23', '01-23'],
    category: 'sgk',
    color: '#0ea5e9',
    icon: 'shield',
    reminder_days_before: [14, 7, 3],
    link: '',
  },
  {
    tax_type: 'yillik_gelir',
    display_name: 'Yıllık Gelir Vergisi Beyannamesi',
    slug: 'yillik-gelir-vergisi-beyannamesi',
    description: 'Bir önceki yıl kazançları için yıllık gelir vergisi beyannamesi',
    period_type: 'yearly',
    deadline_dates: ['03-31'],
    category: 'beyanname',
    color: '#8b5cf6',
    icon: 'chart',
    reminder_days_before: [30, 14, 7, 3],
    link: '/hesaplama/gelir-vergisi',
  },
  {
    tax_type: 'yillik_kurumlar',
    display_name: 'Yurt İçi / Yurt Dışı Kurumlar Vergisi Beyannamesi',
    slug: 'yurt-ici-asgari-kurumlar-vergisi-beyannamesi',
    description: 'Kurumlar vergisi mükellefleri için yıllık beyanname',
    period_type: 'yearly',
    deadline_dates: ['04-30'],
    category: 'beyanname',
    color: '#8b5cf6',
    icon: 'building',
    reminder_days_before: [30, 14, 7],
    link: '/hesaplama/kurumlar-vergisi-hesaplama',
  },
  {
    tax_type: 'kira_beyanname',
    display_name: 'Kira Geliri Beyannamesi',
    slug: 'kira-beyanname',
    description: 'Kira geliri elde edenler için yıllık beyanname',
    period_type: 'yearly',
    deadline_dates: ['03-31'],
    category: 'beyanname',
    color: '#8b5cf6',
    icon: 'home',
    reminder_days_before: [30, 14, 7, 3],
    link: '/hesaplama/kira-vergisi',
  },
  {
    tax_type: 'mtv_1',
    display_name: 'MTV 1. Taksit Ödemesi',
    slug: 'mtv-motorlu-tasitlar-vergisi',
    description: 'Motorlu taşıtlar vergisi yıllık ilk taksit',
    period_type: 'yearly',
    deadline_dates: ['01-31'],
    category: 'odeme',
    color: '#8b5cf6',
    icon: 'car',
    reminder_days_before: [14, 7, 3],
    link: '/hesaplama/motorlu-tasitlar-vergisi',
  },
  {
    tax_type: 'mtv_2',
    display_name: 'MTV 2. Taksit Ödemesi',
    slug: 'mtv-motorlu-tasitlar-vergisi',
    description: 'Motorlu taşıtlar vergisi yıllık ikinci taksit',
    period_type: 'yearly',
    deadline_dates: ['07-31'],
    category: 'odeme',
    color: '#8b5cf6',
    icon: 'car',
    reminder_days_before: [14, 7, 3],
    link: '/hesaplama/motorlu-tasitlar-vergisi',
  },
  {
    tax_type: 'emlak_1',
    display_name: 'Emlak Vergisi 1. Taksit',
    slug: 'emlak-vergisi',
    description: 'Bina, arsa ve arazi sahipleri için 1. taksit',
    period_type: 'yearly',
    deadline_dates: ['05-31'],
    category: 'odeme',
    color: '#8b5cf6',
    icon: 'building-2',
    reminder_days_before: [14, 7, 3],
    link: '/hesaplama/emlak-vergisi',
  },
  {
    tax_type: 'emlak_2',
    display_name: 'Emlak Vergisi 2. Taksit',
    slug: 'emlak-vergisi',
    description: 'Bina, arsa ve arazi sahipleri için 2. taksit',
    period_type: 'yearly',
    deadline_dates: ['11-30'],
    category: 'odeme',
    color: '#8b5cf6',
    icon: 'building-2',
    reminder_days_before: [14, 7, 3],
    link: '/hesaplama/emlak-vergisi',
  },
  {
    tax_type: 'degerli_konut',
    display_name: 'Değerli Konut Vergisi',
    slug: 'degerli-konut-vergisi',
    description: 'Değerli konutlar için yıllık vergi beyanname ve ödeme',
    period_type: 'yearly',
    deadline_dates: ['02-28', '08-31'],
    category: 'beyanname',
    color: '#8b5cf6',
    icon: 'home',
    reminder_days_before: [14, 7, 3],
    link: '',
  },
  {
    tax_type: 'sgk_yillik',
    display_name: 'SGK Prim Ödemesi (Yıllık)',
    slug: 'sgk-prim-odemesi',
    description: 'Yıllık SGK prim tahakkuku ve ödemesi',
    period_type: 'yearly',
    deadline_dates: ['05-31'],
    category: 'sgk',
    color: '#0ea5e9',
    icon: 'shield',
    reminder_days_before: [30, 14, 7],
    link: '',
  },
];

export function getDeadlineDate(deadlineStr: string, year: number): Date {
  const [month, day] = deadlineStr.split('-').map(Number);
  return new Date(year, (month ?? 1) - 1, day ?? 1, 23, 59, 59);
}

export function getOccurrencesInYear(b: BeyannameDef, year: number): Date[] {
  const occ: Date[] = [];

  if (b.period_type === 'monthly') {
    for (const ds of b.deadline_dates) {
      const d = getDeadlineDate(ds, year);
      if (!Number.isNaN(d.getTime())) occ.push(d);
    }
  } else if (
    b.period_type === 'quarterly' ||
    b.period_type === 'semi_annual' ||
    b.period_type === 'yearly'
  ) {
    for (const ds of b.deadline_dates) {
      const d = getDeadlineDate(ds, year);
      if (!Number.isNaN(d.getTime())) occ.push(d);
    }
  } else if (b.period_type === 'semi_monthly_first') {
    for (let m = 1; m <= 12; m++) {
      occ.push(new Date(year, m - 1, 25, 23, 59, 59));
    }
  } else if (b.period_type === 'semi_monthly_second') {
    for (let m = 1; m <= 12; m++) {
      const nextMonth = m === 12 ? 0 : m;
      const nextYear = m === 12 ? year + 1 : year;
      occ.push(new Date(nextYear, nextMonth, 10, 23, 59, 59));
    }
  }

  return occ.sort((a, b) => a.getTime() - b.getTime());
}

export function getPeriodLabel(period: BeyannameDef['period_type']): string {
  switch (period) {
    case 'monthly':
      return 'Aylık';
    case 'quarterly':
      return '3 Aylık';
    case 'semi_annual':
      return '6 Aylık';
    case 'yearly':
      return 'Yıllık';
    case 'semi_monthly_first':
    case 'semi_monthly_second':
      return '15 Günlük';
    default:
      return period;
  }
}

export function getPeriodFilter(
  period: BeyannameDef['period_type'],
): 'aylik' | '3aylik' | '6aylik' | 'yillik' {
  switch (period) {
    case 'monthly':
    case 'semi_monthly_first':
    case 'semi_monthly_second':
      return 'aylik';
    case 'quarterly':
      return '3aylik';
    case 'semi_annual':
      return '6aylik';
    case 'yearly':
      return 'yillik';
  }
}

export const TAX_CALENDAR = BEYANNAMELER.map((b) => ({
  tax_type: b.tax_type,
  display_name: b.display_name,
  description: b.description,
  deadline_dates: b.deadline_dates,
  period_type: b.period_type,
  reminder_days_before: b.reminder_days_before,
  icon: b.icon,
  color: b.color,
  link: b.link,
}));
