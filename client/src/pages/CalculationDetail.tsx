/**
 * Calculation detail page with intentional useEffect/useCallback patterns.
 * The exhaustive-deps warnings are accepted - this page uses debouncing and
 * refs that should not trigger re-renders.
 */
/* eslint-disable react-hooks/exhaustive-deps */
import { useRoute } from 'wouter';
import { useQuery } from '@tanstack/react-query';
import React, { useState, useEffect, useRef, useCallback } from 'react';
import DOMPurify from 'dompurify';
import { Calculator, AlertCircle, ArrowRight, Lightbulb, BookOpen, HelpCircle } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Breadcrumb } from '@/components/ui/breadcrumb';
import { useToast } from '@/hooks/use-toast';
import { CalculatorSEO } from '@/components/EnhancedSEO';
import { ShareCard } from '@/components/ShareCard';
import { UserCalculationTools } from '@/components/UserCalculationTools';
import { CalculationComments } from '@/components/CalculationComments';
import { parseFields, safeEval } from '@/lib/formulaEngine';
import { buildShareUrl, readShareStateFromUrl } from '@/lib/shareState';
import { motion } from 'framer-motion';
import type { Calculation } from '@shared/schema';
import { CalcDetailHeader, CalcDetailForm, CalcDetailResult } from './calculation-detail';
import { BankRateComparison } from '@/components/BankRateComparison';
import { printCalculationResults } from '@/lib/printExport';
import { FeedbackDialog } from '@/components/FeedbackDialog';
import { QuickAccessCalculatorCard } from '@/components/calculator/QuickAccessCalculatorCard';

// Icon mapping for categories
const categoryIcons: Record<string, any> = {
  kredi: 'Target',
  yatirim: 'TrendingUp',
  vergi: 'Lightbulb',
  muhasebe: 'BookOpen',
  genel: 'Zap',
};

// Color mapping for categories
const categoryColors: Record<string, string> = {
  kredi: 'from-blue-500 to-cyan-500',
  yatirim: 'from-green-500 to-emerald-500',
  vergi: 'from-amber-500 to-orange-500',
  muhasebe: 'from-rose-500 to-pink-500',
  genel: 'from-indigo-500 to-blue-500',
};

interface CalculationField {
  name: string;
  label: string;
  type: string;
  placeholder?: string;
  required?: boolean;
}

interface CalculationResult {
  [key: string]: number | string;
}

// Icon components map
const iconComponents: Record<string, React.ComponentType<{ className?: string }>> = {
  Target: (props: any) => <AlertCircle {...props} />,
  TrendingUp: (props: any) => <ArrowRight {...props} />,
  Lightbulb: (props: any) => <Lightbulb {...props} />,
  BookOpen: (props: any) => <BookOpen {...props} />,
  Zap: (props: any) => <Calculator {...props} />,
};

