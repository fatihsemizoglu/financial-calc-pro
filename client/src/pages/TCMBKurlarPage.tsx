import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useSEO } from '@/hooks/useSEO';
import { Calendar, RefreshCw, Search } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';

interface Currency {
  CODE: string;
  NAME: string;
  CROSSORDER: number;
  UNIT: number;
  FOREXBUYING: number;
  FOREXSELLING: number;
  BANKNOTEBUYING: number;
  BANKNOTESELLING: number;
}

const currencyNames: Record<string, string> = {
  USD: 'ABD DOLARI',
  EUR: 'EURO',
  GBP: 'İNGİLİZ STERLİNİ',
  JPY: 'JAPON YENİ',
  CHF: 'İSVİÇRE FRANGI',
  AUD: 'AVUSTRALYA DOLARI',
  CAD: 'KANADA DOLARI',
  DKK: 'DANİMARKA KRONU',
  NOK: 'NORVEÇ KRONU',
  SEK: 'İSVEÇ KRONU',
  KWD: 'KUVEYT DİNARI',
  SAR: 'SUUDİ ARABİSTAN RİYALİ',
  RUB: 'RUS RUBLESİ',
  IRR: 'İRAN RİYALİ',
  CNY: 'ÇİN YUANI',
  PKR: 'PAKİSTAN RUPİSİ',
  BGN: 'BULGAR LEVASI',
  RON: 'RUMEN LEYİ',
  TRY: 'TÜRK LİRASI',
};

