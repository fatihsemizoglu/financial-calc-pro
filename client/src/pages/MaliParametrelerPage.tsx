import { useState, useMemo, useCallback } from 'react';
import { useSEO } from '@/hooks/useSEO';
import {
  Search,
  Copy,
  FileText,
  Printer,
  Download,
  Filter,
  Grid3X3,
  Table2,
  CheckCircle,
} from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';

interface MaliParametre {
  category: string;
  name: string;
  date: string;
  value: number;
  display: string;
  unit: string;
  type: 'amount' | 'percent';
}

const DATA: MaliParametre[] = [
  {
    category: 'Binek Araç Giderleri',
    name: 'Amortisman İndirimi (2. El / Vergiler Dahil)',
    date: '01.01.2026',
    value: 2600000,
    display: '2.600.000 TL',
    unit: 'TL',
    type: 'amount',
  },
  {
    category: 'Binek Araç Giderleri',
    name: 'Amortisman İndirimi (Vergiler Hariç)',
    date: '01.01.2026',
    value: 1380000,
    display: '1.380.000 TL',
    unit: 'TL',
    type: 'amount',
  },
  {
    category: 'Binek Araç Giderleri',
    name: 'Aylık Kiralama Gider Üst Sınırı',
    date: '01.01.2026',
    value: 46000,
    display: '46.000 TL/Ay',
    unit: 'TL/Ay',
    type: 'amount',
  },
  {
    category: 'Binek Araç Giderleri',
    name: 'Binek Araç ÖTV+KDV Gider Sınırı',
    date: '01.01.2026',
    value: 1200000,
    display: '1.200.000 TL',
    unit: 'TL',
    type: 'amount',
  },
  {
    category: 'Belge & Tahsilat',
    name: 'Nakit Tahsilat/Ödeme Sınırı',
    date: '01.01.2026',
    value: 30000,
    display: '30.000 TL',
    unit: 'TL',
    type: 'amount',
  },
  {
    category: 'Belge & Tahsilat',
    name: 'ÖKC Fiş Kesme Sınırı',
    date: '01.01.2026',
    value: 12000,
    display: '12.000 TL',
    unit: 'TL',
    type: 'amount',
  },
  {
    category: 'Belge & Tahsilat',
    name: 'ÖKC Fiş Kesme Sınırı (Kuyumcu)',
    date: '01.01.2026',
    value: 36000,
    display: '36.000 TL',
    unit: 'TL',
    type: 'amount',
  },
  {
    category: 'Belge & Tahsilat',
    name: 'Tevkifatlı Fatura Düzenleme Sınırı',
    date: '01.01.2026',
    value: 12000,
    display: '12.000 TL',
    unit: 'TL',
    type: 'amount',
  },
  {
    category: 'Diğer',
    name: 'Yeniden Değerleme Oranı',
    date: '01.11.2025',
    value: 25.49,
    display: '%25,49',
    unit: '%',
    type: 'percent',
  },
  {
    category: 'Gider & İstisnalar',
    name: 'Demirbaş Gider Yazma Sınırı',
    date: '01.01.2026',
    value: 12000,
    display: '12.000 TL',
    unit: 'TL',
    type: 'amount',
  },
  {
    category: 'Gider & İstisnalar',
    name: 'Şüpheli Alacak Gider Yazma Sınırı',
    date: '01.01.2026',
    value: 25000,
    display: '25.000 TL',
    unit: 'TL',
    type: 'amount',
  },
  {
    category: 'Gider & İstisnalar',
    name: 'Vergiden Müstesna Günlük Yemek',
    date: '01.01.2026',
    value: 300,
    display: '300 TL/Gün',
    unit: 'TL/Gün',
    type: 'amount',
  },
  {
    category: 'Gider & İstisnalar',
    name: 'Vergiden Müstesna Günlük Yol',
    date: '01.01.2026',
    value: 158,
    display: '158 TL/Gün',
    unit: 'TL/Gün',
    type: 'amount',
  },
  {
    category: 'Kira & Kazanç İstisnaları',
    name: 'Arızi Kazanç İstisnası',
    date: '01.01.2026',
    value: 350000,
    display: '350.000 TL/Yıl',
    unit: 'TL/Yıl',
    type: 'amount',
  },
  {
    category: 'Kira & Kazanç İstisnaları',
    name: 'Değer Artış Kazancı İstisnası',
    date: '01.01.2026',
    value: 150000,
    display: '150.000 TL/Yıl',
    unit: 'TL/Yıl',
    type: 'amount',
  },
  {
    category: 'Kira & Kazanç İstisnaları',
    name: 'Genç Girişimci Kazanç İstisnası',
    date: '01.01.2026',
    value: 400000,
    display: '400.000 TL/Yıl',
    unit: 'TL/Yıl',
    type: 'amount',
  },
  {
    category: 'Kira & Kazanç İstisnaları',
    name: 'İşyeri Kira Geliri Beyan Sınırı',
    date: '01.01.2026',
    value: 400000,
    display: '400.000 TL/Yıl',
    unit: 'TL/Yıl',
    type: 'amount',
  },
  {
    category: 'Kira & Kazanç İstisnaları',
    name: 'Mesken Kira Geliri İstisnası',
    date: '01.01.2026',
    value: 58000,
    display: '58.000 TL/Yıl',
    unit: 'TL/Yıl',
    type: 'amount',
  },
  {
    category: 'SGK',
    name: 'SGK İşçi Primi Oranı',
    date: '01.01.2026',
    value: 14,
    display: '%14',
    unit: '%',
    type: 'percent',
  },
  {
    category: 'SGK',
    name: 'SGK İşveren Primi Oranı',
    date: '01.01.2026',
    value: 20.5,
    display: '%20,5',
    unit: '%',
    type: 'percent',
  },
  {
    category: 'SGK',
    name: 'SGK Primine Esas Taban',
    date: '01.01.2026',
    value: 33030,
    display: '33.030,00 TL/Ay',
    unit: 'TL/Ay',
    type: 'amount',
  },
  {
    category: 'SGK',
    name: 'SGK Primine Esas Tavan',
    date: '01.01.2026',
    value: 297270,
    display: '297.270,00 TL/Ay',
    unit: 'TL/Ay',
    type: 'amount',
  },
  {
    category: 'SGK',
    name: 'SGK Taban Ücreti',
    date: '01.01.2026',
    value: 33030,
    display: '33.030,00 TL/Ay',
    unit: 'TL/Ay',
    type: 'amount',
  },
  {
    category: 'SGK',
    name: 'SGK Tavan Ücreti',
    date: '01.01.2026',
    value: 297270,
    display: '297.270,00 TL/Ay',
    unit: 'TL/Ay',
    type: 'amount',
  },
  {
    category: 'Şirket Sınırları',
    name: 'A.Ş. Avukat Bulundurma Sınırı',
    date: '01.01.2026',
    value: 1250000,
    display: '1.250.000 TL',
    unit: 'TL',
    type: 'amount',
  },
  {
    category: 'Şirket Sınırları',
    name: 'Anonim Şirket Asgari Sermaye',
    date: '01.01.2026',
    value: 250000,
    display: '250.000 TL',
    unit: 'TL',
    type: 'amount',
  },
  {
    category: 'Şirket Sınırları',
    name: 'Limited Şirket Asgari Sermaye',
    date: '01.01.2026',
    value: 50000,
    display: '50.000 TL',
    unit: 'TL',
    type: 'amount',
  },
  {
    category: 'Ücret & Tazminat',
    name: 'Asgari Ücret (Brüt)',
    date: '01.01.2026',
    value: 33030,
    display: '33.030,00 TL/Ay',
    unit: 'TL/Ay',
    type: 'amount',
  },
  {
    category: 'Ücret & Tazminat',
    name: 'Asgari Ücret (Net)',
    date: '01.01.2026',
    value: 28075.5,
    display: '28.075,50 TL/Ay',
    unit: 'TL/Ay',
    type: 'amount',
  },
  {
    category: 'Ücret & Tazminat',
    name: 'Kıdem Tazminatı Tavanı',
    date: '01.01.2026',
    value: 64948.77,
    display: '64.948,77 TL',
    unit: 'TL',
    type: 'amount',
  },
  {
    category: 'Vergi',
    name: 'GV 1. Dilim (0 - 190.000 TL)',
    date: '01.01.2026',
    value: 15,
    display: '%15',
    unit: '%',
    type: 'percent',
  },
  {
    category: 'Vergi',
    name: 'GV 2. Dilim (190.001 - 400.000 TL)',
    date: '01.01.2026',
    value: 20,
    display: '%20',
    unit: '%',
    type: 'percent',
  },
  {
    category: 'Vergi',
    name: 'GV 3. Dilim (400.001 - 1.000.000 TL)',
    date: '01.01.2026',
    value: 27,
    display: '%27',
    unit: '%',
    type: 'percent',
  },
  {
    category: 'Vergi',
    name: 'GV 4. Dilim (1.000.001 - 5.300.000 TL)',
    date: '01.01.2026',
    value: 35,
    display: '%35',
    unit: '%',
    type: 'percent',
  },
  {
    category: 'Vergi',
    name: 'GV 5. Dilim (5.300.000 TL üzeri)',
    date: '01.01.2026',
    value: 40,
    display: '%40',
    unit: '%',
    type: 'percent',
  },
  {
    category: 'Vergi',
    name: 'KDV Genel Oranı',
    date: '01.01.2026',
    value: 20,
    display: '%20',
    unit: '%',
    type: 'percent',
  },
  {
    category: 'Vergi',
    name: 'Kurumlar Vergisi Oranı',
    date: '01.01.2026',
    value: 25,
    display: '%25',
    unit: '%',
    type: 'percent',
  },
];