export default function CalculationDetail() {
  const [, routeParams] = useRoute('/hesaplama/:slug');
  const params = routeParams as { slug: string } | null;
  const slug = params?.slug;
  const { toast } = useToast();
  const [formData, setFormData] = useState<Record<string, string>>({});
  const [results, setResults] = useState<CalculationResult | null>(null);
  const [isAutoCalculated, setIsAutoCalculated] = useState(false);
  const hasAutoCalculated = useRef(false);
  const [feedbackDialogOpen, setFeedbackDialogOpen] = useState(false);

  const { data: calculation, isLoading } = useQuery<Calculation>({
    queryKey: slug ? [`/api/calculations/${slug}`] : [],
    enabled: !!slug,
    staleTime: 5 * 60 * 1000, // 5 dakika
  });

  // Fetch related calculations from same category
  const { data: relatedCalculations, isLoading: relatedLoading } = useQuery<Calculation[]>({
    // summary=true: list cards only need title/slug/description — avoid shipping
    // full custom_html/formula payloads for the whole category.
    queryKey: calculation?.categoryId
      ? [`/api/calculations/by-category-id/${calculation.categoryId}?summary=true`]
      : [],
    enabled: !!calculation?.categoryId,
    staleTime: 10 * 60 * 1000, // 10 dakika
  });

  // Fetch related blog posts for this calculation
  const { data: relatedArticles } = useQuery<any[]>({
    queryKey: calculation?.id ? [`/api/calculations/${calculation.id}/related-articles`] : [],
    enabled: !!calculation?.id,
    staleTime: 10 * 60 * 1000, // 10 dakika
  });

  // Track view count (fire-and-forget, once per page load)
  const viewTracked = useRef(false);
  useEffect(() => {
    if (slug && !viewTracked.current) {
      viewTracked.current = true;
      fetch(`/api/calculations/${slug}/view`, { method: 'POST' }).catch(() => {});
    }
  }, [slug]);

  // Get category styling
  const categorySlug = (calculation?.category?.toLowerCase() ||
    'genel') as keyof typeof categoryIcons;
  const categoryIconName = categoryIcons[categorySlug] || 'Zap';
  const categoryIcon = iconComponents[categoryIconName] || Calculator;
  const categoryColor = categoryColors[categorySlug] || 'from-indigo-500 to-blue-500';

  // Safely parse fields - handle empty strings, arrays, and invalid JSON
  const fields: CalculationField[] = parseFields(calculation?.fields) as CalculationField[];

  const handleCalculate = (isAuto: boolean = false) => {
    try {
      // Safely parse formula
      let formula: Record<string, string> = {};
      if (calculation?.formula) {
        const trimmedFormula = calculation.formula.trim();
        if (trimmedFormula && trimmedFormula !== '{}') {
          try {
            formula = JSON.parse(trimmedFormula);
          } catch {
            formula = {};
          }
        }
      }
      const calculatedResults: CalculationResult = {};

      const rateVars: Record<string, string> = {};

      Object.entries(formula).forEach(([key, expression]) => {
        let result = expression as string;
        Object.entries(formData).forEach(([field, value]) => {
          result = result.replace(new RegExp(`\\{${field}\\}`, 'g'), value);
        });
        Object.entries(rateVars).forEach(([varName, value]) => {
          result = result.replace(new RegExp(`\\{${varName}\\}`, 'g'), value);
        });
        try {
          calculatedResults[key] = safeEval(result);
        } catch {
          calculatedResults[key] = 'Hata';
        }
      });

      setResults(calculatedResults);
      setIsAutoCalculated(isAuto);

      // Save to calculation history + offline sync ONLY on explicit "Hesapla"
      // clicks. Auto-calculations fire on every keystroke (debounced 300ms) and
      // would otherwise hammer localStorage + IndexedDB + POST
      // /api/calculation-results with one write per typing pause.
      if (!isAuto && calculation && Object.keys(calculatedResults).length > 0) {
        // History and offline sync handled by calculation results API
      }

      if (!isAuto) {
        toast({
          title: 'Hesaplama Tamamlandı',
          description: 'Sonuçlar aşağıda gösterilmektedir.',
        });
      }
    } catch {
      if (!isAuto) {
        toast({
          title: 'Hesaplama Hatası',
          description: 'Lütfen tüm alanları doğru doldurun.',
          variant: 'destructive',
        });
      }
    }
  };

  // Reset auto-calculate flag when calculation changes (SPA navigation)
  useEffect(() => {
    hasAutoCalculated.current = false;
  }, [calculation?.slug]);

  // Prefill form from URL query params (e.g. from OCR scanner)
  useEffect(() => {
    if (!calculation || fields.length === 0) return;
    const params = new URLSearchParams(window.location.search);
    if (params.toString() === '') return;

    const prefill: Record<string, string> = {};
    const map: Record<string, string> = {
      gross: 'gross_salary',
      gross_salary: 'gross_salary',
      brut: 'gross_salary',
      net: 'net_salary',
      net_salary: 'net_salary',
      sgk: 'sgk_employee',
      sgk_employee: 'sgk_employee',
      incomeTax: 'income_tax',
      income_tax: 'income_tax',
      gelir_vergisi: 'income_tax',
      stampTax: 'stamp_tax',
      stamp_tax: 'stamp_tax',
      damga_vergisi: 'stamp_tax',
      unemployment: 'unemployment_insurance',
      unemployment_insurance: 'unemployment_insurance',
      issizlik: 'unemployment_insurance',
    };

    let hasAny = false;
    for (const [paramKey, value] of params.entries()) {
      const fieldName = map[paramKey] ?? paramKey;
      if (fields.some((f) => f.name === fieldName)) {
        prefill[fieldName] = value;
        hasAny = true;
      }
    }

    if (hasAny) {
      const merged: Record<string, string> = {};
      fields.forEach((f) => {
        merged[f.name] = prefill[f.name] ?? '';
      });
      setFormData(merged);
      // Mark as already auto-calculated so the existing effect doesn't override
      hasAutoCalculated.current = true;
    }

    // Share-state prefill: ?d=<base64url> (Feature #3 - URL ile Paylaşma)
    const shared = readShareStateFromUrl();
    if (shared?.fields) {
      const merged: Record<string, string> = {};
      fields.forEach((f) => {
        merged[f.name] = shared.fields?.[f.name] ?? '';
      });
      setFormData(merged);
      hasAutoCalculated.current = true;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [calculation?.slug, fields.length]);

  // Debounced auto-calculate as user types (after initial load)
  const debounceTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => {
    if (!calculation || !hasAutoCalculated.current) return;

    // Skip if all fields are empty (don't auto-calc on reset)
    const hasAnyValue = Object.values(formData).some((v) => v.trim() !== '');
    if (!hasAnyValue) return;

    if (debounceTimer.current) clearTimeout(debounceTimer.current);
    debounceTimer.current = setTimeout(() => handleCalculate(true), 300);

    return () => {
      if (debounceTimer.current) clearTimeout(debounceTimer.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [formData, calculation]);

  // Reset form and results
  const handleReset = useCallback(() => {
    const emptyForm: Record<string, string> = {};
    fields.forEach((f) => (emptyForm[f.name] = ''));
    setFormData(emptyForm);
    setResults(null);
    setIsAutoCalculated(false);
  }, [fields]);

  // Auto-calculate on page load - preserve scroll position
  useEffect(() => {
    if (calculation && fields.length > 0 && !hasAutoCalculated.current) {
      const scrollY = window.scrollY;
      hasAutoCalculated.current = true;

      const htmlElement = document.documentElement;
      const originalScrollBehavior = htmlElement.style.scrollBehavior;
      htmlElement.style.scrollBehavior = 'auto';

      const preventScroll = () => {
        window.scrollTo(0, scrollY);
      };

      const timer = setTimeout(() => {
        handleCalculate(true);

        requestAnimationFrame(preventScroll);
        setTimeout(preventScroll, 50);
        setTimeout(preventScroll, 150);
        setTimeout(preventScroll, 300);

        setTimeout(() => {
          htmlElement.style.scrollBehavior = originalScrollBehavior;
        }, 500);
      }, 100);

      return () => {
        clearTimeout(timer);
        htmlElement.style.scrollBehavior = originalScrollBehavior;
      };
    }
    return;
  }, [calculation, fields, handleCalculate]);

  // NOTE: iframe height management is now handled by CustomHtmlCalculator component
  // No need for ResizeObserver here as it was causing scroll issues

  const handlePrint = () => {
    printCalculationResults(calculation?.title || 'Hesaplama Sonucu');
  };

  const handleEmail = () => {
    const subject = encodeURIComponent(calculation?.title || 'Hesaplama');
    const body = encodeURIComponent(`${calculation?.title}\n\n${window.location.href}`);
    window.location.href = `mailto:?subject=${subject}&body=${body}`;
  };

  const handlePdfExport = async () => {
    if (!calculation) return;
    try {
      const fieldEntries = fields.map((f) => ({
        label: f.label,
        value: formData[f.name] || '-',
      }));
      // Lazy-load jsPDF/html2canvas only when the export is actually requested
      const { exportCalculationPdf } = await import('@/lib/pdfExport');
      await exportCalculationPdf({
        title: calculation.title,
        description: calculation.description || undefined,
        fields: fieldEntries,
        results: results || undefined,
        url: window.location.href,
      });
      toast({
        title: 'PDF İndirildi',
        description: 'Hesaplama sonucu PDF olarak kaydedildi.',
      });
    } catch {
      toast({
        title: 'Hata',
        description: 'PDF oluşturulamadı. Lütfen tekrar deneyin.',
        variant: 'destructive',
      });
    }
  };

  const handleExcelExport = async () => {
    if (!calculation) return;
    try {
      const sections = fields.map((f) => ({
        label: f.label,
        value: formData[f.name] || '-',
      }));
      // Lazy-load write-excel-file only when the export is actually requested
      const { exportCalculationExcel } = await import('@/lib/excelExport');
      await exportCalculationExcel({
        title: calculation.title,
        description: calculation.description || undefined,
        sections,
        results: results || undefined,
        fileName: calculation.slug || calculation.title,
      });
      toast({
        title: 'Excel İndirildi',
        description: 'Hesaplama sonucu Excel (.xlsx) olarak kaydedildi.',
      });
    } catch {
      toast({
        title: 'Hata',
        description: 'Excel oluşturulamadı. Lütfen tekrar deneyin.',
        variant: 'destructive',
      });
    }
  };

  const handleShareUrl = async () => {
    if (!calculation) return;
    const state = {
      v: 1 as const,
      fields: { ...formData },
      results: results || undefined,
    };
    const url = buildShareUrl(`/hesaplama/${calculation.slug}`, state);
    try {
      await navigator.clipboard.writeText(url);
      toast({
        title: 'Bağlantı Kopyalandı',
        description: 'Hesap durumunuzu içeren bağlantı panoya kopyalandı.',
      });
    } catch {
      toast({
        title: 'Bilgi',
        description: url,
      });
    }
  };

  if (isLoading) {
    return (
      <div className="bg-gradient-to-b from-slate-50 to-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <Skeleton className="h-8 w-64 mb-4" />
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2">
              <Card>
                <CardHeader>
                  <Skeleton className="h-6 w-3/4 mb-2" />
                  <Skeleton className="h-4 w-full" />
                </CardHeader>
                <CardContent className="space-y-4">
                  {[...Array(3)].map((_, i) => (
                    <div key={i}>
                      <Skeleton className="h-4 w-32 mb-2" />
                      <Skeleton className="h-10 w-full" />
                    </div>
                  ))}
                </CardContent>
              </Card>
            </div>
            <div>
              <Card>
                <CardHeader>
                  <Skeleton className="h-6 w-full" />
                </CardHeader>
              </Card>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!calculation) {
    return (
      <div className="bg-gradient-to-b from-slate-50 to-white flex items-center justify-center">
        <div className="text-center">
          <div className="w-24 h-24 mx-auto mb-6 bg-gradient-to-br from-slate-100 to-slate-200 rounded-full flex items-center justify-center">
            <Calculator className="h-12 w-12 text-slate-300" />
          </div>
          <h1 className="text-3xl font-bold text-slate-900 mb-4">Hesaplama Bulunamadı</h1>
          <p className="text-slate-500 mb-8">Aradığınız hesaplama aracı mevcut değil.</p>
          <Button
            size="lg"
            onClick={() => (window.location.href = '/')}
            className="bg-gradient-to-r from-violet-500 to-purple-600 text-white"
          >
            Ana Sayfaya Dön
          </Button>
        </div>
      </div>
    );
  }

  return (
    <>
      <CalculatorSEO
        title={`${calculation.title} Hesaplama`}
        description={
          calculation.description ||
          `${calculation.title} hesaplama aracı ile kolay ve hızlı finansal hesaplamalar yapın. Profesyonel sonuçlar alın.`
        }
        keywords={[
          calculation.title.toLowerCase(),
          'hesaplama aracı',
          'finansal hesaplama',
          calculation.category || 'matematik',
        ]}
        category={calculation.category || 'Hesaplama'}
        faq={
          calculation.faq && calculation.faq.length > 0
            ? calculation.faq
            : [
                {
                  question: `${calculation.title} nasıl hesaplanır?`,
                  answer:
                    calculation.description ||
                    `${calculation.title} aracımıza gerekli bilgileri girdikten sonra "Hesapla" butonuna tıklayarak anında sonuç alabilirsiniz.`,
                },
                {
                  question: `${calculation.title} ücretsiz mi?`,
                  answer:
                    'Evet, FinancialCalcPro üzerindeki tüm hesaplama araçları tamamen ücretsizdir. Kayıt olmadan, sınırsız kullanabilirsiniz.',
                },
                {
                  question: `${calculation.title} sonuçları doğru mu?`,
                  answer:
                    'Hesaplama sonuçlarımız güncel mevzuat ve piyasa verilerine dayanır. Sonuçlar profesyonel düzeyde doğruluk sağlar ancak nihai kararlarınız için bir uzmana danışmanızı öneririz.',
                },
              ]
        }
      />

      <div className="bg-white overflow-x-hidden">
        <div className="container mx-auto max-w-full px-3 pt-4 sm:px-4 sm:pt-6">
          <Breadcrumb
            items={[
              {
                name: calculation.category || 'Hesaplama',
                href: categorySlug ? `/kategori/${categorySlug}` : '/hesaplamalar',
              },
              { name: calculation.title },
            ]}
          />
        </div>
        <CalcDetailHeader
          calculation={calculation}
          slug={slug || ''}
          categoryColor={categoryColor}
          categoryIcon={categoryIcon}
          categorySlug={categorySlug}
        />

        <div className="container mx-auto max-w-full px-3 pb-12 sm:px-4">
          {/* Centered layout - similar to BlogDetail */}
          <div className="mx-auto w-full max-w-4xl min-w-0 space-y-6 sm:space-y-8">
            {/* Main Calculation Content */}
            <div className="min-w-0 space-y-4">
              {/* Standard Calculation Form - Hide for Python */}
              {calculation.calculationType !== 'python' && (
                <>
                  <CalcDetailForm
                    calculation={calculation}
                    fields={fields}
                    formData={formData}
                    setFormData={setFormData}
                    categoryColor={categoryColor}
                    onCalculate={() => handleCalculate(false)}
                    onReset={handleReset}
                  />
                  <CalcDetailResult
                    results={results}
                    isAutoCalculated={isAutoCalculated}
                    title={calculation?.title}
                    slug={calculation?.slug}
                  />
                  {/* Güncel banka oranları — kredi/mevduat hesaplamalarında gelir modeli */}
                  {calculation?.slug && <BankRateComparison slug={calculation.slug} />}
                </>
              )}

              {/* Social Media & Actions - Show for custom_html or when results exist */}
              {(calculation.calculationType === 'custom_html' || results) && (
                <ShareCard
                  title={calculation.title}
                  description={
                    calculation.description ||
                    `Bu hesaplama aracını kullanarak ${calculation.title} hesaplaması yapabilirsiniz.`
                  }
                  onPrint={handlePrint}
                  onEmail={handleEmail}
                  onPdfExport={results ? handlePdfExport : undefined}
                  onExcelExport={results ? handleExcelExport : undefined}
                  onShareUrl={() => handleShareUrl()}
                  onFeedback={() => setFeedbackDialogOpen(true)}
                  slug={calculation.slug}
                />
              )}

              {/* Hesap Geçmişim + Favoriler — yalnızca giriş yapmış kullanıcılara görünür */}
              <UserCalculationTools
                calculationId={calculation.id}
                calculationTitle={calculation.title}
                inputs={formData}
                results={results}
              />

              {/* Yorumlar & Puanlama — moderasyonlu, 1-5 yıldız */}
              <CalculationComments
                calculationId={calculation.id}
                calculationSlug={calculation.slug}
                calculationTitle={calculation.title}
              />

              {/* Sık Sorulan Sorular — calculation.faq (FAQPage structured data ile senkron) */}
              {calculation.faq && calculation.faq.length > 0 && (
                <Card className="bg-white shadow-xl border-0 overflow-hidden rounded-2xl max-w-full">
                  <div className="h-1.5 bg-gradient-to-r from-sky-500 via-cyan-500 to-teal-500" />
                  <CardHeader className="pb-3">
                    <CardTitle className="flex min-w-0 items-start gap-3 text-lg sm:items-center sm:text-xl">
                      <motion.div
                        whileHover={{ scale: 1.1, rotate: 5 }}
                        className="p-2.5 bg-gradient-to-br from-sky-500 to-cyan-600 rounded-xl"
                      >
                        <HelpCircle className="h-6 w-6 text-white" />
                      </motion.div>
                      <div className="min-w-0">
                        <span className="text-slate-900 break-words">Sık Sorulan Sorular</span>
                        <p className="text-sm font-normal text-slate-500 mt-0.5">
                          {calculation.title} hakkında merak edilenler
                        </p>
                      </div>
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="p-4 sm:p-6 pt-0">
                    <dl className="space-y-4">
                      {calculation.faq.map((item, idx) => (
                        <div
                          key={idx}
                          className="rounded-xl bg-slate-50 border border-slate-100 p-4"
                        >
                          <dt className="font-semibold text-slate-900 break-words">
                            {item.question}
                          </dt>
                          <dd className="mt-1.5 text-slate-700 leading-relaxed break-words">
                            {item.answer}
                          </dd>
                        </div>
                      ))}
                    </dl>
                  </CardContent>
                </Card>
              )}

              {/* Detaylı Açıklama - from calculation.explanation */}
              {calculation.explanation && calculation.explanation.trim() && (
                <Card className="bg-white shadow-xl border-0 overflow-hidden rounded-2xl max-w-full">
                  <div className="h-1.5 bg-gradient-to-r from-indigo-500 via-violet-500 to-purple-500" />
                  <CardHeader className="pb-3">
                    <CardTitle className="flex min-w-0 items-start gap-3 text-lg sm:items-center sm:text-xl">
                      <motion.div
                        whileHover={{ scale: 1.1, rotate: 5 }}
                        className="p-2.5 bg-gradient-to-br from-indigo-500 to-violet-600 rounded-xl"
                      >
                        <BookOpen className="h-6 w-6 text-white" />
                      </motion.div>
                      <div className="min-w-0">
                        <span className="text-slate-900 break-words">Detaylı Açıklama</span>
                        <p className="text-sm font-normal text-slate-500 mt-0.5">
                          Bu hesaplama aracı hakkında kapsamlı bilgi
                        </p>
                      </div>
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="p-4 sm:p-6 pt-0">
                    <div
                      className="fcp-responsive-content prose prose-slate max-w-none overflow-hidden break-words prose-headings:text-slate-900 prose-h2:text-xl prose-h2:font-bold prose-h2:mt-6 prose-h2:mb-3 sm:prose-h2:text-2xl prose-h3:text-base prose-h3:font-semibold prose-h3:mt-5 prose-h3:mb-2 sm:prose-h3:text-lg prose-p:text-slate-700 prose-p:leading-relaxed prose-p:my-3 prose-ul:my-3 prose-ol:my-3 prose-li:text-slate-700 prose-li:my-1 prose-table:my-4 prose-th:bg-slate-100 prose-th:text-slate-900 prose-th:font-semibold prose-th:p-2 prose-th:border prose-th:border-slate-200 prose-td:p-2 prose-td:border prose-td:border-slate-200 prose-code:bg-slate-100 prose-code:px-1.5 prose-code:py-0.5 prose-code:rounded prose-code:text-sm prose-code:font-mono prose-code:text-violet-700 prose-strong:text-slate-900 prose-a:text-violet-600 prose-a:no-underline hover:prose-a:underline prose-hr:my-6 prose-hr:border-slate-200"
                      dangerouslySetInnerHTML={{
                        __html: DOMPurify.sanitize(calculation.explanation, {
                          ALLOWED_TAGS: [
                            'p',
                            'br',
                            'strong',
                            'em',
                            'b',
                            'i',
                            'u',
                            's',
                            'h1',
                            'h2',
                            'h3',
                            'h4',
                            'h5',
                            'h6',
                            'ul',
                            'ol',
                            'li',
                            'a',
                            'span',
                            'div',
                            'table',
                            'thead',
                            'tbody',
                            'tfoot',
                            'tr',
                            'th',
                            'td',
                            'caption',
                            'colgroup',
                            'col',
                            'code',
                            'pre',
                            'kbd',
                            'samp',
                            'blockquote',
                            'q',
                            'cite',
                            'hr',
                            'img',
                            'sup',
                            'sub',
                            'mark',
                            'small',
                          ],
                          ALLOWED_ATTR: [
                            'href',
                            'title',
                            'target',
                            'rel',
                            'class',
                            'style',
                            'src',
                            'alt',
                            'width',
                            'height',
                            'colspan',
                            'rowspan',
                            'id',
                          ],
                          ALLOW_DATA_ATTR: false,
                        }),
                      }}
                    />
                  </CardContent>
                </Card>
              )}

              {/* Daha Detaylı Bilgi - Related Articles */}
              {relatedArticles && relatedArticles.length > 0 && (
                <Card className="bg-white shadow-xl border-0 overflow-hidden rounded-2xl max-w-full">
                  <div className="h-1.5 bg-gradient-to-r from-blue-500 via-cyan-500 to-teal-500" />
                  <CardHeader className="pb-3">
                    <CardTitle className="flex min-w-0 items-start gap-3 text-lg sm:items-center sm:text-xl">
                      <motion.div
                        whileHover={{ scale: 1.1, rotate: 5 }}
                        className="p-2.5 bg-gradient-to-br from-blue-500 to-cyan-600 rounded-xl"
                      >
                        <BookOpen className="h-6 w-6 text-white" />
                      </motion.div>
                      <div className="min-w-0">
                        <span className="text-slate-900 break-words">Daha Detaylı Bilgi</span>
                        <p className="text-sm font-normal text-slate-500 mt-0.5">
                          İlgili blog yazılarını keşfedin
                        </p>
                      </div>
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="p-4 sm:p-5 pt-0">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                      {relatedArticles.map((article: any, idx: number) => (
                        <motion.a
                          key={article.id}
                          href={`/blog/${article.slug}`}
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: idx * 0.1 }}
                          whileHover={{ y: -4, scale: 1.02 }}
                          className="group flex gap-3 sm:gap-4 p-3 sm:p-4 rounded-xl border border-slate-200 hover:border-blue-300 hover:bg-blue-50/50 transition-all duration-300 shadow-sm hover:shadow-lg bg-white"
                        >
                          {article.featuredImage ? (
                            <div className="w-20 h-20 sm:w-24 sm:h-24 flex-shrink-0 rounded-xl overflow-hidden shadow-md">
                              <img
                                src={article.featuredImage}
                                alt={article.title}
                                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                              />
                            </div>
                          ) : (
                            <div className="w-20 h-20 sm:w-24 sm:h-24 flex-shrink-0 rounded-xl bg-gradient-to-br from-blue-100 to-cyan-100 flex items-center justify-center shadow-md">
                              <BookOpen className="h-6 w-6 sm:h-8 sm:w-8 text-blue-500" />
                            </div>
                          )}
                          <div className="flex-1 min-w-0 flex flex-col justify-center">
                            <h4 className="font-semibold text-slate-800 group-hover:text-blue-700 transition-colors line-clamp-2 text-xs sm:text-sm leading-snug">
                              {article.title}
                            </h4>
                            {article.excerpt && (
                              <p className="text-[10px] sm:text-xs text-slate-500 mt-1 sm:mt-1.5 line-clamp-2 leading-relaxed hidden sm:block">
                                {article.excerpt}
                              </p>
                            )}
                            <span className="inline-flex items-center gap-1 text-[10px] sm:text-xs text-blue-600 font-medium mt-1.5 sm:mt-2 opacity-0 group-hover:opacity-100 transition-all translate-x-0 group-hover:translate-x-1">
                              Yazıyı Oku
                              <ArrowRight className="h-2.5 w-2.5 sm:h-3 sm:w-3" />
                            </span>
                          </div>
                        </motion.a>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Diğer Hesaplama Araçları - Anasayfa kart tasarımı */}
              <Card className="bg-white shadow-xl border-0 overflow-hidden rounded-2xl max-w-full">
                <div className={`h-1.5 bg-gradient-to-r ${categoryColor}`} />
                <CardHeader className="pb-4 sm:pb-6">
                  <CardTitle className="flex min-w-0 items-start gap-3 text-lg sm:items-center sm:text-2xl">
                    <motion.div
                      whileHover={{ scale: 1.1, rotate: 5 }}
                      className={`p-2.5 bg-gradient-to-br ${categoryColor} rounded-xl`}
                    >
                      <Calculator className="h-6 w-6 text-white" />
                    </motion.div>
                    <div className="min-w-0">
                      <span className="text-slate-900 break-words">Diğer Hesaplama Araçları</span>
                      <p className="text-sm font-normal text-slate-500 mt-0.5">
                        İhtiyacınıza uygun diğer araçları keşfedin
                      </p>
                    </div>
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-4 sm:p-6 pt-0">
                  {relatedLoading ? (
                    <div className="grid min-w-0 grid-cols-1 gap-2 sm:grid-cols-3">
                      {[...Array(6)].map((_, i) => (
                        <Skeleton key={i} className="h-14 w-full rounded-xl" />
                      ))}
                    </div>
                  ) : relatedCalculations && relatedCalculations.length > 0 ? (
                    <div className="grid min-w-0 grid-cols-1 gap-2 sm:grid-cols-3">
                      {relatedCalculations
                        .filter((calc) => calc.slug !== calculation?.slug)
                        .slice(0, 12)
                        .map((calc, index) => (
                          <QuickAccessCalculatorCard
                            key={calc.id}
                            calc={calc as any}
                            index={index}
                          />
                        ))}
                    </div>
                  ) : (
                    <div className="text-center py-12">
                      <div className="w-16 h-16 mx-auto mb-4 bg-gradient-to-br from-slate-100 to-slate-200 rounded-full flex items-center justify-center">
                        <Calculator className="h-8 w-8 text-slate-300" />
                      </div>
                      <p className="text-sm text-slate-500">
                        Bu kategoride başka hesaplama bulunmuyor.
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>

      {/* Hata / İstek Bildir Diyaloğu */}
      <FeedbackDialog open={feedbackDialogOpen} onOpenChange={setFeedbackDialogOpen} />
    </>
  );
}
