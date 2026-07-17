import { useState, useEffect, useCallback } from 'react';
import { useSEO } from '@/hooks/useSEO';
import { Input } from '@/components/ui/input';
import { Search, RefreshCw, FileText, ExternalLink, Loader2 } from 'lucide-react';

interface Decision {
  title: string;
  url: string;
  type: 'pdf' | 'html';
}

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

const TURKISH_DAY = (dateStr: string): string => {
  const y = parseInt(dateStr.split('-')[0] ?? '1970', 10);
  const m = parseInt(dateStr.split('-')[1] ?? '1', 10);
  const d = parseInt(dateStr.split('-')[2] ?? '1', 10);
  const days = ['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi'];
  const dt = new Date(Date.UTC(y, m - 1, d));
  return days[dt.getUTCDay()] ?? '';
};

function formatDisplayDate(dateStr: string): string {
  const y = parseInt(dateStr.split('-')[0] ?? '1970', 10);
  const m = parseInt(dateStr.split('-')[1] ?? '1', 10);
  const d = parseInt(dateStr.split('-')[2] ?? '1', 10);
  return `${d} ${MONTHS[m - 1]} ${y}`;
}

function formatInputDate(date: Date): string {
  return (
    date.getFullYear() +
    '-' +
    String(date.getMonth() + 1).padStart(2, '0') +
    '-' +
    String(date.getDate()).padStart(2, '0')
  );
}

const monoStyle: React.CSSProperties = {
  fontFamily: "'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, monospace",
  fontVariantNumeric: 'tabular-nums',
  fontFeatureSettings: '"tnum", "zero"',
};

const cssBlock = `
.rg-mono { font-family: 'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, monospace; font-variant-numeric: tabular-nums; font-feature-settings: 'tnum', 'zero'; }
.rg-display { font-family: 'Fraunces', Georgia, serif; font-optical-sizing: auto; font-variation-settings: 'opsz' 144, 'SOFT' 30; letter-spacing: -0.02em; }
.rg-row { border-bottom: 1px solid #D8CDB7; transition: background-color .15s ease, box-shadow .15s ease; }
.rg-row:hover { background-color: rgba(92, 26, 27, 0.04); box-shadow: inset 3px 0 0 0 #A8862E; }
.rg-row:last-child { border-bottom: 0; }
.rg-stamp {
  width: 116px;
  height: 116px;
  border: 2px solid #5C1A1B;
  border-radius: 50%;
  display: inline-flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  position: relative;
  text-align: center;
  color: #5C1A1B;
  background:
    radial-gradient(circle at center, transparent 38%, rgba(92, 26, 27, 0.10) 39%, rgba(92, 26, 27, 0.10) 42%, transparent 43%),
    transparent;
}
.rg-stamp::before {
  content: '';
  position: absolute;
  inset: 4px;
  border: 1px solid #5C1A1B;
  border-radius: 50%;
}
.rg-date {
  background: transparent;
  border: 1px solid #3A0F11;
  padding: 9px 12px;
  outline: none;
  color: #1A0E0E;
  border-radius: 0;
  font-size: 14px;
}
.rg-date:focus { border-color: #A8862E; box-shadow: 0 0 0 3px rgba(168, 134, 46, 0.18); }
.rg-refresh {
  border: 1px solid #5C1A1B;
  background: #5C1A1B;
  color: #F5EFE3;
  padding: 10px 16px;
  letter-spacing: 0.10em;
  text-transform: uppercase;
  font-size: 11px;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  font-family: 'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, monospace;
}
.rg-refresh:hover { background: #A8862E; border-color: #A8862E; }
.rg-refresh:disabled { opacity: 0.5; cursor: not-allowed; }
`;

