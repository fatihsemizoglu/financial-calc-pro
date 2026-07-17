import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useSEO } from '@/hooks/useSEO';
import { Calendar, RefreshCw, Search } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';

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

const monoStyle: React.CSSProperties = {
  fontFamily: "'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, monospace",
  fontVariantNumeric: 'tabular-nums',
  fontFeatureSettings: '"tnum", "zero"',
};

const cssBlock = `
.tcmb-mono { font-family: 'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, monospace; font-variant-numeric: tabular-nums; font-feature-settings: 'tnum', 'zero'; }
.tcmb-display { font-family: 'Fraunces', Georgia, serif; font-optical-sizing: auto; font-variation-settings: 'opsz' 144, 'SOFT' 30; letter-spacing: -0.02em; }
@keyframes tcmb-fade { from { opacity: 0; transform: translateY(4px); } to { opacity: 1; transform: translateY(0); } }
.tcmb-row { animation: tcmb-fade .35s ease both; border-bottom: 1px solid #D9D2C3; }
.tcmb-row:hover { background-color: rgba(11, 18, 32, 0.035); box-shadow: inset 2px 0 0 0 #C8102E; }
@media (prefers-reduced-motion: reduce) {
  .tcmb-row { animation: none; }
}
.tcmb-date {
  background: transparent;
  border: 1px solid #1F2937;
  padding: 8px 10px;
  outline: none;
  color: #0B1220;
  border-radius: 2px;
}
.tcmb-date:focus { border-color: #C8102E; box-shadow: 0 0 0 3px rgba(200,16,46,0.10); }
.tcmb-input {
  background: transparent;
  border: 0;
  border-bottom: 1px solid #1F2937;
  padding: 6px 2px;
  outline: none;
  color: #0B1220;
}
.tcmb-input:focus { border-bottom-color: #C8102E; }
.tcmb-refresh {
  border: 1px solid #0B1220;
  background: #0B1220;
  color: #F6F1E6;
  padding: 9px 14px;
  border-radius: 2px;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  font-size: 12px;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  font-family: 'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, monospace;
}
.tcmb-refresh:hover { background: #C8102E; border-color: #C8102E; }
.tcmb-refresh:disabled { opacity: 0.5; cursor: not-allowed; }
`;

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
    <div className="min-h-screen" style={{ backgroundColor: '#F6F1E6', color: '#0B1220' }}>
      <style dangerouslySetInnerHTML={{ __html: cssBlock }} />

      <div className="max-w-[920px] mx-auto px-6 lg:px-8 pt-14 lg:pt-20 pb-24">
        <div
          className="flex items-center justify-between text-[11px] uppercase tcmb-mono pb-3"
          style={{
            color: '#6B6849',
            letterSpacing: '0.18em',
            borderBottom: '1px solid #1F2937',
          }}
        >
          <span>FinancialCalcPro · Resmi Veri</span>
          <span>
            Sayı&nbsp;№&nbsp;
            {String(filteredRates?.length ?? '—').padStart(2, '0')}
          </span>
        </div>

        <header className="pt-10 pb-8 text-center">
          <p
            className="tcmb-mono text-[11px] uppercase mb-3"
            style={{ color: '#6B6849', letterSpacing: '0.32em' }}
          >
            Türkiye Cumhuriyet Merkez Bankası
          </p>
          <h1
            className="tcmb-display"
            style={{
              fontSize: 'clamp(40px, 6vw, 68px)',
              lineHeight: 0.95,
              fontWeight: 500,
              letterSpacing: '-0.035em',
            }}
          >
            Gösterge Niteliğinde
            <br />
            <span style={{ fontStyle: 'italic', fontWeight: 400 }}>Kurlar</span>
          </h1>
          <p
            className="tcmb-display mt-5"
            style={{
              fontSize: '20px',
              fontStyle: 'italic',
              fontWeight: 400,
              color: '#1F2937',
            }}
          >
            {formatDisplayDate(resolvedDateStr)}
            <span
              className="tcmb-mono"
              style={{
                fontSize: '12px',
                color: '#6B6849',
                marginLeft: '12px',
                letterSpacing: '0.12em',
                textTransform: 'uppercase',
                fontStyle: 'normal',
              }}
            >
              {issueDay}
            </span>
          </p>

          <div
            className="mt-7 mx-auto inline-flex items-stretch tcmb-mono text-[12px]"
            style={{ border: '1px solid #1F2937', color: '#0B1220' }}
          >
            <div
              className="px-3 py-1.5"
              style={{
                backgroundColor: '#0B1220',
                color: '#F6F1E6',
                letterSpacing: '0.16em',
                textTransform: 'uppercase',
              }}
            >
              Bülten
            </div>
            <div className="px-3 py-1.5" style={{ letterSpacing: '0.06em' }}>
              №&nbsp;{bulletinNo}
            </div>
            <div
              className="px-3 py-1.5"
              style={{
                borderLeft: '1px solid #1F2937',
                letterSpacing: '0.06em',
              }}
            >
              Çapraz&nbsp;kur&nbsp;referansı
            </div>
          </div>

          {requestedDateStr !== resolvedDateStr && (
            <p className="tcmb-display italic mt-5 text-[14px]" style={{ color: '#C8102E' }}>
              Seçilen tarih için veri yayımlanmamıştır. En yakın iş gününün kurları
              gösterilmektedir.
            </p>
          )}
        </header>

        <div
          style={{
            borderBottom: '1px solid #1F2937',
            marginBottom: '1.5rem',
          }}
        />

        <section className="grid grid-cols-1 md:grid-cols-12 gap-6 md:gap-4 pb-6">
          <div className="md:col-span-4">
            <label
              className="tcmb-mono text-[10px] uppercase block mb-2"
              style={{ color: '#6B6849', letterSpacing: '0.22em' }}
            >
              Tarih
            </label>
            <div className="flex items-center gap-3">
              <Calendar className="h-4 w-4 shrink-0" style={{ color: '#0B1220' }} />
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
                className="tcmb-date flex-1 text-[13px]"
                style={monoStyle}
              />
            </div>
          </div>

          <div className="md:col-span-5">
            <label
              className="tcmb-mono text-[10px] uppercase block mb-2"
              style={{ color: '#6B6849', letterSpacing: '0.22em' }}
            >
              Döviz Ara
            </label>
            <div className="relative">
              <Search
                className="absolute left-2 top-1/2 -translate-y-1/2 h-4 w-4"
                style={{ color: '#6B6849' }}
              />
              <Input
                type="text"
                placeholder="USD, EUR, dolar, euro…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="tcmb-input w-full text-[14px]"
                style={{ ...monoStyle, paddingLeft: '28px', color: '#0B1220' }}
              />
            </div>
          </div>

          <div className="md:col-span-3 flex md:justify-end items-end">
            <button
              type="button"
              onClick={() => refetch()}
              disabled={isLoading}
              className="tcmb-refresh"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${isLoading ? 'animate-spin' : ''}`} />
              Yenile
            </button>
          </div>
        </section>

        {error && (
          <div
            className="tcmb-display italic text-center py-10"
            style={{
              borderTop: '1px solid #C8102E',
              borderBottom: '1px solid #C8102E',
              color: '#C8102E',
            }}
          >
            <p className="text-xl">Kurlar yüklenemedi</p>
            <p
              className="tcmb-mono text-[12px] mt-2"
              style={{
                letterSpacing: '0.12em',
                textTransform: 'uppercase',
                fontStyle: 'normal',
              }}
            >
              Lütfen tekrar deneyin
            </p>
          </div>
        )}

        {data && data.rates.length === 0 && !isLoading && (
          <div className="tcmb-display italic text-center py-12" style={{ color: '#6B6849' }}>
            <p className="text-2xl">Bu tarih için kayıt yok</p>
            <p
              className="tcmb-mono text-[12px] mt-3"
              style={{
                letterSpacing: '0.12em',
                textTransform: 'uppercase',
                fontStyle: 'normal',
              }}
            >
              Başka bir tarih deneyin
            </p>
          </div>
        )}

        {isLoading ? (
          <div className="py-20 flex flex-col items-center justify-center">
            <RefreshCw className="h-7 w-7 animate-spin mb-4" style={{ color: '#C8102E' }} />
            <p
              className="tcmb-mono text-[12px] uppercase"
              style={{ color: '#6B6849', letterSpacing: '0.22em' }}
            >
              Kurlar yükleniyor…
            </p>
          </div>
        ) : (
          <>
            <Card
              className="border-0 shadow-none rounded-none"
              style={{
                backgroundColor: 'transparent',
                borderTop: '2px solid #0B1220',
                borderBottom: '2px solid #0B1220',
              }}
            >
              <CardContent className="p-0">
                <div
                  className="flex items-baseline justify-between py-5"
                  style={{ borderBottom: '1px solid #0B1220' }}
                >
                  <p
                    className="tcmb-display text-[26px] md:text-[30px]"
                    style={{
                      fontWeight: 500,
                      letterSpacing: '-0.02em',
                      lineHeight: 1,
                    }}
                  >
                    Çapraz Kurlar
                  </p>
                  <p
                    className="tcmb-mono text-[11px] uppercase"
                    style={{
                      color: '#6B6849',
                      letterSpacing: '0.16em',
                    }}
                  >
                    Birim referans: Türk Lirası
                  </p>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full" style={{ borderCollapse: 'collapse' }}>
                    <thead>
                      <tr
                        className="tcmb-mono text-[10px] uppercase"
                        style={{
                          color: '#6B6849',
                          letterSpacing: '0.18em',
                          borderBottom: '1px solid #1F2937',
                        }}
                      >
                        <th className="py-3 pl-1 pr-4 text-left font-medium">Döviz</th>
                        <th className="py-3 px-3 text-right font-medium w-[68px]">Birim</th>
                        <th className="py-3 px-3 text-right font-medium">Döviz&nbsp;Alış</th>
                        <th className="py-3 px-3 text-right font-medium">Döviz&nbsp;Satış</th>
                        <th className="py-3 px-3 text-right font-medium">Efektif&nbsp;Alış</th>
                        <th className="py-3 pl-3 pr-1 text-right font-medium">
                          Efektif&nbsp;Satış
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredRates?.map((rate, index) => {
                        const name = currencyNames[rate.CODE] || rate.NAME;
                        const isAnchor = rate.CODE === 'USD';
                        return (
                          <tr
                            key={rate.CODE}
                            className="tcmb-row"
                            style={{
                              backgroundColor:
                                index % 2 === 1 ? 'rgba(11, 18, 32, 0.02)' : 'transparent',
                            }}
                          >
                            <td className="py-4 pl-1 pr-4 align-middle">
                              <div className="flex items-baseline gap-3">
                                <span
                                  className="tcmb-mono text-[13px]"
                                  style={{
                                    letterSpacing: '0.06em',
                                    color: isAnchor ? '#C8102E' : '#0B1220',
                                    fontWeight: 600,
                                  }}
                                >
                                  {rate.CODE}
                                </span>
                                <span className="text-[13px]" style={{ color: '#0B1220' }}>
                                  {name}
                                </span>
                              </div>
                            </td>
                            <td
                              className="py-4 px-3 text-right align-middle"
                              style={{
                                ...monoStyle,
                                color: '#6B6849',
                                fontSize: '13px',
                              }}
                            >
                              {formatUnit(rate.UNIT)}
                            </td>
                            <td
                              className="py-4 px-3 text-right align-middle"
                              style={{
                                ...monoStyle,
                                color: '#0B1220',
                                fontSize: '14px',
                              }}
                            >
                              {formatRateValue(rate.FOREXBUYING, rate.UNIT)}
                            </td>
                            <td
                              className="py-4 px-3 text-right align-middle"
                              style={{
                                ...monoStyle,
                                color: '#0B1220',
                                fontSize: '14px',
                              }}
                            >
                              {formatRateValue(rate.FOREXSELLING, rate.UNIT)}
                            </td>
                            <td
                              className="py-4 px-3 text-right align-middle"
                              style={{
                                ...monoStyle,
                                color: rate.BANKNOTEBUYING > 0 ? '#0B1220' : '#B5AE96',
                                fontSize: '14px',
                              }}
                            >
                              {rate.BANKNOTEBUYING > 0
                                ? formatRateValue(rate.BANKNOTEBUYING, rate.UNIT)
                                : '—'}
                            </td>
                            <td
                              className="py-4 pl-3 pr-1 text-right align-middle"
                              style={{
                                ...monoStyle,
                                color: rate.BANKNOTESELLING > 0 ? '#0B1220' : '#B5AE96',
                                fontSize: '14px',
                              }}
                            >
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

                {filteredRates && filteredRates.length > 0 && (
                  <div
                    className="flex items-center justify-between pt-5 pb-1 tcmb-mono text-[11px] uppercase"
                    style={{
                      color: '#6B6849',
                      letterSpacing: '0.16em',
                    }}
                  >
                    <span>Toplam {filteredRates.length} döviz</span>
                    <span>Kaynak: TCMB · {formatDisplayDate(resolvedDateStr)}</span>
                  </div>
                )}
              </CardContent>
            </Card>

            <footer className="mt-14 pt-6" style={{ borderTop: '1px solid #D9D2C3' }}>
              <div
                className="grid grid-cols-1 md:grid-cols-3 gap-6 text-[12px]"
                style={{ color: '#6B6849' }}
              >
                <div>
                  <p
                    className="tcmb-mono uppercase mb-2 text-[10px]"
                    style={{ letterSpacing: '0.22em' }}
                  >
                    Veri
                  </p>
                  <p className="tcmb-display italic text-[14px]" style={{ color: '#0B1220' }}>
                    TCMB resmi günlük bülten verileri
                  </p>
                </div>
                <div>
                  <p
                    className="tcmb-mono uppercase mb-2 text-[10px]"
                    style={{ letterSpacing: '0.22em' }}
                  >
                    Yayın
                  </p>
                  <p className="tcmb-display italic text-[14px]" style={{ color: '#0B1220' }}>
                    Hafta sonu ve resmi tatillerde yayımlanmaz.
                  </p>
                </div>
                <div>
                  <p
                    className="tcmb-mono uppercase mb-2 text-[10px]"
                    style={{ letterSpacing: '0.22em' }}
                  >
                    Not
                  </p>
                  <p className="tcmb-display italic text-[14px]" style={{ color: '#0B1220' }}>
                    Efektif kurlar banknote işlemleri için referans değerlerdir.
                  </p>
                </div>
              </div>
              <p
                className="tcmb-mono text-[10px] uppercase text-center mt-10"
                style={{ color: '#B5AE96', letterSpacing: '0.32em' }}
              >
                — Son —
              </p>
            </footer>
          </>
        )}
      </div>
    </div>
  );
}
