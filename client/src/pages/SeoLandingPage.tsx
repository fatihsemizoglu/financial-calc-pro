import { useState, useEffect, useMemo } from 'react';
import { useRoute } from 'wouter';
import { useQuery } from '@tanstack/react-query';
import { ArrowRight, Calculator, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useSEO } from '@/hooks/useSEO';
import { db } from '@/lib/api';
import { parseFields, parseFormula, safeEval, type CalcField } from '@/lib/formulaEngine';

type LandingFaq = { question: string; answer: string };
function faqOf(landing?: { faq?: LandingFaq[] | null } | null): LandingFaq[] | null {
  const list = landing?.faq;
  return Array.isArray(list) ? list : null;
}

/**
 * Programmatik SEO landing sayfası (/hesapla/:slug).
 * Hesaplayıcıyı landing'e özel varsayılan girdilerle gösterir + FAQ + intro.
 */
export default function SeoLandingPage() {
  const [, routeParams] = useRoute('/hesapla/:slug');
  const slug = (routeParams as { slug: string } | null)?.slug;

  const { data, isLoading, isError } = useQuery({
    queryKey: ['seo-landing', slug],
    queryFn: () => db.seoLandings.getBySlug(slug!),
    enabled: !!slug,
    staleTime: 10 * 60 * 1000,
  });

  const landing = data?.landing;
  const calc = landing?.calculation;
  const fields: CalcField[] = useMemo(() => parseFields(calc?.fields), [calc?.fields]);
  const formula = useMemo(() => parseFormula(calc?.formula), [calc?.formula]);

  const [formData, setFormData] = useState<Record<string, string>>({});
  const [results, setResults] = useState<Record<string, number | string> | null>(null);

  // Landing'e özel varsayılan girdilerle formu başlat
  useEffect(() => {
    if (!landing) return;
    const defaults: Record<string, string> = {};
    fields.forEach((f) => {
      const preset = landing.defaultInputs?.[f.name];
      defaults[f.name] = preset ?? '';
    });
    setFormData(defaults);
  }, [landing, fields]);

  const calculate = () => {
    const calculated: Record<string, number | string> = {};
    Object.entries(formula).forEach(([key, expr]) => {
      let result = expr;
      Object.entries(formData).forEach(([field, value]) => {
        result = result.replace(new RegExp(`\\{${field}\\}`, 'g'), value);
      });
      try {
        calculated[key] = safeEval(result);
      } catch {
        calculated[key] = 'Hata';
      }
    });
    setResults(calculated);
  };

  // Varsayılan girdilerle otomatik hesapla
  useEffect(() => {
    if (fields.length > 0 && Object.keys(formData).length > 0) calculate();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [formData]);

  useSEO({
    title: landing?.metaTitle || landing?.title,
    description: landing?.metaDescription || undefined,
    canonical: landing ? `https://financialcalcpro.com/hesapla/${landing.slug}` : undefined,
    schema:
      faqOf(landing) && faqOf(landing)!.length > 0
        ? {
            '@context': 'https://schema.org',
            '@type': 'FAQPage',
            mainEntity: faqOf(landing)!.map((item) => ({
              '@type': 'Question',
              name: item.question,
              acceptedAnswer: { '@type': 'Answer', text: item.answer },
            })),
          }
        : undefined,
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <Loader2 className="h-8 w-8 animate-spin text-violet-600" />
      </div>
    );
  }

  if (isError || !landing || !calc) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center">
        <h1 className="text-2xl font-bold text-slate-900">Sayfa bulunamadı</h1>
        <Button className="mt-6" onClick={() => (window.location.href = '/hesaplamalar')}>
          Hesaplamalara Dön
        </Button>
      </div>
    );
  }

  const faq = landing.faq ?? [];

  return (
    <div className="bg-gradient-to-b from-slate-50 to-white min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <nav className="text-sm text-slate-500 mb-4">
          <a href="/hesaplamalar" className="hover:text-violet-600">
            Hesaplamalar
          </a>
          <span className="mx-2">/</span>
          <span className="text-slate-900 font-medium">{landing.title}</span>
        </nav>

        <h1 className="text-2xl sm:text-4xl font-bold text-slate-900 mb-4 break-words">
          {landing.title}
        </h1>

        {landing.intro && (
          <p className="text-slate-600 leading-relaxed max-w-3xl mb-8">{landing.intro}</p>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <Card className="bg-white shadow-xl border-0 overflow-hidden rounded-2xl">
              <div className="h-1.5 bg-gradient-to-r from-violet-500 via-purple-500 to-indigo-500" />
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-3 text-lg sm:text-xl">
                  <span className="p-2.5 bg-gradient-to-br from-violet-500 to-indigo-600 rounded-xl">
                    <Calculator className="h-6 w-6 text-white" />
                  </span>
                  <span className="text-slate-900">{calc.title}</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="p-4 sm:p-6 pt-0 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {fields.map((f) => (
                    <div key={f.name} className="space-y-1">
                      <label className="text-sm font-medium text-slate-700">{f.label}</label>
                      <input
                        type={f.type === 'number' ? 'number' : 'text'}
                        value={formData[f.name] ?? ''}
                        onChange={(e) =>
                          setFormData((prev) => ({ ...prev, [f.name]: e.target.value }))
                        }
                        className="w-full rounded-lg bg-slate-50 border border-slate-200 px-3 py-2 text-sm focus:border-violet-500 focus:ring-violet-500 outline-none"
                      />
                    </div>
                  ))}
                </div>
                <Button
                  onClick={calculate}
                  className="w-full rounded-lg text-white bg-gradient-to-r from-violet-600 via-purple-600 to-indigo-600 hover:from-violet-700 hover:via-purple-700 hover:to-indigo-700"
                >
                  Hesapla
                </Button>
                {results && (
                  <div className="rounded-xl bg-violet-50 border border-violet-100 p-4 space-y-1">
                    {Object.entries(results).map(([key, value]) => (
                      <div key={key} className="flex justify-between text-sm">
                        <span className="text-slate-600 capitalize">{key}</span>
                        <span className="font-bold text-slate-900">{String(value)}</span>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          <div className="space-y-6">
            {faq.length > 0 && (
              <Card className="bg-white shadow-lg border-0 rounded-2xl">
                <CardContent className="p-5 space-y-4">
                  <h2 className="font-bold text-slate-900">Sık Sorulan Sorular</h2>
                  {faq.map((item, idx) => (
                    <div key={idx}>
                      <p className="font-semibold text-sm text-slate-900">{item.question}</p>
                      <p className="text-sm text-slate-600 mt-1 leading-relaxed">{item.answer}</p>
                    </div>
                  ))}
                </CardContent>
              </Card>
            )}

            <Card className="bg-white shadow-lg border-0 rounded-2xl">
              <CardContent className="p-5">
                <h2 className="font-bold text-slate-900 mb-2">Diğer hesaplamalar</h2>
                <a
                  href={`/hesaplama/${calc.slug}`}
                  className="inline-flex items-center gap-1.5 text-violet-600 font-medium text-sm hover:underline"
                >
                  {calc.title} aracına git <ArrowRight className="h-4 w-4" />
                </a>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
