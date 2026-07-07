import { useState, useMemo } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link } from 'wouter';

// Parameter data type
interface Parameter {
  name: string;
  value: string;
  unit: string;
  date: string;
  slug: string;
  category: string;
  categoryColor: string;
}

const categoryTabs = [
  { key: '', label: 'Tümü', color: '#64748b' },
  { key: 'ucret', label: 'Ücret & Tazminat', color: '#f59e0b' },
  { key: 'sgk', label: 'SGK', color: '#3b82f6' },
  { key: 'vergi', label: 'Vergi', color: '#ef4444' },
  { key: 'belge', label: 'Belge & Tahsilat', color: '#8b5cf6' },
  { key: 'gider', label: 'Gider & İstisnalar', color: '#10b981' },
  { key: 'kira', label: 'Kira & Kazanç İstisnaları', color: '#f97316' },
  { key: 'sirket', label: 'Şirket Sınırları', color: '#06b6d4' },
  { key: 'arac', label: 'Binek Araç Giderleri', color: '#64748b' },
  { key: 'diger', label: 'Diğer', color: '#6b7280' },
];

interface CategoryDef {
  key: string;
  name: string;
  color: string;
  items: Omit<Parameter, 'category' | 'categoryColor'>[];
}

const categories: CategoryDef[] = [
  {
    key: 'arac',
    name: 'Binek Araç Giderleri',
    color: '#64748b',
    items: [
      {
        name: 'Amortisman İndirimi (2. El / Vergiler Dahil)',
        value: '2.600.000',
        unit: 'TL',
        date: '01.01.2026',
        slug: 'amortisman-indirimi-2-el-vergiler-dahil',
      },
      {
        name: 'Amortisman İndirimi (Vergiler Hariç)',
        value: '1.380.000',
        unit: 'TL',
        date: '01.01.2026',
        slug: 'amortisman-indirimi-vergiler-haric',
      },
      {
        name: 'Aylık Kiralama Gider Üst Sınırı',
        value: '46.000',
        unit: 'TL/Ay',
        date: '01.01.2026',
        slug: 'aylik-kiralama-gider-ust-siniri',
      },
      {
        name: 'Binek Araç ÖTV+KDV Gider Sınırı',
        value: '1.200.000',
        unit: 'TL',
        date: '01.01.2026',
        slug: 'binek-arac-otv-kdv-gider-siniri',
      },
    ],
  },
  {
    key: 'belge',
    name: 'Belge & Tahsilat',
    color: '#8b5cf6',
    items: [
      {
        name: 'Nakit Tahsilat/Ödeme Sınırı',
        value: '30.000',
        unit: 'TL',
        date: '01.01.2026',
        slug: 'nakit-tahsilat-odeme-siniri',
      },
      {
        name: 'ÖKC Fiş Kesme Sınırı',
        value: '12.000',
        unit: 'TL',
        date: '01.01.2026',
        slug: 'okc-fis-kesme-siniri',
      },
      {
        name: 'ÖKC Fiş Kesme Sınırı (Kuyumcu)',
        value: '36.000',
        unit: 'TL',
        date: '01.01.2026',
        slug: 'okc-fis-kesme-siniri-kuyumcu',
      },
      {
        name: 'Tevkifatlı Fatura Düzenleme Sınırı',
        value: '12.000',
        unit: 'TL',
        date: '01.01.2026',
        slug: 'tevkifatli-fatura-duzenleme-siniri',
      },
    ],
  },
  {
    key: 'diger',
    name: 'Diğer',
    color: '#6b7280',
    items: [
      {
        name: 'Yeniden Değerleme Oranı',
        value: '%25,49',
        unit: '',
        date: '01.11.2025',
        slug: 'yeniden-degerleme-orani',
      },
    ],
  },
  {
    key: 'gider',
    name: 'Gider & İstisnalar',
    color: '#10b981',
    items: [
      {
        name: 'Demirbaş Gider Yazma Sınırı',
        value: '12.000',
        unit: 'TL',
        date: '01.01.2026',
        slug: 'demirbas-gider-yazma-siniri',
      },
      {
        name: 'Şüpheli Alacak Gider Yazma Sınırı',
        value: '25.000',
        unit: 'TL',
        date: '01.01.2026',
        slug: 'supheli-alacak-gider-yazma-siniri',
      },
      {
        name: 'Vergiden Müstesna Günlük Yemek',
        value: '300',
        unit: 'TL/Gün',
        date: '01.01.2026',
        slug: 'vergiden-mustesna-gunluk-yemek',
      },
      {
        name: 'Vergiden Müstesna Günlük Yol',
        value: '158',
        unit: 'TL/Gün',
        date: '01.01.2026',
        slug: 'vergiden-mustesna-gunluk-yol',
      },
    ],
  },
  {
    key: 'kira',
    name: 'Kira & Kazanç İstisnaları',
    color: '#f97316',
    items: [
      {
        name: 'Arızi Kazanç İstisnası',
        value: '350.000',
        unit: 'TL/Yıl',
        date: '01.01.2026',
        slug: 'arizi-kazanc-istisnasi',
      },
      {
        name: 'Değer Artış Kazancı İstisnası',
        value: '150.000',
        unit: 'TL/Yıl',
        date: '01.01.2026',
        slug: 'deger-artis-kazanci-istisnasi',
      },
      {
        name: 'Genç Girişimci Kazanç İstisnası',
        value: '400.000',
        unit: 'TL/Yıl',
        date: '01.01.2026',
        slug: 'genc-girisimci-kazanc-istisnasi',
      },
      {
        name: 'İşyeri Kira Geliri Beyan Sınırı',
        value: '400.000',
        unit: 'TL/Yıl',
        date: '01.01.2026',
        slug: 'isyeri-kira-geliri-beyan-siniri',
      },
      {
        name: 'Mesken Kira Geliri İstisnası',
        value: '58.000',
        unit: 'TL/Yıl',
        date: '01.01.2026',
        slug: 'mesken-kira-geliri-istisnasi',
      },
    ],
  },
  {
    key: 'sgk',
    name: 'SGK',
    color: '#3b82f6',
    items: [
      {
        name: 'SGK İşçi Primi Oranı',
        value: '%14',
        unit: '',
        date: '01.01.2026',
        slug: 'sgk-isci-primi-orani',
      },
      {
        name: 'SGK İşveren Primi Oranı',
        value: '%20,5',
        unit: '',
        date: '01.01.2026',
        slug: 'sgk-isveren-primi-orani',
      },
      {
        name: 'SGK Primine Esas Taban',
        value: '33.030,00',
        unit: 'TL/Ay',
        date: '01.01.2026',
        slug: 'sgk-primine-esas-taban',
      },
      {
        name: 'SGK Primine Esas Tavan',
        value: '297.270,00',
        unit: 'TL/Ay',
        date: '01.01.2026',
        slug: 'sgk-primine-esas-tavan',
      },
      {
        name: 'SGK Taban Ücreti',
        value: '33.030,00',
        unit: 'TL/Ay',
        date: '01.01.2026',
        slug: 'sgk-taban-ucreti',
      },
      {
        name: 'SGK Tavan Ücreti',
        value: '297.270,00',
        unit: 'TL/Ay',
        date: '01.01.2026',
        slug: 'sgk-tavan-ucreti',
      },
    ],
  },
  {
    key: 'sirket',
    name: 'Şirket Sınırları',
    color: '#06b6d4',
    items: [
      {
        name: 'A.Ş. Avukat Bulundurma Sınırı',
        value: '1.250.000',
        unit: 'TL',
        date: '01.01.2026',
        slug: 'as-avukat-bulundurma-siniri',
      },
      {
        name: 'Anonim Şirket Asgari Sermaye',
        value: '250.000',
        unit: 'TL',
        date: '01.01.2026',
        slug: 'anonim-sirket-asgari-sermaye',
      },
      {
        name: 'Limited Şirket Asgari Sermaye',
        value: '50.000',
        unit: 'TL',
        date: '01.01.2026',
        slug: 'limited-sirket-asgari-sermaye',
      },
    ],
  },
  {
    key: 'ucret',
    name: 'Ücret & Tazminat',
    color: '#f59e0b',
    items: [
      {
        name: 'Asgari Ücret (Brüt)',
        value: '33.030,00',
        unit: 'TL/Ay',
        date: '01.01.2026',
        slug: 'asgari-ucret-brut',
      },
      {
        name: 'Asgari Ücret (Net)',
        value: '28.075,50',
        unit: 'TL/Ay',
        date: '01.01.2026',
        slug: 'asgari-ucret-net',
      },
      {
        name: 'Kıdem Tazminatı Tavanı',
        value: '64.948,77',
        unit: 'TL',
        date: '01.01.2026',
        slug: 'kidem-tazminati-tavani',
      },
    ],
  },
  {
    key: 'vergi',
    name: 'Vergi',
    color: '#ef4444',
    items: [
      {
        name: 'GV 1. Dilim (0 - 190.000 TL)',
        value: '%15',
        unit: '',
        date: '01.01.2026',
        slug: 'gv-dilim-1',
      },
      {
        name: 'GV 2. Dilim (190.001 - 400.000 TL)',
        value: '%20',
        unit: '',
        date: '01.01.2026',
        slug: 'gv-dilim-2',
      },
      {
        name: 'GV 3. Dilim (400.001 - 1.000.000 TL)',
        value: '%27',
        unit: '',
        date: '01.01.2026',
        slug: 'gv-dilim-3',
      },
      {
        name: 'GV 4. Dilim (1.000.001 - 5.300.000 TL)',
        value: '%35',
        unit: '',
        date: '01.01.2026',
        slug: 'gv-dilim-4',
      },
      {
        name: 'GV 5. Dilim (5.300.000 TL üzeri)',
        value: '%40',
        unit: '',
        date: '01.01.2026',
        slug: 'gv-dilim-5',
      },
      {
        name: 'KDV Genel Oranı',
        value: '%20',
        unit: '',
        date: '01.01.2026',
        slug: 'kdv-genel-orani',
      },
      {
        name: 'Kurumlar Vergisi Oranı',
        value: '%25',
        unit: '',
        date: '01.01.2026',
        slug: 'kurumlar-vergisi-orani',
      },
    ],
  },
];

