import { useState, useMemo, useCallback, useEffect, useRef } from 'react';
import { useSEO } from '@/hooks/useSEO';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Download, Copy, Printer } from 'lucide-react';

const DATA: Record<number, (number | null)[]> = {
  2026: [4910.53, 5029.76, 5145.36, 5308.46, 5454.58, 5552.52, null, null, null, null, null, null],
  2025: [
    3861.33, 3943.01, 4017.3, 4128.19, 4230.69, 4334.94, 4409.73, 4518.89, 4632.89, 4708.2, 4747.63,
    4783.04,
  ],
  2024: [
    3035.59, 3149.03, 3252.79, 3369.98, 3435.96, 3483.25, 3550.88, 3610.51, 3659.84, 3707.1,
    3731.43, 3746.52,
  ],
  2023: [
    2105.17, 2138.04, 2147.44, 2164.94, 2179.02, 2320.72, 2511.75, 2659.6, 2749.98, 2803.29,
    2882.04, 2915.02,
  ],
  2022: [
    1129.03, 1210.6, 1321.9, 1423.27, 1548.01, 1652.75, 1738.21, 1780.05, 1865.09, 2011.13, 2026.08,
    2021.19,
  ],
  2021: [
    583.38, 590.52, 614.93, 641.63, 666.79, 693.54, 710.61, 730.28, 741.58, 780.45, 858.43, 1022.25,
  ],
  2020: [
    462.42, 464.64, 468.69, 474.69, 482.02, 485.37, 490.33, 501.85, 515.13, 533.44, 555.18, 568.27,
  ],
  2019: [
    424.86, 425.26, 431.98, 444.85, 456.74, 457.16, 452.63, 449.96, 450.55, 451.31, 450.97, 454.08,
  ],
  2018: [
    319.6, 328.17, 333.21, 341.88, 354.85, 365.6, 372.06, 396.62, 439.78, 443.78, 432.55, 422.94,
  ],
  2017: [
    284.99, 288.59, 291.58, 293.79, 295.31, 295.52, 297.65, 300.18, 300.9, 306.04, 312.21, 316.48,
  ],
  2016: [
    250.67, 250.16, 251.17, 252.47, 256.21, 257.27, 257.81, 258.01, 258.77, 260.94, 266.16, 274.09,
  ],
  2015: [
    236.61, 239.46, 241.97, 245.42, 248.15, 248.78, 247.99, 250.43, 254.25, 253.74, 250.13, 249.31,
  ],
  2014: [
    229.1, 232.27, 233.98, 234.18, 232.96, 233.09, 234.79, 235.78, 237.79, 239.97, 237.65, 235.84,
  ],
  2013: [
    206.91, 206.65, 208.33, 207.27, 209.34, 212.39, 214.5, 214.59, 216.48, 217.97, 219.31, 221.74,
  ],
  2012: [
    203.1, 202.91, 203.64, 203.81, 204.89, 201.83, 201.2, 201.71, 203.79, 204.15, 207.54, 207.29,
  ],
  2011: [
    182.75, 185.9, 188.17, 189.32, 189.61, 189.62, 189.57, 192.91, 195.89, 199.03, 200.32, 202.33,
  ],
  2010: [
    164.94, 167.68, 170.94, 174.96, 172.95, 172.08, 171.81, 173.79, 174.67, 176.78, 176.23, 178.54,
  ],
  2009: [
    155.16, 156.97, 157.43, 158.45, 158.37, 159.86, 158.74, 159.4, 160.38, 160.84, 162.92, 163.98,
  ],
  2008: [
    143.8, 147.48, 152.16, 159.0, 162.37, 162.9, 164.93, 161.07, 159.63, 160.54, 160.49, 154.8,
  ],
  2007: [
    135.09, 136.37, 137.7, 138.8, 139.34, 139.19, 139.28, 140.47, 141.9, 141.71, 142.98, 143.19,
  ],
  2006: [
    123.51, 123.83, 124.14, 126.54, 130.05, 135.28, 136.45, 135.43, 135.11, 135.82, 137.39, 138.83,
  ],
};

