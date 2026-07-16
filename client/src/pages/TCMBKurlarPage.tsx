import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useSEO } from '@/hooks/useSEO';
import {
  Calendar,
  DollarSign,
  Euro,
  PoundSterling,
  JapaneseYen,
  SwissFranc,
  Globe,
  CreditCard,
  RefreshCw,
  Search,
  TrendingUp,
  ArrowUpRight,
  ArrowDownRight,
} from 'lucide-react';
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

const currencyIcons: Record<string, typeof DollarSign> = {
  USD: DollarSign,
  EUR: Euro,
  GBP: PoundSterling,
  JPY: JapaneseYen,
  CHF: SwissFranc,
  AUD: Globe,
  CAD: CreditCard,
  DKK: Globe,
  NOK: Globe,
  SEK: Globe,
  KWD: Globe,
  SAR: Globe,
  RUB: Globe,
  IRR: Globe,
  CNY: Globe,
  PKR: Globe,
  BGN: Globe,
  RON: Globe,
  TRY: DollarSign,
};

const currencyColors: Record<string, string> = {
  USD: 'bg-emerald-100 text-emerald-700',
  EUR: 'bg-blue-100 text-blue-700',
  GBP: 'bg-violet-100 text-violet-700',
  JPY: 'bg-rose-100 text-rose-700',
  CHF: 'bg-red-100 text-red-700',
  AUD: 'bg-amber-100 text-amber-700',
  CAD: 'bg-orange-100 text-orange-700',
  DKK: 'bg-cyan-100 text-cyan-700',
  NOK: 'bg-teal-100 text-teal-700',
  SEK: 'bg-indigo-100 text-indigo-700',
  KWD: 'bg-purple-100 text-purple-700',
  SAR: 'bg-green-100 text-green-700',
  RUB: 'bg-gray-100 text-gray-700',
  IRR: 'bg-yellow-100 text-yellow-700',
  CNY: 'bg-red-100 text-red-800',
  PKR: 'bg-emerald-100 text-emerald-800',
  BGN: 'bg-orange-100 text-orange-800',
  RON: 'bg-blue-100 text-blue-800',
  TRY: 'bg-red-100 text-red-600',
};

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
  return `${parseInt(day)} ${months[parseInt(month) - 1]} ${year}`;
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

      const data = await response.json();

      if (data.error && data.rates?.length === 0) {
        return {
          rates: [],
          requestedDate: data.requestedDate || dateStr,
          resolvedDate: data.resolvedDate || data.requestedDate || dateStr,
          bulletinNo: data.bulletinNo || '',
        };
      }

      if (!Array.isArray(data.rates)) {
        throw new Error('Geçersiz yanıt formatı');
      }

      const currencies: Currency[] = data.rates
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
        requestedDate: data.requestedDate || dateStr,
        resolvedDate: data.resolvedDate || data.requestedDate || dateStr,
        bulletinNo: data.bulletinNo || '',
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
  const bulletinNo = data?.bulletinNo?.trim() || '-';

  const filteredRates = data?.rates.filter((rate) => {
    if (!search.trim()) return true;
    const s = search.toLowerCase();
    return (
      rate.CODE.toLowerCase().includes(s) ||
      rate.NAME.toLowerCase().includes(s) ||
      currencyNames[rate.CODE]?.toLowerCase().includes(s)
    );
  });

  const formatCurrency = (value: number, unit: number = 1): string => {
    if (value === 0) return '-';
    return (value / unit).toLocaleString('tr-TR', {
      minimumFractionDigits: 4,
      maximumFractionDigits: 4,
    });
  };

  const minDate = new Date('2000-01-04');
  const maxDate = new Date();
  maxDate.setDate(maxDate.getDate() - 1);

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900 text-white">
        <div className="max-w-6xl mx-auto px-4 py-12">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-3 bg-white/10 rounded-xl backdrop-blur-sm">
              <TrendingUp className="h-8 w-8" />
            </div>
            <div>
              <h1 className="text-3xl font-bold">TCMB Döviz Kurları</h1>
              <p className="text-blue-200 mt-1">Türkiye Cumhuriyet Merkez Bankası verileri</p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 -mt-6">
        <Card className="shadow-lg border-0">
          <CardContent className="p-6">
            <div className="flex flex-col lg:flex-row gap-4 items-start lg:items-center">
              <div className="flex items-center gap-3 w-full lg:w-auto">
                <div className="p-3 bg-blue-600 rounded-xl shadow-lg shadow-blue-200">
                  <Calendar className="h-5 w-5 text-white" />
                </div>
                <div>
                  <label className="text-sm font-semibold text-slate-700 mb-1.5 block">
                    Tarih Seçin
                  </label>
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
                    className="w-full lg:w-56 px-4 py-2.5 bg-white border-2 border-slate-200 rounded-xl
                      text-slate-800 font-medium text-sm
                      focus:ring-2 focus:ring-blue-500 focus:border-blue-500 focus:border-slate-200
                      hover:border-blue-300 transition-all
                      cursor-pointer shadow-sm"
                  />
                </div>
              </div>

              <div className="flex-1 w-full">
                <label className="text-sm font-medium text-slate-600 mb-1 block">Döviz Ara</label>
                <div className="relative">
                  <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                  <Input
                    type="text"
                    placeholder="Döviz kodu veya adı ile arayın..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="pl-11 h-11 bg-slate-50 border-slate-200 focus:bg-white transition-colors"
                  />
                </div>
              </div>

              <Button
                onClick={() => refetch()}
                disabled={isLoading}
                className="w-full lg:w-auto h-11 px-5 bg-blue-600 hover:bg-blue-700 text-white"
              >
                <RefreshCw className={`h-4 w-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
                Yenile
              </Button>
            </div>
          </CardContent>
        </Card>

        {error && (
          <Card className="mt-4 border-0 shadow-md">
            <CardContent className="p-4 bg-red-50 text-red-700 rounded-lg">
              <p className="font-medium">Hata oluştu</p>
              <p className="text-sm mt-1">Kurlar yüklenemedi. Lütfen tekrar deneyin.</p>
            </CardContent>
          </Card>
        )}

        {data && data.rates.length === 0 && !isLoading && (
          <Card className="mt-4 border-0 shadow-md">
            <CardContent className="p-4 bg-amber-50 text-amber-700 rounded-lg">
              <p className="font-medium">Veri bulunamadı</p>
              <p className="text-sm mt-1">
                Seçilen tarih ve önceki tarihler için TCMB verisi bulunamadı.
              </p>
            </CardContent>
          </Card>
        )}

        {isLoading ? (
          <Card className="mt-4 border-0 shadow-md">
            <CardContent className="p-12 flex flex-col items-center justify-center">
              <RefreshCw className="h-10 w-10 animate-spin text-blue-600 mb-4" />
              <p className="text-slate-600 font-medium">Kurlar yükleniyor...</p>
            </CardContent>
          </Card>
        ) : (
          <>
            <Card className="mt-4 border-0 shadow-md overflow-hidden">
              <div className="bg-blue-600 text-white px-6 py-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Calendar className="h-5 w-5 opacity-80" />
                    <div>
                      <p className="font-semibold">{formatDisplayDate(resolvedDateStr)}</p>
                      <p className="text-blue-100 text-sm">TCMB Bülten No: {bulletinNo}</p>
                      {requestedDateStr !== resolvedDateStr && (
                        <p className="text-blue-100 text-xs mt-1">
                          Seçilen tarih için veri bulunamadı; en yakın iş günü gösteriliyor.
                        </p>
                      )}
                    </div>
                  </div>
                  {filteredRates && filteredRates.length > 0 && (
                    <span className="bg-white/20 px-3 py-1 rounded-full text-sm font-medium">
                      {filteredRates.length} döviz
                    </span>
                  )}
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200">
                      <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">
                        Döviz
                      </th>
                      <th className="px-4 py-4 text-center text-xs font-semibold text-slate-500 uppercase tracking-wider">
                        Birim
                      </th>
                      <th className="px-4 py-4 text-right text-xs font-semibold text-slate-500 uppercase tracking-wider">
                        <span className="flex items-center justify-end gap-1">
                          <ArrowDownRight className="h-3 w-3 text-green-600" />
                          Döviz Alış
                        </span>
                      </th>
                      <th className="px-4 py-4 text-right text-xs font-semibold text-slate-500 uppercase tracking-wider">
                        <span className="flex items-center justify-end gap-1">
                          <ArrowUpRight className="h-3 w-3 text-red-600" />
                          Döviz Satış
                        </span>
                      </th>
                      <th className="px-4 py-4 text-right text-xs font-semibold text-slate-500 uppercase tracking-wider">
                        <span className="flex items-center justify-end gap-1">
                          <ArrowDownRight className="h-3 w-3 text-green-600" />
                          Efektif Alış
                        </span>
                      </th>
                      <th className="px-4 py-4 text-right text-xs font-semibold text-slate-500 uppercase tracking-wider">
                        <span className="flex items-center justify-end gap-1">
                          <ArrowUpRight className="h-3 w-3 text-red-600" />
                          Efektif Satış
                        </span>
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredRates?.map((rate, index) => {
                      const Icon = currencyIcons[rate.CODE] || DollarSign;
                      const name = currencyNames[rate.CODE] || rate.NAME;
                      const colorClass = currencyColors[rate.CODE] || 'bg-slate-100 text-slate-600';
                      const isHighlighted = index === 0;

                      return (
                        <tr
                          key={rate.CODE}
                          className={`transition-colors ${
                            isHighlighted ? 'bg-amber-50' : 'hover:bg-slate-50'
                          }`}
                        >
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-4">
                              <div className={`p-2.5 rounded-xl ${colorClass}`}>
                                <Icon className="h-5 w-5" />
                              </div>
                              <div>
                                <p className="font-semibold text-slate-800">{name}</p>
                                <p className="text-sm text-slate-500">{rate.CODE}</p>
                              </div>
                            </div>
                          </td>
                          <td className="px-4 py-4 text-center">
                            <span className="inline-flex items-center justify-center px-2.5 py-1 rounded-lg bg-slate-100 text-slate-600 text-sm font-medium">
                              {rate.UNIT}
                            </span>
                          </td>
                          <td className="px-4 py-4 text-right">
                            <span className="font-semibold text-slate-800">
                              {formatCurrency(rate.FOREXBUYING, rate.UNIT)}
                            </span>
                          </td>
                          <td className="px-4 py-4 text-right">
                            <span className="font-semibold text-slate-800">
                              {formatCurrency(rate.FOREXSELLING, rate.UNIT)}
                            </span>
                          </td>
                          <td className="px-4 py-4 text-right">
                            <span
                              className={`font-medium ${
                                rate.BANKNOTEBUYING > 0 ? 'text-slate-800' : 'text-slate-400'
                              }`}
                            >
                              {rate.BANKNOTEBUYING > 0
                                ? formatCurrency(rate.BANKNOTEBUYING, rate.UNIT)
                                : '-'}
                            </span>
                          </td>
                          <td className="px-4 py-4 text-right">
                            <span
                              className={`font-medium ${
                                rate.BANKNOTESELLING > 0 ? 'text-slate-800' : 'text-slate-400'
                              }`}
                            >
                              {rate.BANKNOTESELLING > 0
                                ? formatCurrency(rate.BANKNOTESELLING, rate.UNIT)
                                : '-'}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </Card>

            <div className="mt-6 text-center">
              <p className="text-sm text-slate-500">
                * Veriler TCMB (Türkiye Cumhuriyet Merkez Bankası) resmi API'sinden alınmaktadır.
              </p>
              <p className="text-xs text-slate-400 mt-2">
                Hafta sonları ve resmi tatil günlerinde veri yayınlanmamaktadır.
              </p>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