const CATEGORY_ORDER = [
  'Binek Araç Giderleri',
  'Belge & Tahsilat',
  'Diğer',
  'Gider & İstisnalar',
  'Kira & Kazanç İstisnaları',
  'SGK',
  'Şirket Sınırları',
  'Ücret & Tazminat',
  'Vergi',
];

const CATEGORY_COLORS: Record<string, string> = {
  'Binek Araç Giderleri': 'bg-teal-100 text-teal-700',
  'Belge & Tahsilat': 'bg-sky-100 text-sky-700',
  Diğer: 'bg-slate-100 text-slate-600',
  'Gider & İstisnalar': 'bg-emerald-100 text-emerald-700',
  'Kira & Kazanç İstisnaları': 'bg-amber-100 text-amber-700',
  SGK: 'bg-violet-100 text-violet-700',
  'Şirket Sınırları': 'bg-orange-100 text-orange-700',
  'Ücret & Tazminat': 'bg-rose-100 text-rose-700',
  Vergi: 'bg-blue-100 text-blue-700',
};

export default function MaliParametrelerPage() {
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<'all' | 'amount' | 'percent'>('all');
  const [sort, setSort] = useState<'category' | 'name' | 'valueDesc' | 'valueAsc'>('category');
  const [view, setView] = useState<'cards' | 'table'>('cards');
  const [activeCategory, setActiveCategory] = useState('Tümü');
  const [checkParam, setCheckParam] = useState('');
  const [checkAmount, setCheckAmount] = useState('');
  const [checkResult, setCheckResult] = useState<{
    type: 'ok' | 'warn' | 'danger';
    title: string;
    message: string;
  } | null>(null);

  useSEO({
    title: '2026 Güncel Mali Parametreler | FinancialCalcPro',
    description: 'Asgari ücret, SGK, vergi oranları, istisnalar ve diğer kritik mali sınırlar.',
  });

  const categories = useMemo(() => {
    const available = Array.from(new Set(DATA.map((x) => x.category)));
    return [
      'Tümü',
      ...CATEGORY_ORDER.filter((x) => available.includes(x)),
      ...available
        .filter((x) => !CATEGORY_ORDER.includes(x))
        .sort((a, b) => a.localeCompare(b, 'tr')),
    ];
  }, []);

  const filtered = useMemo(() => {
    const q = search.toLocaleLowerCase('tr-TR');
    const arr = DATA.filter((p) => {
      if (activeCategory !== 'Tümü' && p.category !== activeCategory) return false;
      if (q && !`${p.name} ${p.category} ${p.display}`.toLocaleLowerCase('tr-TR').includes(q))
        return false;
      if (typeFilter !== 'all' && p.type !== typeFilter) return false;
      return true;
    });

    if (sort === 'name') arr.sort((a, b) => a.name.localeCompare(b.name, 'tr'));
    else if (sort === 'valueDesc') arr.sort((a, b) => b.value - a.value);
    else if (sort === 'valueAsc') arr.sort((a, b) => a.value - b.value);
    else
      arr.sort(
        (a, b) => a.category.localeCompare(b.category, 'tr') || a.name.localeCompare(b.name, 'tr'),
      );

    return arr;
  }, [search, typeFilter, sort, activeCategory]);

  const grouped = useMemo(() => {
    const g: Record<string, MaliParametre[]> = {};
    filtered.forEach((p) => {
      if (!g[p.category]) g[p.category] = [];
      g[p.category].push(p);
    });
    return g;
  }, [filtered]);

  const copyToClipboard = useCallback((text: string) => {
    navigator.clipboard.writeText(text);
  }, []);

  const handlePrint = useCallback(() => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) return;

    const groupedData = grouped;
    const categoriesList = Object.keys(groupedData);

    const html = `
<!DOCTYPE html>
<html lang="tr">
<head>
<meta charset="utf-8">
<title>2026 Mali Parametreler</title>
<style>
* { box-sizing: border-box; margin: 0; padding: 0; }
body { font-family: 'Inter', Arial, sans-serif; font-size: 12px; color: #1e293b; padding: 20px; }
h1 { font-size: 20px; margin-bottom: 5px; }
.subtitle { color: #64748b; margin-bottom: 20px; font-size: 11px; }
.date { color: #64748b; font-size: 10px; margin-bottom: 20px; }
.category { margin-bottom: 20px; }
.category h2 { font-size: 14px; color: #0f766e; border-bottom: 2px solid #0f766e; padding-bottom: 5px; margin-bottom: 10px; }
table { width: 100%; border-collapse: collapse; margin-bottom: 5px; }
th, td { padding: 8px 10px; text-align: left; border-bottom: 1px solid #e2e8f0; }
th { background: #f8fafc; font-weight: 600; color: #64748b; font-size: 10px; text-transform: uppercase; }
td:nth-child(3) { text-align: right; font-weight: 700; color: #0f766e; }
.footer { margin-top: 30px; padding-top: 15px; border-top: 1px solid #e2e8f0; color: #94a3b8; font-size: 10px; text-align: center; }
@media print {
  body { padding: 0; }
  .category { break-inside: avoid; }
}
</style>
</head>
<body>
<h1>2026 Güncel Mali Parametreler</h1>
<p class="subtitle">Asgari ücret, SGK, vergi oranları, istisnalar ve diğer kritik mali sınırlar</p>
<p class="date">Yazdırma tarihi: ${new Date().toLocaleDateString('tr-TR')}</p>

${categoriesList
  .map(
    (cat) => `
<div class="category">
<h2>${cat}</h2>
<table>
<thead>
<tr><th>Parametre</th><th>Geçerlilik</th><th>Değer</th></tr>
</thead>
<tbody>
${groupedData[cat]
  .map(
    (p) => `
<tr>
<td>${p.name}</td>
<td>${p.date}</td>
<td>${p.display}</td>
</tr>
`,
  )
  .join('')}
</tbody>
</table>
</div>
`,
  )
  .join('')}

<div class="footer">
Bu çalışma resmî mevzuat metni değildir. İşlem tarihinde geçerli düzenlemeler ve özel durumlar ayrıca kontrol edilmelidir.
</div>
</body>
</html>
`;

    printWindow.document.write(html);
    printWindow.document.close();
    printWindow.focus();
    setTimeout(() => {
      printWindow.print();
      printWindow.close();
    }, 250);
  }, [grouped]);

  const handleCheck = useCallback(() => {
    if (!checkParam) {
      setCheckResult({
        type: 'warn',
        title: 'Parametre seçilmedi',
        message: 'Kontrol yapılacak parametreyi seçiniz.',
      });
      return;
    }
    const p = DATA[parseInt(checkParam)];
    const amount = parseFloat(checkAmount) || 0;

    if (p.type === 'percent') {
      const result = (amount * p.value) / 100;
      setCheckResult({
        type: 'ok',
        title: `${p.name} hesabı`,
        message: `${new Intl.NumberFormat('tr-TR').format(amount)} × %${p.value.toLocaleString('tr-TR')} = ${new Intl.NumberFormat('tr-TR').format(result)} TL`,
      });
    } else {
      const diff = amount - p.value;
      if (diff <= 0) {
        setCheckResult({
          type: 'ok',
          title: 'Sınırın içinde',
          message: `Kalan sınır: ${new Intl.NumberFormat('tr-TR').format(Math.abs(diff))} TL`,
        });
      } else {
        setCheckResult({
          type: 'danger',
          title: 'Sınır aşılıyor',
          message: `Aşan tutar: ${new Intl.NumberFormat('tr-TR').format(diff)} TL`,
        });
      }
    }
  }, [checkParam, checkAmount]);

  const exportCSV = useCallback(() => {
    const rows = [
      ['Kategori', 'Parametre', 'Geçerlilik', 'Değer', 'Sayısal Değer', 'Tür'],
      ...filtered.map((p) => [p.category, p.name, p.date, p.display, p.value, p.type]),
    ];
    const csv = rows
      .map((r) => r.map((x) => `"${String(x).replace(/"/g, '""')}"`).join(';'))
      .join('\r\n');
    const blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = '2026_mali_parametreler.csv';
    a.click();
    URL.revokeObjectURL(url);
  }, [filtered]);

  const exportJSON = useCallback(() => {
    const blob = new Blob([JSON.stringify(filtered, null, 2)], {
      type: 'application/json;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = '2026_mali_parametreler.json';
    a.click();
    URL.revokeObjectURL(url);
  }, [filtered]);

  const clearFilters = useCallback(() => {
    setSearch('');
    setTypeFilter('all');
    setSort('category');
    setView('cards');
    setActiveCategory('Tümü');
  }, []);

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
              <h1 className="text-3xl font-bold">Güncel Mali Parametreler</h1>
              <p className="text-teal-200 mt-2">
                Asgari ücret, SGK, vergi oranları, istisnalar ve diğer kritik mali sınırlar.
              </p>
            </div>
            <span className="px-4 py-2 bg-teal-500/20 border border-teal-400/30 rounded-full text-teal-300 font-bold text-sm">
              2026 Parametreleri
            </span>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 -mt-6">
        <Card className="shadow-lg border-0">
          <CardContent className="p-6">
            <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 mb-6">
              <p className="font-semibold text-emerald-800">
                {DATA.length} mali parametre tek ekranda
              </p>
              <p className="text-sm text-emerald-600 mt-1">
                Değerler 2026 çalışma rehberi olarak hazırlanmıştır. Uygulama öncesinde ilgili
                kanun, tebliğ, genelge ve resmî duyuruyla doğrulayın.
              </p>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
              <div className="p-3 border border-emerald-200 rounded-xl bg-emerald-50">
                <span className="text-xs text-emerald-600 font-medium">Toplam Parametre</span>
                <strong className="block text-lg font-bold text-emerald-700 mt-1">
                  {DATA.length}
                </strong>
              </div>
              <div className="p-3 border border-sky-200 rounded-xl bg-sky-50">
                <span className="text-xs text-sky-600 font-medium">Kategori</span>
                <strong className="block text-lg font-bold text-sky-700 mt-1">
                  {categories.length - 1}
                </strong>
              </div>
              <div className="p-3 border border-slate-200 rounded-xl bg-white">
                <span className="text-xs text-slate-500 font-medium">Gösterilen</span>
                <strong className="block text-lg font-bold text-slate-700 mt-1">
                  {filtered.length}
                </strong>
              </div>
              <div className="p-3 border border-slate-200 rounded-xl bg-white">
                <span className="text-xs text-slate-500 font-medium">Ana Dönem</span>
                <strong className="block text-lg font-bold text-slate-700 mt-1">2026</strong>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-3 mb-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <Input
                  placeholder="Parametre, kategori veya değer ara..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pl-10 h-11"
                />
              </div>
              <select
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value as any)}
                className="h-11 px-3 border border-slate-200 rounded-lg bg-white text-slate-800 focus:ring-2 focus:ring-teal-500 focus:border-teal-500"
              >
                <option value="all">Tüm değer türleri</option>
                <option value="amount">Tutar ve sınırlar</option>
                <option value="percent">Oranlar</option>
              </select>
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value as any)}
                className="h-11 px-3 border border-slate-200 rounded-lg bg-white text-slate-800 focus:ring-2 focus:ring-teal-500 focus:border-teal-500"
              >
                <option value="category">Kategoriye göre</option>
                <option value="name">Ada göre</option>
                <option value="valueDesc">Değeri yüksek</option>
                <option value="valueAsc">Değeri düşük</option>
              </select>
              <select
                value={view}
                onChange={(e) => setView(e.target.value as any)}
                className="h-11 px-3 border border-slate-200 rounded-lg bg-white text-slate-800 focus:ring-2 focus:ring-teal-500 focus:border-teal-500"
              >
                <option value="cards">Kart görünümü</option>
                <option value="table">Tablo görünümü</option>
              </select>
            </div>

            <div className="flex flex-wrap gap-2 mb-4">
              <Button
                onClick={clearFilters}
                className="bg-teal-600 hover:bg-teal-700 text-white"
                size="sm"
              >
                <Filter className="h-4 w-4 mr-1" />
                Filtreleri Temizle
              </Button>
              <Button
                onClick={exportCSV}
                className="bg-teal-600 hover:bg-teal-700 text-white"
                size="sm"
              >
                <Download className="h-4 w-4 mr-1" />
                CSV İndir
              </Button>
              <Button
                onClick={exportJSON}
                className="bg-teal-600 hover:bg-teal-700 text-white"
                size="sm"
              >
                <Download className="h-4 w-4 mr-1" />
                JSON İndir
              </Button>
              <Button
                onClick={handlePrint}
                className="bg-teal-600 hover:bg-teal-700 text-white"
                size="sm"
              >
                <Printer className="h-4 w-4 mr-1" />
                Yazdır / PDF
              </Button>
            </div>

            <div className="flex flex-wrap gap-2 mb-6">
              {categories.map((cat) => {
                const count =
                  cat === 'Tümü' ? DATA.length : DATA.filter((x) => x.category === cat).length;
                return (
                  <button
                    key={cat}
                    onClick={() => setActiveCategory(cat)}
                    className={`px-4 py-2 rounded-full text-xs font-bold transition-colors ${
                      activeCategory === cat
                        ? 'bg-teal-100 text-teal-700 border-2 border-teal-500'
                        : 'bg-white text-slate-500 border border-slate-200 hover:border-teal-300'
                    }`}
                  >
                    {cat} ({count})
                  </button>
                );
              })}
            </div>

            {view === 'cards' ? (
              <div className="space-y-8">
                {Object.entries(grouped).map(([category, items]) => (
                  <div key={category}>
                    <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-200">
                      <div className="flex items-center gap-3">
                        <div className="w-2 h-8 bg-teal-600 rounded-full" />
                        <h2 className="text-lg font-semibold text-slate-800">{category}</h2>
                      </div>
                      <span className="px-3 py-1 bg-slate-100 text-slate-500 text-xs font-bold rounded-full">
                        {items.length}
                      </span>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {items.map((param) => {
                        const key = `${param.category}|${param.name}`;
                        return (
                          <div
                            key={key}
                            className="p-4 border border-slate-200 rounded-xl bg-white transition-all hover:border-teal-200 hover:shadow-lg hover:-translate-y-0.5"
                          >
                            <div className="flex justify-between items-start gap-2">
                              <span
                                className={`px-2 py-1 rounded-full text-xs font-bold ${CATEGORY_COLORS[param.category] || 'bg-slate-100 text-slate-600'}`}
                              >
                                {param.category}
                              </span>
                            </div>
                            <h3 className="font-semibold text-slate-800 mt-3 text-sm leading-relaxed">
                              {param.name}
                            </h3>
                            <span className="block mt-2 text-xl font-black text-teal-600 tracking-tight">
                              {param.display}
                            </span>
                            <div className="flex justify-between items-center mt-3 pt-3 border-t border-slate-100">
                              <span className="text-xs text-slate-500">
                                {param.date} tarihinden itibaren
                              </span>
                              <button
                                onClick={() => copyToClipboard(`${param.name}: ${param.display}`)}
                                className="text-xs text-teal-600 font-bold hover:text-teal-800"
                              >
                                Kopyala
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="overflow-x-auto border border-slate-200 rounded-xl">
                <table className="w-full min-w-[800px]">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200">
                      <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase">
                        Parametre
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase">
                        Geçerlilik
                      </th>
                      <th className="px-4 py-3 text-right text-xs font-semibold text-slate-500 uppercase">
                        Değer
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {Object.entries(grouped).map(([category, items]) => (
                      <>
                        <tr key={`cat-${category}`} className="bg-teal-50">
                          <td colSpan={4} className="px-4 py-2">
                            <span className="font-bold text-teal-700 text-sm">{category}</span>
                          </td>
                        </tr>
                        {items.map((param) => (
                          <tr key={`${param.category}|${param.name}`} className="hover:bg-slate-50">
                            <td className="px-4 py-3 text-sm text-slate-800">{param.name}</td>
                            <td className="px-4 py-3 text-sm text-slate-500">{param.date}</td>
                            <td className="px-4 py-3 text-sm font-bold text-teal-600 text-right">
                              {param.display}
                            </td>
                          </tr>
                        ))}
                      </>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {filtered.length === 0 && (
              <div className="text-center py-12 border-2 border-dashed border-slate-300 rounded-xl text-slate-500">
                Arama veya filtreyle eşleşen parametre bulunamadı.
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="mt-6 shadow-lg border-0">
          <CardContent className="p-6">
            <h2 className="text-lg font-semibold text-slate-800 mb-1">
              Hızlı Sınır ve Oran Kontrolü
            </h2>
            <p className="text-sm text-slate-500 mb-4">
              Bir parametre seçip tutarınızı karşılaştırın veya oran üzerinden hesap yapın.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">Parametre</label>
                <select
                  value={checkParam}
                  onChange={(e) => setCheckParam(e.target.value)}
                  className="w-full h-11 px-3 border border-slate-200 rounded-lg bg-white text-slate-800 focus:ring-2 focus:ring-teal-500 focus:border-teal-500"
                >
                  <option value="">Parametre seçiniz</option>
                  {DATA.map((p, i) => (
                    <option key={i} value={i}>
                      {p.category} — {p.name} ({p.display})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  Kontrol Edilecek Tutar
                </label>
                <Input
                  type="number"
                  step=".01"
                  min="0"
                  placeholder="0,00"
                  value={checkAmount}
                  onChange={(e) => setCheckAmount(e.target.value)}
                  className="h-11"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">&nbsp;</label>
                <Button onClick={handleCheck} className="w-full h-11 bg-teal-600 hover:bg-teal-700">
                  <CheckCircle className="h-4 w-4 mr-2" />
                  Kontrol Et
                </Button>
              </div>
            </div>

            {checkResult && (
              <div
                className={`mt-4 p-4 rounded-xl border ${
                  checkResult.type === 'ok'
                    ? 'bg-emerald-50 border-emerald-200'
                    : checkResult.type === 'warn'
                      ? 'bg-amber-50 border-amber-200'
                      : 'bg-red-50 border-red-200'
                }`}
              >
                <strong
                  className={`block ${
                    checkResult.type === 'ok'
                      ? 'text-emerald-700'
                      : checkResult.type === 'warn'
                        ? 'text-amber-700'
                        : 'text-red-700'
                  }`}
                >
                  {checkResult.title}
                </strong>
                <p className="text-sm text-slate-600 mt-1">{checkResult.message}</p>
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="mt-6 shadow-lg border-0">
          <CardContent className="p-6">
            <h2 className="text-lg font-semibold text-slate-800 mb-4">Kullanım Notları</h2>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="p-4 border border-slate-200 rounded-xl">
                <span className="text-sm text-slate-500">Arama</span>
                <strong className="block text-sm font-semibold text-slate-800 mt-1">
                  Parametre adı, kategori veya değer içinde arar
                </strong>
              </div>
              <div className="p-4 border border-slate-200 rounded-xl">
                <span className="text-sm text-slate-500">Favoriler</span>
                <strong className="block text-sm font-semibold text-slate-800 mt-1">
                  Sık kullanılan değerleri tarayıcıda saklar
                </strong>
              </div>
              <div className="p-4 border border-slate-200 rounded-xl">
                <span className="text-sm text-slate-500">Hızlı Kontrol</span>
                <strong className="block text-sm font-semibold text-slate-800 mt-1">
                  Sınır karşılaştırması veya oran hesaplaması yapar
                </strong>
              </div>
              <div className="p-4 border border-slate-200 rounded-xl">
                <span className="text-sm text-slate-500">Dışa Aktarma</span>
                <strong className="block text-sm font-semibold text-slate-800 mt-1">
                  CSV, JSON ve yazdırılabilir liste üretir
                </strong>
              </div>
            </div>
          </CardContent>
        </Card>

        <p className="text-center text-sm text-slate-500 mt-6 mb-8">
          Bu çalışma resmî mevzuat metni değildir. İşlem tarihinde geçerli düzenlemeler ve özel
          durumlar ayrıca kontrol edilmelidir.
        </p>
      </div>
    </div>
  );
}
