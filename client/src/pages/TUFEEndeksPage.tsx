import { useState, useCallback } from 'react';
import { useSEO } from '@/hooks/useSEO';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Search, Download, Upload, Calculator, Trash2 } from 'lucide-react';

interface EndeksRow {
  yil: number;
  aylar: number[];
}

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
      DATA[y].forEach((v, m) => {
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

    const sv = getValue(sy, sm - 1);
    const ev = getValue(ey, em - 1);

    if (!sv || !ev) return;

    const amt = Number(amount) || 0;
    const coef = ev / sv;
    const change = (coef - 1) * 100;
    const updated = amt ? amt * coef : 0;
    const diff = amt ? updated - amt : 0;

    const startMonthName = AYLAR[sm - 1];
    const endMonthName = AYLAR[em - 1];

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
      rows.push([y.toString(), ...DATA[y].map((v) => (v === 0 ? '' : v.toString()))]);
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
    <div
      className="min-h-screen bg-slate-50"
      style={{
        fontFamily:
          'Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
      }}
    >
      <div className="bg-gradient-to-br from-slate-900 via-teal-900 to-slate-900 text-white">
        <div className="max-w-6xl mx-auto px-4 py-10">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
              <h1 className="text-3xl font-bold">BOBİ FRS ve TMS 29 TÜFE Endeksleri</h1>
              <p className="text-teal-200 mt-2">
                BOBİ FRS ve TMS 29 kapsamında genel fiyat endeksi olarak kullanılacak aylık TÜFE
                değerlerini inceleyin ve dönemler arası güncelleme hesaplayın.
              </p>
            </div>
            <span className="px-4 py-2 bg-teal-500/20 border border-teal-400/30 rounded-full text-teal-300 font-bold text-sm">
              BOBİ FRS · TMS 29
            </span>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 -mt-6">
        <Card className="shadow-lg border-0 mb-6">
          <CardContent className="p-6">
            <div className="bg-sky-50 border border-sky-200 rounded-xl p-4 mb-6">
              <p className="text-sm text-sky-700">
                <strong>Yıl–ay endeks tablosu ve dönem hesaplama</strong>
              </p>
              <p className="text-xs text-sky-600 mt-1">
                Tablo, BOBİ FRS ve TMS 29 kapsamında genel fiyat endeksi olarak kullanılacak TÜFE
                değerlerini içerir. 2026 Temmuz–Aralık değerleri henüz açıklanmadığı için boş
                bırakılmıştır.
              </p>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-6 gap-3 mb-6">
              <div className="p-3 border border-emerald-200 rounded-xl bg-emerald-50">
                <span className="text-xs text-emerald-600 font-medium">Son Endeks</span>
                <strong className="block text-lg font-bold text-emerald-700 mt-1">
                  {latestP ? formatNumber(latestP.value, 2) : '—'}
                </strong>
              </div>
              <div className="p-3 border border-sky-200 rounded-xl bg-sky-50">
                <span className="text-xs text-sky-600 font-medium">Son Dönem</span>
                <strong className="block text-lg font-bold text-sky-700 mt-1">
                  {latestP ? `${AYLAR[latestP.month]} ${latestP.year}` : '—'}
                </strong>
              </div>
              <div className="p-3 border border-slate-200 rounded-xl bg-white">
                <span className="text-xs text-slate-500 font-medium">Aylık Değişim</span>
                <strong className="block text-lg font-bold text-slate-700 mt-1">
                  {monthly != null ? pct(monthly) : '—'}
                </strong>
              </div>
              <div className="p-3 border border-amber-200 rounded-xl bg-amber-50">
                <span className="text-xs text-amber-600 font-medium">Yıllık Değişim</span>
                <strong className="block text-lg font-bold text-amber-700 mt-1">
                  {annual != null ? pct(annual) : '—'}
                </strong>
              </div>
              <div className="p-3 border border-slate-200 rounded-xl bg-white">
                <span className="text-xs text-slate-500 font-medium">12 Aylık Ortalama</span>
                <strong className="block text-lg font-bold text-slate-700 mt-1">
                  {avg12 != null ? pct(avg12) : '—'}
                </strong>
              </div>
              <div className="p-3 border border-slate-200 rounded-xl bg-white">
                <span className="text-xs text-slate-500 font-medium">Veri Kapsamı</span>
                <strong className="block text-lg font-bold text-slate-700 mt-1">
                  {Object.keys(DATA).length} yıl · {periods.length} değer
                </strong>
              </div>
            </div>

            <div className="border-t border-slate-200 pt-6 mb-6">
              <h2 className="text-base font-semibold text-slate-800 mb-1">
                Endeks Farkı ve Tutar Güncelleme
              </h2>
              <p className="text-sm text-slate-500 mb-4">
                Başlangıç ve bitiş dönemini seçerek katsayıyı ve güncellenmiş tutarı hesaplayın.
              </p>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-2">
                    Başlangıç Dönemi
                  </label>
                  <select
                    value={startPeriod}
                    onChange={(e) => setStartPeriod(e.target.value)}
                    className="w-full h-11 px-3 border border-slate-200 rounded-lg bg-white text-slate-800 focus:ring-2 focus:ring-teal-500 focus:border-teal-500 text-sm"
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
                  <label className="block text-xs font-bold text-slate-600 mb-2">
                    Bitiş Dönemi
                  </label>
                  <select
                    value={endPeriod}
                    onChange={(e) => setEndPeriod(e.target.value)}
                    className="w-full h-11 px-3 border border-slate-200 rounded-lg bg-white text-slate-800 focus:ring-2 focus:ring-teal-500 focus:border-teal-500 text-sm"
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
                  <label className="block text-xs font-bold text-slate-600 mb-2">
                    Güncellenecek Tutar
                  </label>
                  <Input
                    type="number"
                    min="0"
                    step=".01"
                    placeholder="İsteğe bağlı"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    className="h-11"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-2">
                    Veri İçe Aktarma
                  </label>
                  <Button variant="outline" className="w-full h-11 text-sm font-semibold">
                    <Upload className="h-4 w-4 mr-2" />
                    CSV Yükle
                  </Button>
                </div>
              </div>

              <div className="flex gap-3 mt-4">
                <Button
                  onClick={handleCalculate}
                  className="bg-teal-600 hover:bg-teal-700 text-white font-semibold"
                >
                  <Calculator className="h-4 w-4 mr-2" />
                  Hesapla
                </Button>
                <Button variant="outline" onClick={handleReset} className="font-semibold">
                  <Trash2 className="h-4 w-4 mr-2" />
                  Temizle
                </Button>
              </div>
            </div>

            {result && (
              <div className="border border-slate-200 rounded-xl overflow-hidden mb-6">
                <div className="bg-slate-50 border-b border-slate-200 px-6 py-4 flex justify-between items-center">
                  <div>
                    <h2 className="font-semibold text-slate-800">Endeks Güncelleme Sonucu</h2>
                    <p className="text-sm text-slate-500">{result.subtitle}</p>
                  </div>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-6 gap-3 p-4 bg-slate-50/50">
                  <div className="p-3 border border-sky-200 rounded-lg bg-sky-50">
                    <span className="text-xs text-sky-600 font-medium">Başlangıç Endeksi</span>
                    <strong className="block text-base font-bold text-sky-700 mt-1">
                      {formatNumber(result.startVal, 2)}
                    </strong>
                  </div>
                  <div className="p-3 border border-slate-200 rounded-lg bg-white">
                    <span className="text-xs text-slate-500 font-medium">Bitiş Endeksi</span>
                    <strong className="block text-base font-bold text-slate-700 mt-1">
                      {formatNumber(result.endVal, 2)}
                    </strong>
                  </div>
                  <div className="p-3 border border-emerald-200 rounded-lg bg-emerald-50">
                    <span className="text-xs text-emerald-600 font-medium">
                      Güncelleme Katsayısı
                    </span>
                    <strong className="block text-base font-bold text-emerald-700 mt-1">
                      {formatNumber(result.coef, 6)}
                    </strong>
                  </div>
                  <div className="p-3 border border-amber-200 rounded-lg bg-amber-50">
                    <span className="text-xs text-amber-600 font-medium">Toplam Artış</span>
                    <strong className="block text-base font-bold text-amber-700 mt-1">
                      {pct(result.change)}
                    </strong>
                  </div>
                  <div className="p-3 border border-emerald-200 rounded-lg bg-emerald-50">
                    <span className="text-xs text-emerald-600 font-medium">Güncellenmiş Tutar</span>
                    <strong className="block text-base font-bold text-emerald-700 mt-1">
                      {amount ? money(result.updated) : 'Tutar girilmedi'}
                    </strong>
                  </div>
                  <div className="p-3 border border-slate-200 rounded-lg bg-white">
                    <span className="text-xs text-slate-500 font-medium">Tutar Farkı</span>
                    <strong className="block text-base font-bold text-slate-700 mt-1">
                      {amount ? money(result.diff) : '—'}
                    </strong>
                  </div>
                </div>
                <div className="p-4">
                  <div className="p-3 border border-emerald-200 rounded-lg bg-emerald-50 mb-3">
                    <strong className="text-emerald-700">Endeks güncellemesi hesaplandı</strong>
                    <p className="text-sm text-slate-600 mt-1">
                      {formatNumber(result.startVal, 2)} başlangıç endeksi ile{' '}
                      {formatNumber(result.endVal, 2)} bitiş endeksi arasında {pct(result.change)}{' '}
                      artış ve {formatNumber(result.coef, 6)} katsayı oluştu.
                      {amount
                        ? ` ${money(Number(amount))} tutarın güncel karşılığı ${money(result.updated)} olur.`
                        : ''}
                    </p>
                  </div>
                  <div className="p-3 border border-violet-200 rounded-lg bg-violet-50">
                    <strong className="text-violet-700">Formül:</strong> Güncelleme katsayısı =
                    bitiş endeksi ÷ başlangıç endeksi. Güncel tutar = eski tutar × güncelleme
                    katsayısı.
                  </div>
                </div>
              </div>
            )}

            <div className="border-t border-slate-200 pt-6">
              <h2 className="text-base font-semibold text-slate-800 mb-1">
                BOBİ FRS / TMS 29 TÜFE Aylık Endeks Değerleri
              </h2>
              <p className="text-sm text-slate-500 mb-4">
                Tablodaki bir değere tıklayarak başlangıç ve bitiş dönemini hızlıca seçebilirsiniz.
              </p>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-2">
                    Başlangıç Yılı
                  </label>
                  <select
                    value={minYear}
                    onChange={(e) => setMinYear(e.target.value)}
                    className="w-full h-11 px-3 border border-slate-200 rounded-lg bg-white text-slate-800 focus:ring-2 focus:ring-teal-500 focus:border-teal-500 text-sm"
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
                  <label className="block text-xs font-bold text-slate-600 mb-2">Bitiş Yılı</label>
                  <select
                    value={maxYear}
                    onChange={(e) => setMaxYear(e.target.value)}
                    className="w-full h-11 px-3 border border-slate-200 rounded-lg bg-white text-slate-800 focus:ring-2 focus:ring-teal-500 focus:border-teal-500 text-sm"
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
                  <label className="block text-xs font-bold text-slate-600 mb-2">Yıl Sırası</label>
                  <select
                    value={yearSort}
                    onChange={(e) => setYearSort(e.target.value as 'asc' | 'desc')}
                    className="w-full h-11 px-3 border border-slate-200 rounded-lg bg-white text-slate-800 focus:ring-2 focus:ring-teal-500 focus:border-teal-500 text-sm"
                  >
                    <option value="desc">Yeniden eskiye</option>
                    <option value="asc">Eskiden yeniye</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-2">&nbsp;</label>
                  <Button
                    variant="outline"
                    onClick={handleCsvDownload}
                    className="w-full h-11 text-sm font-semibold"
                  >
                    <Download className="h-4 w-4 mr-2" />
                    CSV İndir
                  </Button>
                </div>
              </div>

              <div className="overflow-x-auto border border-slate-200 rounded-xl">
                <table className="w-full min-w-[1120px]">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200">
                      <th className="px-3 py-3 text-left text-xs font-semibold text-slate-500 uppercase sticky left-0 bg-slate-50 z-10 min-w-[70px]">
                        Yıl
                      </th>
                      {AYLAR.map((ay) => (
                        <th
                          key={ay}
                          className="px-3 py-3 text-right text-xs font-semibold text-slate-500 uppercase min-w-[80px]"
                        >
                          {ay}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {filteredYears.map((y) => (
                      <tr key={y} className="border-b border-slate-100 hover:bg-slate-50/50">
                        <td className="px-3 py-2.5 font-bold text-slate-800 sticky left-0 bg-white z-10">
                          {y}
                        </td>
                        {DATA[y].map((v, m) => {
                          const isEmpty = v === 0;
                          const isSelected =
                            periodKey(y, m) === startPeriod || periodKey(y, m) === endPeriod;
                          return (
                            <td
                              key={m}
                              className={`px-3 py-2.5 text-right text-sm font-medium ${isEmpty ? 'text-slate-300' : isSelected ? 'bg-emerald-100 text-emerald-700' : 'text-slate-700'}`}
                              onClick={() => {
                                if (!startPeriod || endPeriod) {
                                  setStartPeriod(periodKey(y, m));
                                  setEndPeriod('');
                                } else {
                                  setEndPeriod(periodKey(y, m));
                                }
                              }}
                              style={{ cursor: 'pointer' }}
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
            </div>
          </CardContent>
        </Card>

        <Card className="shadow-lg border-0 mb-6">
          <CardContent className="p-6">
            <h2 className="text-base font-semibold text-slate-800 mb-4">Hesaplama Bilgileri</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <div className="p-3 border border-slate-200 rounded-xl">
                <span className="text-xs text-slate-500">Endeks Değişimi</span>
                <strong className="block text-sm font-semibold text-slate-700 mt-1">
                  (Bitiş / başlangıç − 1) × 100
                </strong>
              </div>
              <div className="p-3 border border-slate-200 rounded-xl">
                <span className="text-xs text-slate-500">Aylık Değişim</span>
                <strong className="block text-sm font-semibold text-slate-700 mt-1">
                  Son ayın önceki aya göre farkı
                </strong>
              </div>
              <div className="p-3 border border-slate-200 rounded-xl">
                <span className="text-xs text-slate-500">Yıllık Değişim</span>
                <strong className="block text-sm font-semibold text-slate-700 mt-1">
                  Aynı ayın önceki yıla göre farkı
                </strong>
              </div>
              <div className="p-3 border border-slate-200 rounded-xl">
                <span className="text-xs text-slate-500">12 Aylık Ortalama</span>
                <strong className="block text-sm font-semibold text-slate-700 mt-1">
                  Son 12 ay ortalamasının önceki 12 aya oranı
                </strong>
              </div>
            </div>
          </CardContent>
        </Card>

        <p className="text-center text-sm text-slate-500 mb-8">
          Bu tablo çalışma ve hesaplama amacıyla hazırlanmıştır. Finansal raporlama veya resmî işlem
          öncesinde güncel TÜİK verileri ve ilgili BOBİ FRS / TMS 29 düzenlemeleriyle doğrulayın.
        </p>
      </div>
    </div>
  );
}