export default function ResmiGazetePage() {
  const [selectedDate, setSelectedDate] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [decisions, setDecisions] = useState<Decision[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useSEO({
    title: 'Resmi Gazete Günlük Kararlar | FinancialCalcPro',
    description: 'Seçtiğiniz tarihte yayımlanan Resmi Gazete kararlarını listeler.',
    keywords: ['resmi gazete', 'kararlar', 'mevzuat', 'kanun', 'tebliğ'],
  });

  const fetchDecisions = useCallback(async (dateStr: string) => {
    if (!dateStr) return;
    const parts = dateStr.split('-');
    const y = parts[0] ?? '';
    const m = parts[1] ?? '';
    const d = parts[2] ?? '';

    setLoading(true);
    setError(null);

    try {
      const response = await fetch(`/api/resmi-gazete/${y}/${m}/${d}`);
      if (!response.ok) {
        throw new Error(`Veriler yüklenemedi (${response.status})`);
      }
      const data = await response.json();
      const results: Decision[] = Array.isArray(data.decisions) ? data.decisions : [];
      setDecisions(results);
    } catch {
      setError('Veriler yüklenemedi. Lütfen daha sonra tekrar deneyin.');
      setDecisions([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const today = new Date();
    setSelectedDate(formatInputDate(today));
  }, []);

  useEffect(() => {
    if (selectedDate) {
      fetchDecisions(selectedDate);
    }
  }, [selectedDate, fetchDecisions]);

  const filteredDecisions = decisions.filter(
    (d) =>
      !searchQuery ||
      d.title.toLocaleLowerCase('tr-TR').includes(searchQuery.toLocaleLowerCase('tr-TR')),
  );

  const issueNo = (() => {
    const day = parseInt(selectedDate.split('-')[2] ?? '0', 10);
    return day > 0
      ? `${new Date(selectedDate).getFullYear()} · ${String(day).padStart(4, '0')}`
      : '—';
  })();

  return (
    <div className="min-h-screen" style={{ backgroundColor: '#F5EFE3', color: '#1A0E0E' }}>
      <style dangerouslySetInnerHTML={{ __html: cssBlock }} />

      <div
        style={{
          backgroundColor: '#5C1A1B',
          color: '#F5EFE3',
          borderBottom: '4px solid #A8862E',
        }}
      >
        <div className="max-w-[920px] mx-auto px-6 lg:px-8 py-10 lg:py-14">
          <div
            className="flex items-baseline justify-between pb-3 mb-8"
            style={{ borderBottom: '1px solid rgba(168, 134, 46, 0.45)' }}
          >
            <p
              className="rg-mono text-[10px] uppercase"
              style={{ letterSpacing: '0.32em', opacity: 0.7 }}
            >
              T.C. · Resmî Gazete
            </p>
            <p
              className="rg-mono text-[10px] uppercase"
              style={{ letterSpacing: '0.32em', opacity: 0.7 }}
            >
              FinancialCalcPro · Günlük Bülten
            </p>
          </div>

          <div className="flex items-start justify-between gap-8 flex-wrap">
            <div className="flex-1 min-w-[260px]">
              <h1
                className="rg-display"
                style={{
                  fontSize: 'clamp(40px, 6vw, 64px)',
                  lineHeight: 0.96,
                  fontWeight: 500,
                  letterSpacing: '-0.03em',
                }}
              >
                Resmî Gazete
                <br />
                <span style={{ fontStyle: 'italic', fontWeight: 400 }}>Günlük Kararlar</span>
              </h1>
              <p
                className="mt-5 max-w-[520px]"
                style={{
                  color: 'rgba(245, 239, 227, 0.78)',
                  fontSize: '15px',
                  lineHeight: 1.55,
                }}
              >
                Seçtiğiniz tarihte yayımlanan tüm karar, tebliğ ve duyuruları tek bir sayfada
                görüntüleyin.
              </p>
            </div>

            <div className="rg-stamp shrink-0">
              <span className="rg-mono" style={{ fontSize: '9px', letterSpacing: '0.22em' }}>
                T.C.
              </span>
              <span
                className="rg-display"
                style={{
                  fontStyle: 'italic',
                  fontWeight: 500,
                  fontSize: '22px',
                  lineHeight: 1,
                  marginTop: '2px',
                }}
              >
                Mühür
              </span>
              <span
                className="rg-mono"
                style={{ fontSize: '9px', letterSpacing: '0.18em', marginTop: '4px' }}
              >
                {issueNo}
              </span>
              <span
                className="rg-mono"
                style={{
                  fontSize: '8px',
                  letterSpacing: '0.32em',
                  marginTop: '2px',
                  opacity: 0.75,
                }}
              >
                ★ ★ ★
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-[920px] mx-auto px-6 lg:px-8 -mt-6 pb-20">
        <section
          className="grid grid-cols-1 md:grid-cols-12 gap-6 py-6"
          style={{ borderBottom: '1px solid #3A0F11' }}
        >
          <div className="md:col-span-4">
            <label
              className="rg-mono text-[10px] uppercase block mb-2"
              style={{ color: '#A8862E', letterSpacing: '0.24em' }}
            >
              Tarih
            </label>
            <input
              type="date"
              value={selectedDate}
              max={formatInputDate(new Date())}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="rg-date w-full"
              style={monoStyle}
            />
          </div>

          <div className="md:col-span-5">
            <label
              className="rg-mono text-[10px] uppercase block mb-2"
              style={{ color: '#A8862E', letterSpacing: '0.24em' }}
            >
              Karar Ara
            </label>
            <div className="relative">
              <Search
                className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4"
                style={{ color: '#A8862E' }}
              />
              <Input
                placeholder="Karar başlığında ara…"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full"
                style={{
                  ...monoStyle,
                  backgroundColor: 'transparent',
                  border: '1px solid #3A0F11',
                  borderRadius: 0,
                  padding: '10px 12px 10px 36px',
                  color: '#1A0E0E',
                  fontSize: '14px',
                }}
              />
            </div>
          </div>

          <div className="md:col-span-3 flex md:justify-end items-end">
            <button
              type="button"
              onClick={() => fetchDecisions(selectedDate)}
              disabled={loading}
              className="rg-refresh"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
              Yenile
            </button>
          </div>
        </section>

        {/* Issue placard */}
        <header
          className="flex flex-wrap items-baseline justify-between gap-3 pt-10 pb-6"
          style={{ borderBottom: '2px solid #1A0E0E' }}
        >
          <div>
            <p
              className="rg-mono text-[10px] uppercase mb-1"
              style={{ color: '#A8862E', letterSpacing: '0.32em' }}
            >
              Günün Sayısı
            </p>
            <p
              className="rg-display"
              style={{
                fontSize: 'clamp(30px, 4vw, 44px)',
                lineHeight: 1,
                fontWeight: 500,
                letterSpacing: '-0.02em',
              }}
            >
              {selectedDate ? formatDisplayDate(selectedDate) : '—'}
              <span
                className="rg-mono"
                style={{
                  fontSize: '12px',
                  color: '#A8862E',
                  marginLeft: '12px',
                  letterSpacing: '0.18em',
                  textTransform: 'uppercase',
                  verticalAlign: 'middle',
                }}
              >
                {selectedDate ? TURKISH_DAY(selectedDate) : ''}
              </span>
            </p>
          </div>
          <p
            className="rg-mono text-[11px] uppercase"
            style={{ color: '#5C1A1B', letterSpacing: '0.22em' }}
          >
            {loading ? 'Yükleniyor…' : `${filteredDecisions.length} karar yayımlandı`}
          </p>
        </header>

        {error && (
          <div
            className="mt-8 tcmb-display italic text-center py-10"
            style={{
              borderTop: '1px solid #5C1A1B',
              borderBottom: '1px solid #5C1A1B',
              color: '#5C1A1B',
            }}
          >
            <p className="text-xl">Veriler yüklenemedi</p>
            <p
              className="rg-mono text-[12px] mt-2"
              style={{ letterSpacing: '0.14em', textTransform: 'uppercase', fontStyle: 'normal' }}
            >
              Lütfen tekrar deneyin
            </p>
          </div>
        )}

        {!error && (
          <div className="mt-2">
            {loading ? (
              <div className="py-20 flex flex-col items-center justify-center">
                <Loader2 className="h-7 w-7 animate-spin mb-4" style={{ color: '#5C1A1B' }} />
                <p
                  className="rg-mono text-[12px] uppercase"
                  style={{ color: '#A8862E', letterSpacing: '0.24em' }}
                >
                  Yanıt bekleniyor…
                </p>
              </div>
            ) : filteredDecisions.length === 0 ? (
              <div className="rg-display italic text-center py-16" style={{ color: '#A8862E' }}>
                <p className="text-2xl">
                  {decisions.length === 0 ? 'Bu tarihte karar yayımlanmadı' : 'Arama sonucu boş'}
                </p>
              </div>
            ) : (
              <ul className="divide-y" style={{ borderColor: '#D8CDB7' }}>
                {filteredDecisions.map((decision, index) => (
                  <li key={index} className="rg-row py-5 px-1">
                    <div className="flex items-start gap-5">
                      <span
                        className="rg-mono shrink-0"
                        style={{
                          fontSize: '11px',
                          letterSpacing: '0.18em',
                          color: '#A8862E',
                          minWidth: '52px',
                          paddingTop: '4px',
                        }}
                      >
                        № {String(index + 1).padStart(3, '0')}
                      </span>
                      <div
                        className="shrink-0 flex items-center justify-center"
                        style={{
                          width: '32px',
                          height: '32px',
                          border: '1px solid #5C1A1B',
                          color: '#5C1A1B',
                        }}
                      >
                        <FileText className="h-4 w-4" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p
                          className="text-[15px] leading-snug"
                          style={{ color: '#1A0E0E', fontWeight: 500 }}
                        >
                          {decision.title}
                        </p>
                        <a
                          href={decision.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 mt-2 text-[12px]"
                          style={{
                            color: '#5C1A1B',
                            letterSpacing: '0.06em',
                            textDecoration: 'underline',
                            textUnderlineOffset: '3px',
                          }}
                        >
                          {decision.type === 'pdf' ? 'PDF' : 'HTML'} · Resmî Gazete'de aç
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

        <footer className="mt-16 pt-6" style={{ borderTop: '1px solid #D8CDB7' }}>
          <p
            className="rg-mono text-[10px] uppercase text-center"
            style={{ color: '#A8862E', letterSpacing: '0.32em' }}
          >
            — Son —
          </p>
          <p
            className="text-center mt-4 rg-display italic text-[13px]"
            style={{ color: '#1A0E0E' }}
          >
            Veriler <span style={{ fontWeight: 500 }}>resmigazete.gov.tr</span> üzerinden
            çekilmektedir. Resmî işlemler için orijinal kaynağı kontrol edin.
          </p>
        </footer>
      </div>
    </div>
  );
}
