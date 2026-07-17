import { useState, useCallback } from 'react';
import { useSEO } from '@/hooks/useSEO';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Download, Calculator, Trash2 } from 'lucide-react';

const DATA: Record<number, number[]> = {
  2026: [115.73, 119.16, 121.47, 126.55, 128.72, 129.99, 0, 0, 0, 0, 0, 0],
  2025: [88.58, 90.59, 92.82, 95.6, 97.06, 98.4, 100.42, 102.47, 105.78, 108.48, 109.42, 110.39],
  2024: [62.33, 65.15, 67.21, 69.35, 71.68, 72.86, 75.21, 77.07, 79.36, 81.64, 83.48, 84.33],
  2023: [37.81, 39.0, 39.89, 40.84, 40.86, 42.46, 46.49, 50.71, 53.12, 54.95, 56.75, 58.41],
  2022: [23.98, 25.13, 26.5, 28.42, 29.27, 30.72, 31.45, 31.91, 32.89, 34.05, 35.04, 35.45],
  2021: [16.13, 16.27, 16.45, 16.72, 16.87, 17.2, 17.51, 17.71, 17.93, 18.36, 19.0, 21.58],
  2020: [14.03, 14.07, 14.15, 14.28, 14.47, 14.63, 14.72, 14.85, 14.99, 15.31, 15.66, 15.86],
  2019: [12.51, 12.53, 12.65, 12.87, 12.99, 12.99, 13.17, 13.28, 13.42, 13.68, 13.74, 13.84],
  2018: [10.39, 10.47, 10.57, 10.77, 10.94, 11.23, 11.29, 11.55, 12.28, 12.61, 12.42, 12.37],
  2017: [9.42, 9.49, 9.59, 9.71, 9.76, 9.73, 9.75, 9.8, 9.86, 10.07, 10.22, 10.29],
  2016: [8.62, 8.62, 8.62, 8.68, 8.73, 8.78, 8.88, 8.85, 8.87, 8.99, 9.04, 9.19],
  2015: [7.87, 7.92, 8.02, 8.15, 8.19, 8.15, 8.16, 8.19, 8.27, 8.39, 8.45, 8.47],
  2014: [7.34, 7.37, 7.45, 7.55, 7.58, 7.6, 7.64, 7.65, 7.66, 7.8, 7.82, 7.78],
  2013: [6.81, 6.83, 6.87, 6.9, 6.91, 6.97, 6.99, 6.98, 7.03, 7.16, 7.16, 7.19],
  2012: [6.35, 6.38, 6.41, 6.5, 6.49, 6.43, 6.42, 6.45, 6.52, 6.65, 6.67, 6.7],
  2011: [5.74, 5.78, 5.8, 5.85, 5.99, 5.91, 5.88, 5.93, 5.97, 6.17, 6.27, 6.31],
  2010: [5.47, 5.55, 5.58, 5.61, 5.59, 5.56, 5.53, 5.56, 5.63, 5.73, 5.73, 5.71],
  2009: [5.05, 5.04, 5.09, 5.09, 5.13, 5.13, 5.15, 5.13, 5.15, 5.27, 5.34, 5.37],
  2008: [4.62, 4.68, 4.72, 4.8, 4.87, 4.85, 4.88, 4.87, 4.89, 5.02, 5.06, 5.04],
  2007: [4.27, 4.29, 4.32, 4.38, 4.4, 4.39, 4.36, 4.36, 4.4, 4.48, 4.57, 4.58],
  2006: [3.88, 3.89, 3.9, 3.95, 4.03, 4.04, 4.08, 4.06, 4.11, 4.16, 4.22, 4.22],
  2005: [3.6, 3.6, 3.61, 3.63, 3.67, 3.67, 3.65, 3.68, 3.72, 3.78, 3.84, 3.85],
};