const ESTIMATED: string[] = [];
const MONTHS = [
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

interface Period {
  year: number;
  month: number;
  value: number;
  key: string;
  estimated: boolean;
}

function periodKey(y: number, m: number) {
  return `${y}-${String(m + 1).padStart(2, '0')}`;
}

function getValue(y: number, m: number): number | null {
  const row = DATA[y];
  return row && row[m] != null ? Number(row[m]) : null;
}

function allPeriods(): Period[] {
  const out: Period[] = [];
  Object.keys(DATA)
    .map(Number)
    .sort((a, b) => a - b)
    .forEach((y) => {
      (DATA[y] ?? []).forEach((v, m) => {
        if (v != null)
          out.push({
            year: y,
            month: m,
            value: Number(v),
            key: periodKey(y, m),
            estimated: ESTIMATED.includes(periodKey(y, m)),
          });
      });
    });
  return out;
}

function previousPeriod(y: number, m: number) {
  return m === 0 ? { year: y - 1, month: 11 } : { year: y, month: m - 1 };
}

function latest(): Period | null {
  const a = allPeriods();
  return a[a.length - 1] || null;
}

function monthlyChange(p: Period): number | null {
  const prev = previousPeriod(p.year, p.month);
  const v = getValue(prev.year, prev.month);
  return v == null ? null : (p.value / v - 1) * 100;
}

function annualChange(p: Period): number | null {
  const v = getValue(p.year - 1, p.month);
  return v == null ? null : (p.value / v - 1) * 100;
}

function avg12Change(p: Period): number | null {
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

function fmt(v: number | null, d?: number): string {
  if (v == null) return '—';
  return new Intl.NumberFormat('tr-TR', {
    minimumFractionDigits: d == null ? 2 : d,
    maximumFractionDigits: d == null ? 2 : d,
  }).format(v);
}

function money(v: number): string {
  return (
    new Intl.NumberFormat('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(
      v,
    ) + ' TL'
  );
}

function pct(v: number): string {
  return (
    '%' +
    new Intl.NumberFormat('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 4 }).format(v)
  );
}

export default function YIFEndeksPage() {
  const [startKey, setStartKey] = useState('');
  const [endKey, setEndKey] = useState('');
  const [amount, setAmount] = useState('');
  const [minYear, setMinYear] = useState(0);
  const [maxYear, setMaxYear] = useState(9999);
  const [yearSort, setYearSort] = useState<'asc' | 'desc'>('desc');
  const [showResult, setShowResult] = useState(false);
  const [error, setError] = useState('');
  const [importStatus, setImportStatus] = useState(
    'Excel dosyasını CSV olarak kaydedip yükleyebilirsiniz.',
  );
  const fileRef = useRef<HTMLInputElement>(null);

  const [resultData, setResultData] = useState<{
    sv: number;
    ev: number;
    coef: number;
    change: number;
    updated: number;
    diff: number;
    subtitle: string;
    approximate: boolean;
  } | null>(null);

  useSEO({
    title: 'Yİ-ÜFE Endeksleri ve Tutar Güncelleme | FinancialCalcPro',
    description:
      'Yurt İçi Üretici Fiyat Endeksi aylık değerlerini inceleyin ve iki dönem arasında güncelleme katsayısı hesaplayın.',
    keywords: ['Yİ-ÜFE', 'Yurt İçi Üretici Fiyat Endeksi', 'endeks', 'güncelleme', 'TÜİK'],
  });

  const periods = useMemo(() => allPeriods(), []);

  const latestP = useMemo(() => latest(), []);

  const filteredYears = useMemo(() => {
    return Object.keys(DATA)
      .map(Number)
      .filter((y) => y >= minYear && y <= maxYear)
      .sort((a, b) => (yearSort === 'asc' ? a - b : b - a));
  }, [minYear, maxYear, yearSort]);

  const stats = useMemo(() => {
    if (!latestP)
      return { latestIndex: '—', latestPeriod: '—', monthly: '—', annual: '—', avg12: '—' };
    return {
      latestIndex: fmt(latestP.value, 2),
      latestPeriod: `${MONTHS[latestP.month]} ${latestP.year}`,
      monthly: monthlyChange(latestP) == null ? '—' : pct(monthlyChange(latestP)!),
      annual: annualChange(latestP) == null ? '—' : pct(annualChange(latestP)!),
      avg12: avg12Change(latestP) == null ? '—' : pct(avg12Change(latestP)!),
    };
  }, [latestP]);

  const handleCalc = useCallback(() => {
    setError('');
    if (!startKey) {
      setError('Başlangıç dönemini seçiniz.');
      return;
    }
    if (!endKey) {
      setError('Bitiş dönemini seçiniz.');
      return;
    }
    const [sy, sm] = startKey.split('-').map(Number);
    const [ey, em] = endKey.split('-').map(Number);
    const sv = getValue(sy!, sm! - 1);
    const ev = getValue(ey!, em! - 1);
    if (sv == null || ev == null) {
      setError('Seçilen dönemlerden biri veya her ikisi için endeks bulunamadı.');
      return;
    }
    if (sy! * 12 + sm! - 1 >= ey! * 12 + em! - 1) {
      setError('Bitiş dönemi başlangıçtan sonra olmalıdır.');
      return;
    }
    const amt = Number(amount) || 0;
    const coef = ev / sv;
    const change = (coef - 1) * 100;
    const updated = amt ? amt * coef : 0;
    const diff = amt ? updated - amt : 0;
    const approximate = ESTIMATED.includes(startKey) || ESTIMATED.includes(endKey);
    setResultData({
      sv,
      ev,
      coef,
      change,
      updated,
      diff,
      subtitle: `${MONTHS[sm! - 1]} ${sy} → ${MONTHS[em! - 1]} ${ey}`,
      approximate,
    });
    setShowResult(true);
  }, [startKey, endKey, amount]);

  const handleReset = useCallback(() => {
    setStartKey('');
    setEndKey('');
    setAmount('');
    setShowResult(false);
    setError('');
  }, []);

  const handleCellClick = useCallback(
    (key: string) => {
      if (!startKey || endKey) {
        setStartKey(key);
        setEndKey('');
      } else {
        setEndKey(key);
      }
    },
    [startKey, endKey],
  );

  const handleCsvDownload = useCallback(() => {
    const rows = [['Yıl', ...MONTHS]];
    filteredYears.forEach((y) => {
      rows.push([y.toString(), ...(DATA[y] ?? []).map((v) => (v == null ? '' : v.toString()))]);
    });
    const csv = rows
      .map((r) => r.map((x) => `"${String(x).replace(/"/g, '""')}"`).join(';'))
      .join('\r\n');
    const blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'yif_ufe_endeksleri.csv';
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 500);
  }, [filteredYears]);

  const handleCopy = useCallback(() => {
    if (!resultData) return;
    const text = `${resultData.subtitle}\nKatsayı: ${fmt(resultData.coef, 6)}\nArtış: ${pct(resultData.change)}\nGüncellenmiş tutar: ${amount ? money(resultData.updated) : 'Tutar girilmedi'}`;
    navigator.clipboard.writeText(text);
  }, [resultData, amount]);

  const handleImport = useCallback(async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    const lines = text
      .replace(/\r/g, '')
      .split('\n')
      .filter((x) => x.trim());
    const firstLine = lines[0] ?? '';
    const delim = firstLine.split(';').length >= firstLine.split(',').length ? ';' : ',';
    const rows = lines.map((l) => l.split(delim).map((x) => x.trim().replace(/^"|"$/g, '')));
    rows.shift();
    let count = 0;
    rows.forEach((r) => {
      const y = Number(r[0]);
      if (!y) return;
      const vals: (number | null)[] = [];
      for (let i = 1; i <= 12; i++) {
        const raw = (r[i] || '').replace(/\./g, '').replace(',', '.');
        const n = Number(raw);
        vals.push(raw !== '' && isFinite(n) ? n : null);
      }
      DATA[y] = vals;
      count++;
    });
    setImportStatus(`${count} yıl CSV dosyasından içe aktarıldı.`);
    if (fileRef.current) fileRef.current.value = '';
  }, []);

  useEffect(() => {
    const years = Object.keys(DATA).map(Number);
    setMinYear(Math.min(...years));
    setMaxYear(Math.max(...years));
  }, []);

  const selectedClass = (y: number, m: number) => {
    const k = periodKey(y, m);
    if (k === startKey || k === endKey) return 'bg-green-100 text-green-700 font-bold';
    return '';
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      <div className="container mx-auto px-4 py-8 max-w-7xl">
        <div className="flex justify-between items-start gap-4 mb-6">
          <div>
            <h1
              className="text-3xl font-bold text-slate-800 dark:text-slate-100"
              style={{ letterSpacing: '-0.025em' }}
            >
              Yİ-ÜFE Endeksleri ve Tutar Güncelleme
            </h1>
            <p className="text-slate-500 mt-2">
              Yurt İçi Üretici Fiyat Endeksi aylık değerlerini inceleyin ve iki dönem arasında
              güncelleme katsayısı hesaplayın.
            </p>
          </div>
          <span className="px-3 py-1 border border-green-200 rounded-full bg-green-50 text-green-700 text-xs font-bold whitespace-nowrap">
            Yİ-ÜFE · 2003=100
          </span>
        </div>

        <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 mb-5">
          <strong className="text-blue-700">Yıl–ay endeks tablosu ve dönem hesaplama</strong>
          <p className="text-slate-500 text-xs mt-1">
            Referanstaki yıllık satır ve aylık sütun düzeni korunmuştur. Güncel tabloda 2006–2026
            dönemleri yer alır.
          </p>
        </div>

        <div className="grid grid-cols-6 gap-2 mb-5">
          {[
            {
              label: 'Son Endeks',
              value: stats.latestIndex,
              color: 'border-green-200 bg-green-50 text-green-700',
            },
            {
              label: 'Son Dönem',
              value: stats.latestPeriod,
              color: 'border-blue-200 bg-blue-50 text-blue-700',
            },
            { label: 'Aylık Değişim', value: stats.monthly, color: 'border-slate-200' },
            {
              label: 'Yıllık Değişim',
              value: stats.annual,
              color: 'border-amber-200 bg-amber-50 text-amber-700',
            },
            { label: '12 Aylık Ortalama', value: stats.avg12, color: 'border-slate-200' },
            {
              label: 'Veri Kapsamı',
              value: `${filteredYears.length} yıl · ${periods.length} değer`,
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
            <div className="grid grid-cols-4 gap-3 mb-4">
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1.5">
                  Başlangıç Dönemi
                </label>
                <select
                  value={startKey}
                  onChange={(e) => setStartKey(e.target.value)}
                  className="w-full h-10 px-3 border border-slate-300 rounded-lg focus:border-teal-600 focus:ring-2 focus:ring-teal-100 outline-none bg-white dark:bg-slate-800 dark:border-slate-600 dark:text-slate-100"
                >
                  <option value="">Dönem seçiniz</option>
                  {periods.map((p) => (
                    <option key={p.key} value={p.key}>
                      {MONTHS[p.month]} {p.year} — {fmt(p.value, 2)}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1.5">
                  Bitiş Dönemi
                </label>
                <select
                  value={endKey}
                  onChange={(e) => setEndKey(e.target.value)}
                  className="w-full h-10 px-3 border border-slate-300 rounded-lg focus:border-teal-600 focus:ring-2 focus:ring-teal-100 outline-none bg-white dark:bg-slate-800 dark:border-slate-600 dark:text-slate-100"
                >
                  <option value="">Dönem seçiniz</option>
                  {periods.map((p) => (
                    <option key={p.key} value={p.key}>
                      {MONTHS[p.month]} {p.year} — {fmt(p.value, 2)}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1.5">
                  Güncellenecek Tutar
                </label>
                <input
                  type="number"
                  min="0"
                  step=".01"
                  placeholder="İsteğe bağlı"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="w-full h-10 px-3 border border-slate-300 rounded-lg focus:border-teal-600 focus:ring-2 focus:ring-teal-100 outline-none bg-white dark:bg-slate-800 dark:border-slate-600 dark:text-slate-100 dark:placeholder-slate-400"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1.5">
                  Veri İçe Aktarma
                </label>
                <Button
                  variant="outline"
                  className="w-full"
                  onClick={() => fileRef.current?.click()}
                >
                  CSV Yükle
                </Button>
                <input
                  ref={fileRef}
                  type="file"
                  accept=".csv,.txt"
                  className="hidden"
                  onChange={handleImport}
                />
                <p className="text-xs text-slate-400 mt-1">{importStatus}</p>
              </div>
            </div>
            <div className="flex gap-2 flex-wrap">
              <Button className="bg-teal-600 hover:bg-teal-700 text-white" onClick={handleCalc}>
                Hesapla
              </Button>
              <Button variant="outline" onClick={handleReset}>
                Temizle
              </Button>
            </div>
            {error && (
              <div className="mt-3 p-3 border border-red-200 rounded-lg bg-red-50 text-red-700 text-xs">
                {error}
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="mb-5">
          <CardContent className="p-6">
            <h2 className="text-base font-semibold mb-1">Yİ-ÜFE Aylık Endeks Değerleri</h2>
            <p className="text-xs text-slate-500 mb-4">
              Tablodaki bir değere tıklayarak başlangıç ve bitiş dönemini hızlıca seçebilirsiniz.
            </p>
            <div className="grid grid-cols-4 gap-2 mb-4">
              <div>
                <label className="text-xs text-slate-500 block mb-1">Başlangıç Yılı</label>
                <select
                  value={minYear}
                  onChange={(e) => setMinYear(Number(e.target.value))}
                  className="w-full h-10 px-3 border border-slate-300 rounded-lg outline-none bg-white dark:bg-slate-800 dark:border-slate-600 dark:text-slate-100"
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
                <label className="text-xs text-slate-500 block mb-1">Bitiş Yılı</label>
                <select
                  value={maxYear}
                  onChange={(e) => setMaxYear(Number(e.target.value))}
                  className="w-full h-10 px-3 border border-slate-300 rounded-lg outline-none bg-white dark:bg-slate-800 dark:border-slate-600 dark:text-slate-100"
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
                <label className="text-xs text-slate-500 block mb-1">Yıl Sırası</label>
                <select
                  value={yearSort}
                  onChange={(e) => setYearSort(e.target.value as 'asc' | 'desc')}
                  className="w-full h-10 px-3 border border-slate-300 rounded-lg outline-none bg-white dark:bg-slate-800 dark:border-slate-600 dark:text-slate-100"
                >
                  <option value="desc">Yeniden eskiye</option>
                  <option value="asc">Eskiden yeniye</option>
                </select>
              </div>
              <div>
                <label className="text-xs text-slate-500 block mb-1">&nbsp;</label>
                <Button variant="outline" className="w-full" onClick={handleCsvDownload}>
                  <Download className="w-3.5 h-3.5 mr-1.5" />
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
                    {MONTHS.map((m) => (
                      <th key={m} className="p-2 text-right font-medium min-w-[80px]">
                        {m}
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
                      {MONTHS.map((_, m) => {
                        const v = getValue(y, m);
                        const k = periodKey(y, m);
                        const cls = selectedClass(y, m);
                        if (v == null)
                          return (
                            <td key={m} className="p-2 text-right text-slate-300">
                              —
                            </td>
                          );
                        return (
                          <td
                            key={m}
                            className={`p-2 text-right ${cls} cursor-pointer hover:bg-slate-100`}
                            onClick={() => handleCellClick(k)}
                          >
                            {fmt(v, 2)}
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

        {showResult && resultData && (
          <Card className="mb-5">
            <div className="p-5 border-b border-slate-100 flex justify-between items-start gap-3 flex-wrap">
              <div>
                <h2 className="text-lg font-semibold">Endeks Güncelleme Sonucu</h2>
                <p className="text-xs text-slate-500 mt-1">{resultData.subtitle}</p>
              </div>
              <div className="flex gap-2 flex-wrap">
                <Button size="sm" variant="outline" onClick={handleCopy}>
                  <Copy className="w-3.5 h-3.5 mr-1" />
                  Özeti Kopyala
                </Button>
                <Button size="sm" variant="outline" onClick={() => window.print()}>
                  <Printer className="w-3.5 h-3.5 mr-1" />
                  Yazdır / PDF
                </Button>
              </div>
            </div>
            <div className="grid grid-cols-6 gap-2 p-5 border-b border-slate-100 bg-slate-50/50">
              {[
                {
                  label: 'Başlangıç Endeksi',
                  value: fmt(resultData.sv, 2),
                  color: 'border-blue-200 bg-blue-50 text-blue-700',
                },
                { label: 'Bitiş Endeksi', value: fmt(resultData.ev, 2), color: 'border-slate-200' },
                {
                  label: 'Güncelleme Katsayısı',
                  value: fmt(resultData.coef, 6),
                  color: 'border-green-200 bg-green-50 text-green-700',
                },
                {
                  label: 'Toplam Artış',
                  value: pct(resultData.change),
                  color: 'border-amber-200 bg-amber-50 text-amber-700',
                },
                {
                  label: 'Güncellenmiş Tutar',
                  value: amount ? money(resultData.updated) : 'Tutar girilmedi',
                  color: 'border-green-200 bg-green-50 text-green-700',
                },
                {
                  label: 'Tutar Farkı',
                  value: amount ? money(resultData.diff) : '—',
                  color: 'border-slate-200',
                },
              ].map((s, i) => (
                <div key={i} className={`p-3 border rounded-lg ${s.color}`}>
                  <span className="text-xs text-slate-500">{s.label}</span>
                  <strong className="block mt-1 text-sm">{s.value}</strong>
                </div>
              ))}
            </div>
            <CardContent className="p-5">
              <div className="p-3 border border-green-200 rounded-lg bg-green-50 mb-3">
                <strong className="text-green-700 text-sm">
                  {resultData.approximate
                    ? 'Yaklaşık endeks içeren hesaplama'
                    : 'Endeks güncellemesi hesaplandı'}
                </strong>
                <p className="text-xs text-slate-500 mt-1">
                  {fmt(resultData.sv, 2)} başlangıç endeksi ile {fmt(resultData.ev, 2)} bitiş
                  endeksi arasında {pct(resultData.change)} artış ve {fmt(resultData.coef, 6)}{' '}
                  katsayı oluştu.
                  {amount
                    ? ` ${money(Number(amount))} tutarın güncel karşılığı ${money(resultData.updated)} olur.`
                    : ''}
                </p>
              </div>
              <div className="p-3 border border-purple-200 rounded-lg bg-purple-50 text-xs text-slate-600">
                <strong className="text-purple-700">Formül:</strong> Güncelleme katsayısı = bitiş
                endeksi ÷ başlangıç endeksi. Güncel tutar = eski tutar × güncelleme katsayısı.
              </div>
            </CardContent>
          </Card>
        )}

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
          Endeks değerleri bilgilendirme ve çalışma amacıyla sunulur. Resmî işlem öncesinde
          TÜİK/EVDS ve ilgili mevzuat kaynağıyla doğrulayın.
        </p>
      </div>
    </div>
  );
}