const formatDate = (date: Date): string => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const formatDisplayDate = (dateStr: string): string => {
  const parts = dateStr.split('-');
  const year = parts[0] ?? '';
  const month = parts[1] ?? '1';
  const day = parts[2] ?? '1';
  const months = [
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
  const m = months[parseInt(month) - 1] ?? '';
  return `${parseInt(day)} ${m} ${year}`;
};

const TURKISH_DAY = (dateStr: string): string => {
  const y = parseInt(dateStr.split('-')[0] ?? '1970', 10);
  const m = parseInt(dateStr.split('-')[1] ?? '1', 10);
  const d = parseInt(dateStr.split('-')[2] ?? '1', 10);
  const days = ['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi'];
  const dt = new Date(Date.UTC(y, m - 1, d));
  return days[dt.getUTCDay()] ?? '';
};

export default function TCMBKurlarPage() {
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [search, setSearch] = useState('');

  const dateStr = formatDate(selectedDate);

  interface RatesResponse {
    rates: Currency[];
    requestedDate: string;
    resolvedDate: string;
    bulletinNo: string;
  }

  const { data, isLoading, error, refetch } = useQuery<RatesResponse>({
    queryKey: ['tcmb-rates', dateStr],
    queryFn: async () => {
      const response = await fetch(`/api/tcmb-rates?date=${dateStr}`);

      if (!response.ok) {
        throw new Error(`Kurlar yüklenemedi (${response.status})`);
      }

      const payload = await response.json();

      if (payload.error && payload.rates?.length === 0) {
        return {
          rates: [],
          requestedDate: payload.requestedDate || dateStr,
          resolvedDate: payload.resolvedDate || payload.requestedDate || dateStr,
          bulletinNo: payload.bulletinNo || '',
        };
      }

      if (!Array.isArray(payload.rates)) {
        throw new Error('Geçersiz yanıt formatı');
      }

      const currencies: Currency[] = payload.rates
        .filter((r: any) => r.code && r.code !== 'XDR')
        .map((r: any) => ({
          CODE: r.code,
          NAME: r.currencyName || r.name || '',
          CROSSORDER: r.crossOrder || 0,
          UNIT: r.unit || 1,
          FOREXBUYING: r.forexBuying || 0,
          FOREXSELLING: r.forexSelling || 0,
          BANKNOTEBUYING: r.banknoteBuying || 0,
          BANKNOTESELLING: r.banknoteSelling || 0,
        }));

      return {
        rates: currencies,
        requestedDate: payload.requestedDate || dateStr,
        resolvedDate: payload.resolvedDate || payload.requestedDate || dateStr,
        bulletinNo: payload.bulletinNo || '',
      };
    },
    staleTime: 1000 * 60 * 30,
    retry: 2,
  });

  useSEO({
    title: 'TCMB Döviz Kurları | FinancialCalcPro',
    description: 'Türkiye Cumhuriyet Merkez Bankası güncel ve geçmiş döviz kurları',
    keywords: ['TCMB', 'döviz kurları', 'dolar', 'euro', 'GBP'],
  });

  const resolvedDateStr = data?.resolvedDate ?? dateStr;
  const requestedDateStr = data?.requestedDate ?? dateStr;
  const bulletinNo = data?.bulletinNo?.trim() || '—';
  const issueDay = TURKISH_DAY(resolvedDateStr);

  const filteredRates = data?.rates
    .filter((rate) => {
      if (!search.trim()) return true;
      const s = search.toLowerCase();
      return (
        rate.CODE.toLowerCase().includes(s) ||
        rate.NAME.toLowerCase().includes(s) ||
        currencyNames[rate.CODE]?.toLowerCase().includes(s)
      );
    })
    .sort((a, b) => a.CROSSORDER - b.CROSSORDER);

  const formatRateValue = (value: number, unit: number = 1): string => {
    if (value === 0) return '—';
    return (value / unit).toLocaleString('tr-TR', {
      minimumFractionDigits: 4,
      maximumFractionDigits: 4,
    });
  };

  const formatUnit = (unit: number): string => {
    if (!unit || unit === 1) return '1';
    return unit.toLocaleString('tr-TR');
  };

  const minDate = new Date('2000-01-04');
  const maxDate = new Date();
  maxDate.setDate(maxDate.getDate() - 1);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      <div className="container mx-auto px-4 py-8 max-w-7xl">
        <div className="flex justify-between items-start gap-4 mb-6">
          <div>
            <h1
              className="text-3xl font-bold text-slate-800 dark:text-slate-100"
              style={{ letterSpacing: '-0.025em' }}
            >
              TCMB Döviz Kurları
            </h1>
            <p className="text-slate-500 mt-2">
              Türkiye Cumhuriyet Merkez Bankası güncel ve geçmiş döviz kurları
            </p>
          </div>
          <span className="px-3 py-1 border border-green-200 rounded-full bg-green-50 text-green-700 text-xs font-bold whitespace-nowrap">
            TCMB · Resmi Veri
          </span>
        </div>

        <Card className="mb-5">
          <CardContent className="p-6">
            <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 mb-5">
              <strong className="text-blue-700">Gösterge Niteliğinde Kurlar</strong>
              <p className="text-slate-500 text-xs mt-1">
                {formatDisplayDate(resolvedDateStr)} · {issueDay}
                {bulletinNo !== '—' ? ` · Bülten № ${bulletinNo}` : ''}· Çapraz kur referansı
              </p>
            </div>

            <div className="grid grid-cols-6 gap-2 mb-5">
              {[
                {
                  label: 'Döviz Sayısı',
                  value: `${filteredRates?.length ?? '—'} döviz`,
                  color: 'border-green-200 bg-green-50 text-green-700',
                },
                {
                  label: 'İstenen Tarih',
                  value: formatDisplayDate(requestedDateStr),
                  color: 'border-blue-200 bg-blue-50 text-blue-700',
                },
                {
                  label: 'Çözümlenen Tarih',
                  value: formatDisplayDate(resolvedDateStr),
                  color: 'border-slate-200',
                },
                {
                  label: 'Bülten No',
                  value: bulletinNo,
                  color: 'border-amber-200 bg-amber-50 text-amber-700',
                },
                { label: 'Gün', value: issueDay, color: 'border-slate-200' },
                { label: 'Kaynak', value: 'TCMB', color: 'border-slate-200' },
              ].map((s, i) => (
                <div key={i} className={`p-3 border rounded-lg ${s.color}`}>
                  <span className="text-xs text-slate-500">{s.label}</span>
                  <strong className="block mt-1 text-sm">{s.value}</strong>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-3 mb-4">
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1.5">Tarih</label>
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 shrink-0 text-slate-400" />
                  <input
                    type="date"
                    value={dateStr}
                    min={formatDate(minDate)}
                    max={formatDate(maxDate)}
                    onChange={(e) => {
                      if (e.target.value) {
                        setSelectedDate(new Date(e.target.value));
                      }
                    }}
                    className="w-full h-10 px-3 border border-slate-300 rounded-lg focus:border-teal-600 focus:ring-2 focus:ring-teal-100 outline-none bg-white dark:bg-slate-800 dark:border-slate-600 dark:text-slate-100"
                  />
                </div>
              </div>
              <div className="relative">
                <Search className="absolute left-3 top-8 h-4 w-4 text-slate-400" />
                <label className="text-xs font-bold text-slate-700 block mb-1.5">Döviz Ara</label>
                <Input
                  placeholder="USD, EUR, dolar, euro…"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pl-10 h-10"
                />
              </div>
              <div className="md:col-span-2 flex items-end justify-end gap-2">
                <Button
                  onClick={() => refetch()}
                  disabled={isLoading}
                  className="bg-teal-600 hover:bg-teal-700 text-white"
                >
                  <RefreshCw className={`h-4 w-4 mr-1 ${isLoading ? 'animate-spin' : ''}`} />
                  Yenile
                </Button>
              </div>
            </div>

            {requestedDateStr !== resolvedDateStr && (
              <div className="p-3 border border-amber-200 rounded-lg bg-amber-50 text-amber-700 text-xs mb-4">
                Seçilen tarih için veri yayımlanmamıştır. En yakın iş gününün kurları
                gösterilmektedir.
              </div>
            )}

            {error && (
              <div className="p-3 border border-red-200 rounded-lg bg-red-50 text-red-700 text-xs">
                Kurlar yüklenemedi. Lütfen tekrar deneyin.
              </div>
            )}

            {isLoading ? (
              <div className="py-16 flex flex-col items-center justify-center">
                <RefreshCw className="h-6 w-6 animate-spin mb-3 text-teal-600" />
                <p className="text-xs text-slate-500">Kurlar yükleniyor…</p>
              </div>
            ) : data && data.rates.length === 0 ? (
              <div className="py-12 text-center text-slate-500">
                <p className="text-base font-semibold">Bu tarih için kayıt yok</p>
                <p className="text-xs mt-1">Başka bir tarih deneyin</p>
              </div>
            ) : filteredRates && filteredRates.length > 0 ? (
              <div className="overflow-x-auto border border-slate-200 rounded-lg">
                <table className="w-full min-w-[760px]">
                  <thead>
                    <tr className="bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                      <th className="p-3 text-left text-xs font-semibold">Döviz</th>
                      <th className="p-3 text-right text-xs font-semibold min-w-[60px]">Birim</th>
                      <th className="p-3 text-right text-xs font-semibold min-w-[100px]">
                        Döviz Alış
                      </th>
                      <th className="p-3 text-right text-xs font-semibold min-w-[100px]">
                        Döviz Satış
                      </th>
                      <th className="p-3 text-right text-xs font-semibold min-w-[100px]">
                        Efektif Alış
                      </th>
                      <th className="p-3 text-right text-xs font-semibold min-w-[100px]">
                        Efektif Satış
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredRates.map((rate) => {
                      const name = currencyNames[rate.CODE] || rate.NAME;
                      const isAnchor = rate.CODE === 'USD';
                      return (
                        <tr
                          key={rate.CODE}
                          className="border-t border-slate-100 hover:bg-slate-50/50"
                        >
                          <td className="p-3 align-middle">
                            <div className="flex items-baseline gap-2">
                              <span
                                className={`font-bold text-sm ${isAnchor ? 'text-teal-600' : 'text-slate-800'}`}
                              >
                                {rate.CODE}
                              </span>
                              <span className="text-xs text-slate-500">{name}</span>
                            </div>
                          </td>
                          <td className="p-3 text-right text-sm text-slate-500 font-mono">
                            {formatUnit(rate.UNIT)}
                          </td>
                          <td className="p-3 text-right text-sm font-mono text-slate-800">
                            {formatRateValue(rate.FOREXBUYING, rate.UNIT)}
                          </td>
                          <td className="p-3 text-right text-sm font-mono text-slate-800">
                            {formatRateValue(rate.FOREXSELLING, rate.UNIT)}
                          </td>
                          <td className="p-3 text-right text-sm font-mono text-slate-800">
                            {rate.BANKNOTEBUYING > 0
                              ? formatRateValue(rate.BANKNOTEBUYING, rate.UNIT)
                              : '—'}
                          </td>
                          <td className="p-3 text-right text-sm font-mono text-slate-800">
                            {rate.BANKNOTESELLING > 0
                              ? formatRateValue(rate.BANKNOTESELLING, rate.UNIT)
                              : '—'}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            ) : null}

            {filteredRates && filteredRates.length > 0 && (
              <div className="flex items-center justify-between mt-4 text-xs text-slate-500">
                <span>Toplam {filteredRates.length} döviz</span>
                <span>Kaynak: TCMB · {formatDisplayDate(resolvedDateStr)}</span>
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="mb-5">
          <CardContent className="p-6">
            <h2 className="text-base font-semibold mb-3">Kur Bilgileri</h2>
            <div className="grid grid-cols-3 gap-2">
              {[
                { label: 'Veri', value: 'TCMB resmi günlük bülten verileri' },
                { label: 'Yayın', value: 'Hafta sonu ve resmi tatillerde yayımlanmaz.' },
                {
                  label: 'Not',
                  value: 'Efektif kurlar banknote işlemleri için referans değerlerdir.',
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
          Kurlar bilgilendirme amacıyla sunulur. Resmî işlem öncesinde TCMB kaynağıyla doğrulayın.
        </p>
      </div>
    </div>
  );
}