const AYLAR = [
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

function formatNumber(v: number | null, d = 2): string {
  if (v == null || v === 0) return '—';
  return new Intl.NumberFormat('tr-TR', {
    minimumFractionDigits: d,
    maximumFractionDigits: d,
  }).format(v);
}

function money(v: number): string {
  return (
    new Intl.NumberFormat('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(
      Number(v) || 0,
    ) + ' TL'
  );
}

function pct(v: number): string {
  return (
    '%' +
    new Intl.NumberFormat('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 4 }).format(
      Number(v) || 0,
    )
  );
}

function periodKey(y: number, m: number): string {
  return String(y) + '-' + String(m + 1).padStart(2, '0');
}

function getValue(y: number, m: number): number | null {
  const row = DATA[y];
  return row && row[m] != null && row[m] !== 0 ? Number(row[m]) : null;
}

function allPeriods() {
  const out: { year: number; month: number; value: number; key: string }[] = [];
  Object.keys(DATA)
    .map(Number)
    .sort((a, b) => a - b)
    .forEach((y) => {
      (DATA[y] ?? []).forEach((v, m) => {
        if (v != null && v !== 0)
          out.push({ year: y, month: m, value: Number(v), key: periodKey(y, m) });
      });
    });
  return out;
}

function latest() {
  const a = allPeriods();
  return a[a.length - 1] || null;
}

function monthlyChange(p: { year: number; month: number; value: number }): number | null {
  const prev =
    p.month === 0 ? { year: p.year - 1, month: 11 } : { year: p.year, month: p.month - 1 };
  const v = getValue(prev.year, prev.month);
  return v == null ? null : (p.value / v - 1) * 100;
}

function annualChange(p: { year: number; month: number; value: number }): number | null {
  const v = getValue(p.year - 1, p.month);
  return v == null ? null : (p.value / v - 1) * 100;
}

function avg12Change(p: {
  key: string;
  year: number;
  month: number;
  value: number;
}): number | null {
  const all = allPeriods();
  const idx = all.findIndex((x) => x.key === p.key);
  if (idx < 23) return null;
  const cur = all.slice(idx - 11, idx + 1);
  const prev = all.slice(idx - 23, idx - 11);
  if (cur.length !== 12 || prev.length !== 12) return null;
  const a = cur.reduce((s, x) => s + x.value, 0) / 12;
  const b = prev.reduce((s, x) => s + x.value, 0) / 12;
  return b ? (a / b - 1) * 100 : null;
}

export default function TUFEEndeksPage() {
  const [startPeriod, setStartPeriod] = useState('');
  const [endPeriod, setEndPeriod] = useState('');
  const [amount, setAmount] = useState('');
  const [minYear, setMinYear] = useState('');
  const [maxYear, setMaxYear] = useState('');
  const [yearSort, setYearSort] = useState<'desc' | 'asc'>('desc');
  const [result, setResult] = useState<{
    startVal: number;
    endVal: number;
    coef: number;
    change: number;
    updated: number;
    diff: number;
    subtitle: string;
  } | null>(null);

  useSEO({
    title: 'BOBİ FRS ve TMS 29 TÜFE Endeksleri | FinancialCalcPro',
    description:
      'BOBİ FRS ve TMS 29 kapsamında genel fiyat endeksi olarak kullanılacak aylık TÜFE değerlerini inceleyin.',
    keywords: ['TÜFE Endeks', 'BOBİ FRS', 'TMS 29', 'enflasyon', 'endeks'],
  });

  const periods = allPeriods();
  const latestP = latest();

  const filteredYears = Object.keys(DATA)
    .map(Number)
    .filter((y) => {
      const min = Number(minYear) || 0;
      const max = Number(maxYear) || 9999;
      return y >= min && y <= max;
    })
    .sort((a, b) => (yearSort === 'asc' ? a - b : b - a));

  const handleCalculate = useCallback(() => {
    if (!startPeriod || !endPeriod) return;

    const [sy, sm] = startPeriod.split('-').map(Number);
    const [ey, em] = endPeriod.split('-').map(Number);

    const sv = getValue(sy!, sm! - 1);
    const ev = getValue(ey!, em! - 1);

    if (!sv || !ev) return;

    const amt = Number(amount) || 0;
    const coef = ev / sv;
    const change = (coef - 1) * 100;
    const updated = amt ? amt * coef : 0;
    const diff = amt ? updated - amt : 0;

    const startMonthName = AYLAR[sm! - 1];
    const endMonthName = AYLAR[em! - 1];

    setResult({
      startVal: sv,
      endVal: ev,
      coef,
      change,
      updated,
      diff,
      subtitle: `${startMonthName} ${sy} → ${endMonthName} ${ey}`,
    });
  }, [startPeriod, endPeriod, amount]);

  const handleReset = useCallback(() => {
    setStartPeriod('');
    setEndPeriod('');
    setAmount('');
    setResult(null);
  }, []);

  const handleCsvDownload = useCallback(() => {
    const rows = [['Yıl', ...AYLAR]];
    filteredYears.forEach((y) => {
      rows.push([y.toString(), ...(DATA[y] ?? []).map((v) => (v === 0 ? '' : v.toString()))]);
    });
    const csv = rows
      .map((r) => r.map((x) => '"' + String(x).replace(/"/g, '""') + '"').join(';'))
      .join('\r\n');
    const blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'bobi_frs_tms29_tufe_endeksleri.csv';
    a.click();
    URL.revokeObjectURL(url);
  }, [filteredYears]);

  const monthly = latestP ? monthlyChange(latestP) : null;
  const annual = latestP ? annualChange(latestP) : null;
  const avg12 = latestP ? avg12Change(latestP) : null;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      <div className="container mx-auto px-4 py-8 max-w-7xl">
        <div className="flex justify-between items-start gap-4 mb-6">
          <div>
            <h1
              className="text-3xl font-bold text-slate-800 dark:text-slate-100"
              style={{ letterSpacing: '-0.025em' }}
            >
              BOBİ FRS ve TMS 29 TÜFE Endeksleri
            </h1>
            <p className="text-slate-500 mt-2">
              BOBİ FRS ve TMS 29 kapsamında genel fiyat endeksi olarak kullanılacak aylık TÜFE
              değerlerini inceleyin ve dönemler arası güncelleme hesaplayın.
            </p>
          </div>
          <span className="px-3 py-1 border border-green-200 rounded-full bg-green-50 text-green-700 text-xs font-bold whitespace-nowrap">
            BOBİ FRS · TMS 29
          </span>
        </div>

        <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 mb-5">
          <strong className="text-blue-700">Yıl–ay endeks tablosu ve dönem hesaplama</strong>
          <p className="text-slate-500 text-xs mt-1">
            Tablo, BOBİ FRS ve TMS 29 kapsamında genel fiyat endeksi olarak kullanılacak TÜFE
            değerlerini içerir. 2026 Temmuz–Aralık değerleri henüz açıklanmadığı için boş
            bırakılmıştır.
          </p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-6 gap-2 mb-5">
          {[
            {
              label: 'Son Endeks',
              value: latestP ? formatNumber(latestP.value, 2) : '—',
              color: 'border-green-200 bg-green-50 text-green-700',
            },
            {
              label: 'Son Dönem',
              value: latestP ? `${AYLAR[latestP.month]} ${latestP.year}` : '—',
              color: 'border-blue-200 bg-blue-50 text-blue-700',
            },
            {
              label: 'Aylık Değişim',
              value: monthly != null ? pct(monthly) : '—',
              color: 'border-slate-200',
            },
            {
              label: 'Yıllık Değişim',
              value: annual != null ? pct(annual) : '—',
              color: 'border-amber-200 bg-amber-50 text-amber-700',
            },
            {
              label: '12 Aylık Ortalama',
              value: avg12 != null ? pct(avg12) : '—',
              color: 'border-slate-200',
            },
            {
              label: 'Veri Kapsamı',
              value: `${Object.keys(DATA).length} yıl · ${periods.length} değer`,
              color: 'border-slate-200',
            },
          ].map((s, i) => (
            <div key={i} className={`p-3 border rounded-lg ${s.color}`}>
              <span className="text-xs text-slate-500">{s.label}</span>
              <strong className="block mt-1 text-sm">{s.value}</strong>
            </div>
          ))}
        </div>

        <Card className="mb-5">
          <CardContent className="p-6">
            <h2 className="text-base font-semibold mb-1">Endeks Farkı ve Tutar Güncelleme</h2>
            <p className="text-xs text-slate-500 mb-4">
              Başlangıç ve bitiş dönemini seçerek katsayıyı ve güncellenmiş tutarı hesaplayın.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-3 mb-4">
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1.5">
                  Başlangıç Dönemi
                </label>
                <select
                  value={startPeriod}
                  onChange={(e) => setStartPeriod(e.target.value)}
                  className="w-full h-10 px-3 border border-slate-300 rounded-lg focus:border-teal-600 focus:ring-2 focus:ring-teal-100 outline-none bg-white dark:bg-slate-800 dark:border-slate-600 dark:text-slate-100"
                >
                  <option value="">Dönem seçiniz</option>
                  {periods.map((p) => (
                    <option key={p.key} value={p.key}>
                      {AYLAR[p.month]} {p.year} — {formatNumber(p.value, 2)}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1.5">
                  Bitiş Dönemi
                </label>
                <select
                  value={endPeriod}
                  onChange={(e) => setEndPeriod(e.target.value)}
                  className="w-full h-10 px-3 border border-slate-300 rounded-lg focus:border-teal-600 focus:ring-2 focus:ring-teal-100 outline-none bg-white dark:bg-slate-800 dark:border-slate-600 dark:text-slate-100"
                >
                  <option value="">Dönem seçiniz</option>
                  {periods.map((p) => (
                    <option key={p.key} value={p.key}>
                      {AYLAR[p.month]} {p.year} — {formatNumber(p.value, 2)}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1.5">
                  Güncellenecek Tutar
                </label>
                <Input
                  type="number"
                  min="0"
                  step=".01"
                  placeholder="İsteğe bağlı"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="h-10"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1.5">
                  Veri İçe Aktarma
                </label>
                <Button variant="outline" className="w-full h-10">
                  CSV Yükle
                </Button>
              </div>
            </div>
            <div className="flex gap-2 flex-wrap">
              <Button
                className="bg-teal-600 hover:bg-teal-700 text-white"
                onClick={handleCalculate}
              >
                <Calculator className="h-4 w-4 mr-1" />
                Hesapla
              </Button>
              <Button variant="outline" onClick={handleReset}>
                <Trash2 className="h-4 w-4 mr-1" />
                Temizle
              </Button>
            </div>

            {result && (
              <div className="mt-5 border border-slate-200 rounded-lg overflow-hidden">
                <div className="p-4 border-b border-slate-100 bg-slate-50">
                  <h3 className="font-semibold text-slate-800">Endeks Güncelleme Sonucu</h3>
                  <p className="text-xs text-slate-500 mt-1">{result.subtitle}</p>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-6 gap-2 p-4 bg-slate-50/50">
                  {[
                    {
                      label: 'Başlangıç Endeksi',
                      value: formatNumber(result.startVal, 2),
                      color: 'border-blue-200 bg-blue-50 text-blue-700',
                    },
                    {
                      label: 'Bitiş Endeksi',
                      value: formatNumber(result.endVal, 2),
                      color: 'border-slate-200',
                    },
                    {
                      label: 'Güncelleme Katsayısı',
                      value: formatNumber(result.coef, 6),
                      color: 'border-green-200 bg-green-50 text-green-700',
                    },
                    {
                      label: 'Toplam Artış',
                      value: pct(result.change),
                      color: 'border-amber-200 bg-amber-50 text-amber-700',
                    },
                    {
                      label: 'Güncellenmiş Tutar',
                      value: amount ? money(result.updated) : 'Tutar girilmedi',
                      color: 'border-green-200 bg-green-50 text-green-700',
                    },
                    {
                      label: 'Tutar Farkı',
                      value: amount ? money(result.diff) : '—',
                      color: 'border-slate-200',
                    },
                  ].map((s, i) => (
                    <div key={i} className={`p-3 border rounded-lg ${s.color}`}>
                      <span className="text-xs text-slate-500">{s.label}</span>
                      <strong className="block mt-1 text-sm">{s.value}</strong>
                    </div>
                  ))}
                </div>
                <div className="p-4 space-y-3">
                  <div className="p-3 border border-green-200 rounded-lg bg-green-50">
                    <strong className="text-green-700 text-sm">
                      Endeks güncellemesi hesaplandı
                    </strong>
                    <p className="text-xs text-slate-500 mt-1">
                      {formatNumber(result.startVal, 2)} başlangıç endeksi ile{' '}
                      {formatNumber(result.endVal, 2)} bitiş endeksi arasında {pct(result.change)}{' '}
                      artış ve {formatNumber(result.coef, 6)} katsayı oluştu.
                      {amount
                        ? ` ${money(Number(amount))} tutarın güncel karşılığı ${money(result.updated)} olur.`
                        : ''}
                    </p>
                  </div>
                  <div className="p-3 border border-purple-200 rounded-lg bg-purple-50 text-xs text-slate-600">
                    <strong className="text-purple-700">Formül:</strong> Güncelleme katsayısı =
                    bitiş endeksi ÷ başlangıç endeksi. Güncel tutar = eski tutar × güncelleme
                    katsayısı.
                  </div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="mb-5">
          <CardContent className="p-6">
            <h2 className="text-base font-semibold mb-1">
              BOBİ FRS / TMS 29 TÜFE Aylık Endeks Değerleri
            </h2>
            <p className="text-xs text-slate-500 mb-4">
              Tablodaki bir değere tıklayarak başlangıç ve bitiş dönemini hızlıca seçebilirsiniz.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-3 mb-4">
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1.5">
                  Başlangıç Yılı
                </label>
                <select
                  value={minYear}
                  onChange={(e) => setMinYear(e.target.value)}
                  className="w-full h-10 px-3 border border-slate-300 rounded-lg focus:border-teal-600 focus:ring-2 focus:ring-teal-100 outline-none bg-white dark:bg-slate-800 dark:border-slate-600 dark:text-slate-100"
                >
                  {Object.keys(DATA)
                    .map(Number)
                    .sort((a, b) => a - b)
                    .map((y) => (
                      <option key={y} value={y}>
                        {y}
                      </option>
                    ))}
                </select>
              </div>
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1.5">Bitiş Yılı</label>
                <select
                  value={maxYear}
                  onChange={(e) => setMaxYear(e.target.value)}
                  className="w-full h-10 px-3 border border-slate-300 rounded-lg focus:border-teal-600 focus:ring-2 focus:ring-teal-100 outline-none bg-white dark:bg-slate-800 dark:border-slate-600 dark:text-slate-100"
                >
                  {Object.keys(DATA)
                    .map(Number)
                    .sort((a, b) => a - b)
                    .map((y) => (
                      <option key={y} value={y}>
                        {y}
                      </option>
                    ))}
                </select>
              </div>
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1.5">Yıl Sırası</label>
                <select
                  value={yearSort}
                  onChange={(e) => setYearSort(e.target.value as 'asc' | 'desc')}
                  className="w-full h-10 px-3 border border-slate-300 rounded-lg focus:border-teal-600 focus:ring-2 focus:ring-teal-100 outline-none bg-white dark:bg-slate-800 dark:border-slate-600 dark:text-slate-100"
                >
                  <option value="desc">Yeniden eskiye</option>
                  <option value="asc">Eskiden yeniye</option>
                </select>
              </div>
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1.5">&nbsp;</label>
                <Button variant="outline" className="w-full h-10" onClick={handleCsvDownload}>
                  <Download className="h-4 w-4 mr-1" />
                  CSV İndir
                </Button>
              </div>
            </div>
            <div className="overflow-x-auto border border-slate-200 rounded-lg">
              <table className="w-full text-xs min-w-[1120px]">
                <thead>
                  <tr className="bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                    <th className="p-2 text-left font-semibold sticky left-0 bg-slate-100 dark:bg-slate-800 z-10">
                      Yıl
                    </th>
                    {AYLAR.map((ay) => (
                      <th key={ay} className="p-2 text-right font-medium min-w-[80px]">
                        {ay}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filteredYears.map((y) => (
                    <tr key={y} className="border-t border-slate-100 hover:bg-slate-50/50">
                      <td className="p-2 text-left font-bold sticky left-0 bg-white dark:bg-slate-900 z-10 text-slate-700 dark:text-slate-200">
                        {y}
                      </td>
                      {(DATA[y] ?? []).map((v, m) => {
                        const isEmpty = v === 0;
                        const isSelected =
                          periodKey(y, m) === startPeriod || periodKey(y, m) === endPeriod;
                        return (
                          <td
                            key={m}
                            className={`p-2 text-right ${isEmpty ? 'text-slate-300' : isSelected ? 'bg-green-100 text-green-700 font-bold' : 'text-slate-700'} cursor-pointer hover:bg-slate-100`}
                            onClick={() => {
                              if (!startPeriod || endPeriod) {
                                setStartPeriod(periodKey(y, m));
                                setEndPeriod('');
                              } else {
                                setEndPeriod(periodKey(y, m));
                              }
                            }}
                          >
                            {isEmpty ? '—' : formatNumber(v, 2)}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <h2 className="text-base font-semibold mb-3">Hesaplama Bilgileri</h2>
            <div className="grid grid-cols-4 gap-2">
              {[
                { label: 'Endeks Değişimi', value: '(Bitiş / başlangıç − 1) × 100' },
                { label: 'Aylık Değişim', value: 'Son ayın önceki aya göre farkı' },
                { label: 'Yıllık Değişim', value: 'Aynı ayın önceki yıla göre farkı' },
                {
                  label: '12 Aylık Ortalama',
                  value: 'Son 12 ay ortalamasının önceki 12 aya oranı',
                },
              ].map((item, i) => (
                <div key={i} className="p-3 border border-slate-200 rounded-lg">
                  <span className="text-xs text-slate-500">{item.label}</span>
                  <strong className="block mt-1 text-sm">{item.value}</strong>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <p className="text-center text-xs text-slate-400 mt-5">
          Bu tablo çalışma ve hesaplama amacıyla hazırlanmıştır. Finansal raporlama veya resmî işlem
          öncesinde güncel TÜİK verileri ve ilgili BOBİ FRS / TMS 29 düzenlemeleriyle doğrulayın.
        </p>
      </div>
    </div>
  );
}