export default function MaliParametreler() {
  const [activeCategory, setActiveCategory] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredCategories = useMemo(() => {
    const normalizedSearch = searchQuery.trim().toLowerCase();

    return categories
      .filter((category) => !activeCategory || category.key === activeCategory)
      .map((category) => ({
        ...category,
        items: category.items.filter((item) => {
          if (!normalizedSearch) return true;

          return (
            item.name.toLowerCase().includes(normalizedSearch) ||
            item.value.toLowerCase().includes(normalizedSearch) ||
            item.unit.toLowerCase().includes(normalizedSearch)
          );
        }),
      }))
      .filter((category) => category.items.length > 0);
  }, [activeCategory, searchQuery]);

  return (
    <>
      <Helmet>
        <title>Güncel Mali Parametreler | FinancialCalcPro</title>
        <meta
          name="description"
          content="2026 güncel asgari ücret, SGK tavan, kıdem tazminatı tavanı, gelir vergisi dilimleri ve tüm mali parametreler."
        />
      </Helmet>

      <div className="max-w-[1128px] mx-auto px-3 md:px-4 pt-2 md:pt-4 pb-20 md:pb-6">
        {/* Breadcrumb */}
        <div className="flex items-center gap-1.5 text-[12px] text-gray-400 mb-3">
          <Link href="/" className="hover:text-[#0288d1] transition-colors">
            Ana Sayfa
          </Link>
          <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
            <path
              fillRule="evenodd"
              d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z"
              clipRule="evenodd"
            />
          </svg>
          <span className="text-gray-500">Güncel Parametreler</span>
        </div>

        {/* Header */}
        <div className="mb-4">
          <h1 className="text-[18px] md:text-[22px] font-bold text-gray-900">
            Güncel Mali Parametreler
          </h1>
          <p className="text-[13px] text-gray-500 mt-0.5">
            Asgari ücret, SGK, vergi oranları ve diğer güncel değerler
          </p>
        </div>

        {/* Search */}
        <div className="bg-white rounded-lg border border-gray-200 p-3 mb-4">
          <div className="flex gap-2">
            <div className="relative flex-1">
              <svg
                className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                />
              </svg>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Parametre ara..."
                className="w-full pl-9 pr-3 py-2 text-sm bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0288d1]/20 focus:border-[#0288d1]/40 placeholder-gray-400"
              />
            </div>

            <select
              value={activeCategory}
              onChange={(e) => setActiveCategory(e.target.value)}
              className="text-[12px] px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg"
            >
              {categoryTabs.map((tab) => (
                <option key={tab.key || 'all'} value={tab.key}>
                  {tab.key ? tab.label : 'Tüm Kategoriler'}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Parameter List */}
        {filteredCategories.length > 0 ? (
          <div className="space-y-4">
            {filteredCategories.map((category) => (
              <div
                key={category.key}
                className="bg-white rounded-lg border border-gray-200 overflow-hidden"
              >
                <div className="px-4 py-3 border-b border-gray-100 flex items-center gap-2">
                  <span className="w-3 h-3 rounded" style={{ background: category.color }} />
                  <h2 className="text-[15px] font-bold text-gray-900">{category.name}</h2>
                  <span className="text-[11px] text-gray-400 font-medium">
                    ({category.items.length})
                  </span>
                </div>
                <div className="divide-y divide-gray-50">
                  {category.items.map((item) => (
                    <a
                      key={item.slug}
                      href={`/mali-parametreler#${item.slug}`}
                      className="flex items-center justify-between px-4 py-3 hover:bg-gray-50 transition"
                    >
                      <div className="flex-1 min-w-0">
                        <span className="text-[13px] font-medium text-gray-800">{item.name}</span>
                        <span className="text-[11px] text-gray-400 ml-2">
                          {item.date}'den itibaren
                        </span>
                      </div>
                      <div className="flex items-center gap-2 shrink-0 ml-3">
                        <span className="text-[15px] font-bold text-[#0288d1]">{item.value}</span>
                        {item.unit && (
                          <span className="text-[11px] text-gray-400">{item.unit}</span>
                        )}
                        <svg
                          className="w-4 h-4 text-gray-300"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth="2"
                            d="M9 5l7 7-7 7"
                          />
                        </svg>
                      </div>
                    </a>
                  ))}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
            <div className="text-center py-12 text-gray-500">
              <p className="text-[15px] font-semibold">Aramanızla eşleşen parametre bulunamadı.</p>
              <p className="text-[13px] mt-1">Farklı bir arama terimi deneyin.</p>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
