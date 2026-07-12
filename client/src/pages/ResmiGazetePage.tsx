import { useState, useEffect, useCallback } from 'react';
import { useSEO } from '@/hooks/useSEO';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Search, RefreshCw, FileText, ExternalLink, Loader2 } from 'lucide-react';

interface Decision {
  title: string;
  url: string;
  type: 'pdf' | 'html';
}

const BASE_URL = 'https://resmigazete.gov.tr';

function formatDate(date: Date): string {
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
  return date.getDate() + ' ' + months[date.getMonth()] + ' ' + date.getFullYear();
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

    const d = new Date(dateStr);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');

    setLoading(true);
    setError(null);

    try {
      const response = await fetch(`/api/resmi-gazete/${y}/${m}/${day}`);
      if (!response.ok) {
        throw new Error('Veriler yüklenemedi');
      }
      const data = await response.json();
      const html = data.html;

      const parser = new DOMParser();
      const doc = parser.parseFromString(html, 'text/html');
      const links = doc.querySelectorAll('a[href]');
      const seen = new Set<string>();
      const results: Decision[] = [];

      links.forEach((a) => {
        const href = a.getAttribute('href') || '';
        const text = a.textContent?.trim() || '';

        if (
          (href.includes('.htm') || href.includes('.pdf')) &&
          text.length > 15 &&
          !text.toLowerCase().includes('javascript') &&
          !seen.has(href)
        ) {
          seen.add(href);
          const fullUrl = href.startsWith('http') ? href : BASE_URL + href;
          results.push({
            title: text.replace(/\s+/g, ' ').trim(),
            url: fullUrl,
            type: href.toLowerCase().includes('.pdf') ? 'pdf' : 'html',
          });
        }
      });

      setDecisions(results);
    } catch (err) {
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
              <h1 className="text-3xl font-bold">Resmi Gazete Günlük Kararlar</h1>
              <p className="text-teal-200 mt-2">
                Seçtiğiniz tarihte yayımlanan tüm kararları listeler
              </p>
            </div>
            <span className="px-4 py-2 bg-teal-500/20 border border-teal-400/30 rounded-full text-teal-300 font-bold text-sm">
              resmigazete.gov.tr
            </span>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 -mt-6">
        <div className="bg-gradient-to-br from-teal-500 via-cyan-500 to-blue-600 rounded-2xl shadow-xl p-6 mb-6 text-white">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <p className="text-white/80 text-sm font-medium mb-1">Günün Resmi Gazetesi</p>
              <h2 className="text-2xl font-bold">
                {selectedDate ? formatDate(new Date(selectedDate)) : formatDate(new Date())}
              </h2>
              <p className="text-white/70 text-sm mt-1">
                {loading ? 'Yükleniyor...' : `${filteredDecisions.length} adet karar yayımlandı`}
              </p>
            </div>
            <div className="flex items-center gap-3">
              <div className="text-right">
                <p className="text-white/60 text-xs">Kaynak</p>
                <p className="text-white font-semibold text-sm">resmigazete.gov.tr</p>
              </div>
              <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
                <FileText className="h-6 w-6 text-white" />
              </div>
            </div>
          </div>
        </div>

        <Card className="shadow-lg border-0">
          <CardContent className="p-6">
            <div className="bg-sky-50 border border-sky-200 rounded-xl p-4 mb-6">
              <p className="text-sm text-sky-700">
                <strong>Bilgi:</strong> Veriler doğrudan Resmi Gazete web sitesinden çekilir.
                Hesaplama ve bilgilendirme amaçlıdır.
              </p>
            </div>

            <div className="flex flex-col md:flex-row gap-3 mb-4">
              <input
                type="date"
                value={selectedDate}
                max={formatInputDate(new Date())}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="h-11 px-3 border border-slate-200 rounded-lg bg-white text-slate-800 focus:ring-2 focus:ring-teal-500 focus:border-teal-500"
              />
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <Input
                  placeholder="Karar ara..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 h-11"
                />
              </div>
              <Button
                onClick={() => fetchDecisions(selectedDate)}
                disabled={loading}
                className="bg-teal-600 hover:bg-teal-700"
              >
                <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
                Yenile
              </Button>
            </div>

            {error && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm mb-4">
                {error}
              </div>
            )}

            <div className="border border-slate-200 rounded-xl overflow-hidden">
              <div className="bg-slate-50 border-b border-slate-200 px-4 py-3 flex justify-between items-center">
                <h2 className="font-semibold text-slate-800">
                  {loading ? 'Yükleniyor...' : `${filteredDecisions.length} Karar`}
                </h2>
                <span className="text-sm text-slate-500">
                  {selectedDate ? formatDate(new Date(selectedDate)) : ''}
                </span>
              </div>

              <div className="max-h-[500px] overflow-y-auto">
                {loading ? (
                  <div className="flex flex-col items-center justify-center py-12">
                    <Loader2 className="h-8 w-8 text-teal-600 animate-spin mb-3" />
                    <p className="text-slate-500">Yükleniyor...</p>
                  </div>
                ) : filteredDecisions.length === 0 ? (
                  <div className="text-center py-12 text-slate-500">
                    {decisions.length === 0 ? 'Bu tarihte karar bulunamadı.' : 'Arama sonucu boş.'}
                  </div>
                ) : (
                  filteredDecisions.map((decision, index) => (
                    <div
                      key={index}
                      className="flex items-start gap-3 px-4 py-3 border-b border-slate-100 last:border-b-0 hover:bg-slate-50 transition-colors"
                    >
                      <div className="w-8 h-8 bg-sky-100 rounded-lg flex items-center justify-center shrink-0">
                        <FileText className="h-4 w-4 text-sky-600" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-slate-800 leading-relaxed">
                          {decision.title}
                        </p>
                        <a
                          href={decision.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-xs text-sky-600 hover:text-sky-800 mt-1 font-medium"
                        >
                          {decision.type === 'pdf' ? '📄 PDF' : '📑 HTML'} - Resmi Gazete'de Aç
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            <p className="text-center text-sm text-slate-500 mt-6">
              Veriler resmigazete.gov.tr'den alınmaktadır. Resmî işlemler için orijinal kaynağı
              kontrol edin.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
