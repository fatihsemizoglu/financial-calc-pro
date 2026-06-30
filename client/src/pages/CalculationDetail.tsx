/**
 * Calculation detail page with intentional useEffect/useCallback patterns.
 * The exhaustive-deps warnings are accepted - this page uses debouncing and
 * refs that should not trigger re-renders.
 */
/* eslint-disable react-hooks/exhaustive-deps */
import { useRoute } from 'wouter';
import { useQuery, useMutation } from '@tanstack/react-query';
import React, { useState, useEffect, useRef, useCallback } from 'react';
import DOMPurify from 'dompurify';
import {
  Calculator,
  AlertCircle,
  ArrowRight,
  Lightbulb,
  BookOpen,
  Send,
  CheckCircle2,
  X,
  Terminal,
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Breadcrumb } from '@/components/ui/breadcrumb';
import { ScanLauncher } from '@/components/Scanner/ScanLauncher';
import { useToast } from '@/hooks/use-toast';
import { CalculatorSEO } from '@/components/EnhancedSEO';
import { ShareCard } from '@/components/ShareCard';
import { sanitizeInput, validateEmail } from '@/lib/sanitize';
import { apiRequest } from '@/lib/queryClient';
import PythonCalculator from '@/components/PythonCalculator';
import { exportCalculationPdf } from '@/lib/pdfExport';
import { useCalculationHistory } from '@/hooks/useCalculationHistory';
import { motion } from 'framer-motion';
import type { Calculation } from '@shared/schema';
import { CalcDetailHeader, CalcDetailForm, CalcDetailResult } from './calculation-detail';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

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
  const { addToHistory } = useCalculationHistory();
  const [formData, setFormData] = useState<Record<string, string>>({});
  const [results, setResults] = useState<CalculationResult | null>(null);
  const [isAutoCalculated, setIsAutoCalculated] = useState(false);
  const hasAutoCalculated = useRef(false);
  const [feedbackDialogOpen, setFeedbackDialogOpen] = useState(false);
  const [feedbackForm, setFeedbackForm] = useState({
    category: 'genel',
    name: '',
    email: '',
    subject: '',
    message: '',
  });

  const { data: calculation, isLoading } = useQuery<Calculation>({
    queryKey: slug ? [`/api/calculations/${slug}`] : [],
    enabled: !!slug,
    staleTime: 5 * 60 * 1000, // 5 dakika
  });

  // Fetch related calculations from same category
  const { data: relatedCalculations, isLoading: relatedLoading } = useQuery<Calculation[]>({
    queryKey: calculation?.categoryId
      ? [`/api/calculations/by-category-id/${calculation.categoryId}`]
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

  // Debug: Log related articles
  useEffect(() => {
    if (relatedArticles) {
      console.log(
        '[CalculationDetail] Related articles loaded:',
        relatedArticles.length,
        relatedArticles,
      );
    }
  }, [relatedArticles]);

  // Get category styling
  const categorySlug = (calculation?.category?.toLowerCase() ||
    'genel') as keyof typeof categoryIcons;
  const categoryIconName = categoryIcons[categorySlug] || 'Zap';
  const categoryIcon = iconComponents[categoryIconName] || Calculator;
  const categoryColor = categoryColors[categorySlug] || 'from-indigo-500 to-blue-500';

  // Safely parse fields - handle empty strings, arrays, and invalid JSON
  const fields: CalculationField[] = (() => {
    if (!calculation?.fields) return [];
    if (Array.isArray(calculation.fields)) return calculation.fields;
    if (typeof calculation.fields === 'string') {
      const trimmed = calculation.fields.trim();
      if (!trimmed || trimmed === '[]' || trimmed === '') return [];
      try {
        const parsed = JSON.parse(trimmed);
        return Array.isArray(parsed) ? parsed : [];
      } catch {
        return [];
      }
    }
    return [];
  })();

  const safeEval = (expression: string): number => {
    const sanitized = expression.replace(/[^0-9+\-*/().\s]/g, '');
    if (!sanitized.trim()) {
      throw new Error('Invalid expression');
    }
    try {
      const tokens = sanitized.match(/(\d+\.?\d*|[+\-*/()])/g);
      if (!tokens || tokens.join('') !== sanitized.replace(/\s/g, '')) {
        throw new Error('Invalid expression');
      }
      let pos = 0;
      const parseExpression = (): number => {
        let left = parseTerm();
        while (pos < tokens.length && (tokens[pos] === '+' || tokens[pos] === '-')) {
          const op = tokens[pos++];
          const right = parseTerm();
          left = op === '+' ? left + right : left - right;
        }
        return left;
      };
      const parseTerm = (): number => {
        let left = parseFactor();
        while (pos < tokens.length && (tokens[pos] === '*' || tokens[pos] === '/')) {
          const op = tokens[pos++];
          const right = parseFactor();
          left = op === '*' ? left * right : left / right;
        }
        return left;
      };
      const parseFactor = (): number => {
        if (tokens[pos] === '-') {
          pos++;
          return -parseFactor();
        }
        if (tokens[pos] === '(') {
          pos++;
          const val = parseExpression();
          if (tokens[pos] !== ')') throw new Error('Mismatched parentheses');
          pos++;
          return val;
        }
        const num = parseFloat(tokens[pos++] ?? '');
        if (isNaN(num)) throw new Error('Invalid number');
        return num;
      };
      const result = parseExpression();
      if (pos !== tokens.length) throw new Error('Unexpected tokens');
      return result;
    } catch {
      throw new Error('Invalid expression');
    }
  };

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

      Object.entries(formula).forEach(([key, expression]) => {
        let result = expression as string;
        Object.entries(formData).forEach(([field, value]) => {
          result = result.replace(new RegExp(`\\{${field}\\}`, 'g'), value);
        });
        try {
          calculatedResults[key] = safeEval(result);
        } catch {
          calculatedResults[key] = 'Hata';
        }
      });

      setResults(calculatedResults);
      setIsAutoCalculated(isAuto);

      // Save to calculation history
      if (calculation && Object.keys(calculatedResults).length > 0) {
        addToHistory({
          id: calculation.id,
          slug: calculation.slug || slug || '',
          title: calculation.title,
          category: calculation.category || undefined,
          formData: { ...formData },
          results: calculatedResults,
        });
      }

      if (!isAuto) {
        toast({
          title: 'Hesaplama Tamamlandı',
          description: 'Sonuçlar aşağıda gösterilmektedir.',
        });
      }
    } catch (error) {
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
    const resultsElement = document.getElementById('calculation-results');
    if (!resultsElement) {
      window.print();
      return;
    }

    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      window.print();
      return;
    }

    const title = calculation?.title || 'Hesaplama Sonucu';

    const sanitizedContent = resultsElement.innerHTML
      .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
      .replace(/on\w+="[^"]*"/gi, '')
      .replace(/javascript:/gi, '');

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>${title}</title>
          <style>
            body {
              font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
              padding: 20px;
              max-width: 800px;
              margin: 0 auto;
            }
            h1 {
              color: #1f2937;
              font-size: 24px;
              margin-bottom: 20px;
              border-bottom: 2px solid #10b981;
              padding-bottom: 10px;
            }
            .result-card {
              background: #f9fafb;
              border: 1px solid #e5e7eb;
              border-radius: 8px;
              padding: 20px;
            }
            .result-item {
              display: flex;
              justify-content: space-between;
              padding: 12px 0;
              border-bottom: 1px solid #e5e7eb;
            }
            .result-item:last-child {
              border-bottom: none;
            }
            .result-label {
              font-weight: 500;
              color: #374151;
            }
            .result-value {
              font-weight: bold;
              color: #059669;
            }
            .footer {
              margin-top: 20px;
              font-size: 12px;
              color: #6b7280;
              text-align: center;
            }
            @media print {
              body { padding: 0; }
            }
          </style>
        </head>
        <body>
          <h1>${title}</h1>
          <div class="result-card">
            ${sanitizedContent}
          </div>
          <div class="footer">
            FinancialCalcPro - ${window.location.href}
          </div>
        </body>
      </html>
    `);
    printWindow.document.close();
    printWindow.focus();
    setTimeout(() => {
      printWindow.print();
      printWindow.close();
    }, 250);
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

  const openFeedbackForm = () => {
    setFeedbackDialogOpen(true);
  };

  // Feedback form mutation
  const feedbackMutation = useMutation({
    mutationFn: async (data: typeof feedbackForm) => {
      const feedbackData = {
        name: data.name,
        email: data.email,
        subject: data.subject,
        message: data.message,
        category: data.category,
        source: 'hesaplama',
      };
      return apiRequest('POST', '/api/feedback', feedbackData);
    },
    onSuccess: () => {
      toast({
        title: 'Mesajınız Gönderildi!',
        description: 'En kısa sürede size dönüş yapacağız. Teşekkür ederiz!',
        duration: 5000,
        variant: 'success',
      });
      setFeedbackForm({ category: 'genel', name: '', email: '', subject: '', message: '' });
      setFeedbackDialogOpen(false);
    },
    onError: () => {
      toast({
        title: 'Hata',
        description: 'Mesajınız gönderilemedi. Lütfen tekrar deneyin.',
        variant: 'destructive',
      });
    },
  });

  const handleFeedbackSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateEmail(feedbackForm.email)) {
      toast({
        title: 'Hata',
        description: 'Lütfen geçerli bir e-posta adresi girin.',
        variant: 'destructive',
      });
      return;
    }

    if (feedbackForm.message.length < 10) {
      toast({
        title: 'Hata',
        description: 'Mesajınız en az 10 karakter olmalıdır.',
        variant: 'destructive',
      });
      return;
    }

    const sanitizedData = {
      category: feedbackForm.category,
      name: sanitizeInput(feedbackForm.name),
      email: feedbackForm.email.trim(),
      subject: sanitizeInput(feedbackForm.subject),
      message: sanitizeInput(feedbackForm.message),
      source: 'hesaplama',
    };

    feedbackMutation.mutate(sanitizedData);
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
        title={`${calculation.title} | Finansal Hesaplama Aracı`}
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
        faq={[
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
        ]}
      />

      <div className="bg-white">
        <div className="container mx-auto px-4 pt-4 sm:pt-6">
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

        {/* OCR Scanner banner (only for payroll-like calculations) */}
        {slug !== 'issizlik-maasi-hesaplama' &&
          /net[-_]?maas|maaş|brüt|sgk/i.test(calculation.title) && (
            <div className="container mx-auto px-4 -mt-2 mb-2">
              <div className="max-w-4xl mx-auto flex items-center justify-center">
                <ScanLauncher variant="inline" label="📷 Bordro fotoğrafından otomatik doldur" />
              </div>
            </div>
          )}

        <div className="container mx-auto px-4 pb-12">
          {/* Centered layout - similar to BlogDetail */}
          <div className="max-w-4xl mx-auto space-y-8">
            {/* Main Calculation Content */}
            <div className="space-y-4">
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
                </>
              )}

              {/* Python Calculator */}
              {calculation.calculationType === 'python' && (
                <Card className="bg-white shadow-xl border-0 overflow-hidden rounded-2xl">
                  <div className="h-1.5 bg-gradient-to-r from-emerald-500 via-green-500 to-teal-500" />
                  <CardHeader className="pb-4 p-4 sm:p-6">
                    <CardTitle className="flex items-center gap-2 text-base sm:text-lg">
                      <Terminal className="h-5 w-5 text-emerald-600 flex-shrink-0" />
                      <span>{calculation.title}</span>
                    </CardTitle>
                    {calculation.description && (
                      <CardDescription className="text-xs sm:text-sm">
                        {calculation.description}
                      </CardDescription>
                    )}
                  </CardHeader>
                  <CardContent className="p-3 sm:p-6 pt-0">
                    <PythonCalculator calculation={calculation as any} />
                  </CardContent>
                </Card>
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
                  onFeedback={openFeedbackForm}
                  slug={calculation.slug}
                />
              )}

              {/* Detaylı Açıklama - from calculation.explanation */}
              {calculation.explanation && calculation.explanation.trim() && (
                <Card className="bg-white shadow-xl border-0 overflow-hidden rounded-2xl">
                  <div className="h-1.5 bg-gradient-to-r from-indigo-500 via-violet-500 to-purple-500" />
                  <CardHeader className="pb-3">
                    <CardTitle className="flex items-center gap-3 text-xl">
                      <motion.div
                        whileHover={{ scale: 1.1, rotate: 5 }}
                        className="p-2.5 bg-gradient-to-br from-indigo-500 to-violet-600 rounded-xl"
                      >
                        <BookOpen className="h-6 w-6 text-white" />
                      </motion.div>
                      <div>
                        <span className="text-slate-900">Detaylı Açıklama</span>
                        <p className="text-sm font-normal text-slate-500 mt-0.5">
                          Bu hesaplama aracı hakkında kapsamlı bilgi
                        </p>
                      </div>
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="p-4 sm:p-6 pt-0">
                    <div
                      className="prose prose-slate max-w-none prose-headings:text-slate-900 prose-h2:text-2xl prose-h2:font-bold prose-h2:mt-6 prose-h2:mb-3 prose-h3:text-lg prose-h3:font-semibold prose-h3:mt-5 prose-h3:mb-2 prose-p:text-slate-700 prose-p:leading-relaxed prose-p:my-3 prose-ul:my-3 prose-ol:my-3 prose-li:text-slate-700 prose-li:my-1 prose-table:my-4 prose-th:bg-slate-100 prose-th:text-slate-900 prose-th:font-semibold prose-th:p-2 prose-th:border prose-th:border-slate-200 prose-td:p-2 prose-td:border prose-td:border-slate-200 prose-code:bg-slate-100 prose-code:px-1.5 prose-code:py-0.5 prose-code:rounded prose-code:text-sm prose-code:font-mono prose-code:text-violet-700 prose-strong:text-slate-900 prose-a:text-violet-600 prose-a:no-underline hover:prose-a:underline prose-hr:my-6 prose-hr:border-slate-200"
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
                <Card className="bg-white shadow-xl border-0 overflow-hidden rounded-2xl">
                  <div className="h-1.5 bg-gradient-to-r from-blue-500 via-cyan-500 to-teal-500" />
                  <CardHeader className="pb-3">
                    <CardTitle className="flex items-center gap-3 text-xl">
                      <motion.div
                        whileHover={{ scale: 1.1, rotate: 5 }}
                        className="p-2.5 bg-gradient-to-br from-blue-500 to-cyan-600 rounded-xl"
                      >
                        <BookOpen className="h-6 w-6 text-white" />
                      </motion.div>
                      <div>
                        <span className="text-slate-900">Daha Detaylı Bilgi</span>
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

              {/* Diğer Hesaplama Araçları - VakıfBank tarzı kart tasarımı */}
              <Card className="bg-white shadow-xl border-0 overflow-hidden rounded-2xl">
                <div className={`h-1.5 bg-gradient-to-r ${categoryColor}`} />
                <CardHeader className="pb-4 sm:pb-6">
                  <CardTitle className="flex items-center gap-3 text-xl sm:text-2xl">
                    <motion.div
                      whileHover={{ scale: 1.1, rotate: 5 }}
                      className={`p-2.5 bg-gradient-to-br ${categoryColor} rounded-xl`}
                    >
                      <Calculator className="h-6 w-6 text-white" />
                   </motion.div>
                    <div>
                      <span className="text-slate-900">Diğer Hesaplama Araçları</span>
                      <p className="text-sm font-normal text-slate-500 mt-0.5">
                        İhtiyacınıza uygun diğer araçları keşfedin
                     </p>
                   </div>
                 </CardTitle>
               </CardHeader>
                <CardContent className="p-4 sm:p-6 pt-0">
                  {relatedLoading ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
                      {[...Array(6)].map((_, i) => (
                        <Skeleton key={i} className="h-[320px] w-full rounded-2xl" />
                      ))}
                   </div>
                  ) : relatedCalculations && relatedCalculations.length > 0 ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
                      {relatedCalculations
                        .filter((calc) => calc.slug !== calculation?.slug)
                        .slice(0, 6)
                        .map((calc, index) => (
                          <motion.a
                            key={calc.id}
                            href={`/hesaplama/${calc.slug}`}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: index * 0.05 }}
                            whileHover={{ y: -6 }}
                            className="group block"
                          >
                            <article className="relative h-full bg-white border border-slate-200 rounded-2xl overflow-hidden transition-all duration-300 group-hover:shadow-2xl group-hover:border-amber-300 flex flex-col">
                              {/* Görsel Alanı (155x155 tarzı kare alan) */}
                              <div className="relative aspect-square w-full bg-gradient-to-br from-slate-50 to-slate-100 flex items-center justify-center overflow-hidden border-b border-slate-100">
                                {/* Arka plan accent */}
                                <div
                                  className={`absolute inset-0 opacity-0 group-hover:opacity-20 transition-opacity duration-500 bg-gradient-to-br ${categoryColor}`}
                                />
                                {calc.mainImage ? (
                                  <img
                                    src={calc.mainImage}
                                    alt={calc.title}
                                    className="relative z-10 w-[78%] h-[78%] object-contain transition-transform duration-500 group-hover:scale-110"
                                    loading="lazy"
                                    onError={(e) => {
                                      const target = e.currentTarget;
                                      target.style.display = 'none';
                                      const parent = target.parentElement;
                                      if (parent && !parent.querySelector('.fallback-icon')) {
                                        const fallback = document.createElement('div');
                                        fallback.className = `fallback-icon flex items-center justify-center w-[78%] h-[78%] rounded-2xl bg-gradient-to-br ${categoryColor} shadow-lg`;
                                        fallback.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-calculator"><rect width="16" height="20" x="4" y="2" rx="2"/><line x1="8" x2="16" y1="6" y2="6"/><line x1="16" x2="16" y1="14" y2="18"/><path d="M16 10h.01"/><path d="M12 10h.01"/><path d="M8 10h.01"/><path d="M12 14h.01"/><path d="M8 14h.01"/><path d="M12 18h.01"/><path d="M8 18h.01</svg>`;
                                        parent.appendChild(fallback);
                                      }
                                    }}
                                  />
                                ) : (
                                  <div
                                    className={`relative z-10 flex items-center justify-center w-[78%] h-[78%] rounded-2xl bg-gradient-to-br ${categoryColor} shadow-lg transition-transform duration-500 group-hover:scale-110`}
                                  >
                                    <Calculator className="h-12 w-12 sm:h-14 sm:w-14 text-white" strokeWidth={1.8} />
                                 </div>
                                )}
                             </div>
                              {/* İçerik Alanı */}
                              <div className="p-4 sm:p-5 flex-1 flex flex-col">
                                <h3 className="text-base sm:text-lg font-bold text-slate-900 leading-snug mb-2 line-clamp-2 min-h-[2.75rem] group-hover:text-slate-700 transition-colors">
                                  {calc.title}
                               </h3>
                                <p className="text-sm text-slate-500 leading-relaxed line-clamp-3 mb-4 flex-1">
                                  {calc.description ||
                                    (calc.category
                                      ? `${calc.category} kategorisinde profesyonel hesaplama aracı`
                                      : 'Profesyonel finansal hesaplama aracı')}
                               </p>
                                <Button
                                  asChild={false}
                                  type="button"
                                  onClick={(e) => {
                                    e.preventDefault();
                                    e.stopPropagation();
                                    window.location.href = `/hesaplama/${calc.slug}`;
                                  }}
                                  className="w-full bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-500 hover:to-amber-600 text-slate-900 font-semibold rounded-xl shadow-sm hover:shadow-md transition-all duration-300 group-hover:translate-y-[-1px]"
                                >
                                  <span className="inline-flex items-center justify-center gap-1.5">
                                    Hesapla
                                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                                 </span>
                               </Button>
                             </div>
                           </article>
                         </motion.a>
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

      {/* Feedback Dialog */}
      <Dialog open={feedbackDialogOpen} onOpenChange={setFeedbackDialogOpen}>
        <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto bg-white">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-3 text-xl">
              <div className="p-2 bg-gradient-to-br from-red-500 to-pink-600 rounded-xl">
                <AlertCircle className="h-5 w-5 text-white" />
              </div>
              Hata / İstek Bildir
            </DialogTitle>
            <DialogDescription>
              Bu hesaplama aracı ile ilgili hata, öneri veya isteklerinizi bize bildirin.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleFeedbackSubmit} className="space-y-4 mt-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="feedback-name" className="text-slate-700 font-medium">
                  Adınız Soyadınız <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="feedback-name"
                  value={feedbackForm.name}
                  onChange={(e) => setFeedbackForm({ ...feedbackForm, name: e.target.value })}
                  placeholder="Ahmet Yılmaz"
                  required
                  maxLength={100}
                  className="bg-slate-50 border-slate-200 focus:border-red-500 focus:ring-red-500"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="feedback-email" className="text-slate-700 font-medium">
                  E-posta Adresiniz <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="feedback-email"
                  type="email"
                  value={feedbackForm.email}
                  onChange={(e) => setFeedbackForm({ ...feedbackForm, email: e.target.value })}
                  placeholder="ahmet@example.com"
                  required
                  className="bg-slate-50 border-slate-200 focus:border-red-500 focus:ring-red-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="feedback-subject" className="text-slate-700 font-medium">
                  Konu <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="feedback-subject"
                  value={feedbackForm.subject}
                  onChange={(e) => setFeedbackForm({ ...feedbackForm, subject: e.target.value })}
                  placeholder="Hata / Öneri / İstek"
                  required
                  maxLength={200}
                  className="bg-slate-50 border-slate-200 focus:border-red-500 focus:ring-red-500"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="feedback-category" className="text-slate-700 font-medium">
                  Kategori
                </Label>
                <select
                  id="feedback-category"
                  value={feedbackForm.category}
                  onChange={(e) => setFeedbackForm({ ...feedbackForm, category: e.target.value })}
                  className="flex h-10 w-full rounded-md border border-slate-200 bg-slate-50 px-3 py-2 text-sm focus:border-red-500 focus:ring-red-500 focus:outline-none focus:ring-2"
                >
                  <option value="genel">Genel Soru</option>
                  <option value="hata">Hata Bildirimi</option>
                  <option value="oneri">Öneri</option>
                  <option value="istek">Yeni Hesaplama İsteği</option>
                  <option value="sikayet">Şikayet</option>
                </select>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="feedback-message" className="text-slate-700 font-medium">
                Mesajınız <span className="text-red-500">*</span>
              </Label>
              <Textarea
                id="feedback-message"
                rows={4}
                value={feedbackForm.message}
                onChange={(e) => setFeedbackForm({ ...feedbackForm, message: e.target.value })}
                placeholder="Mesajınızı buraya yazın..."
                required
                maxLength={1000}
                className="bg-slate-50 border-slate-200 focus:border-red-500 focus:ring-red-500 resize-none"
              />
              <p className="text-xs text-slate-400 text-right">
                {feedbackForm.message.length}/1000 karakter
              </p>
            </div>

            <div className="flex gap-3 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setFeedbackDialogOpen(false)}
                className="flex-1"
              >
                <X className="mr-2 h-4 w-4" />
                İptal
              </Button>
              <motion.div
                className="flex-1"
                whileHover={{ scale: 1.01 }}
                whileTap={{ scale: 0.99 }}
              >
                <Button
                  type="submit"
                  disabled={feedbackMutation.isPending}
                  className="w-full bg-gradient-to-r from-red-500 via-pink-500 to-rose-500 hover:from-red-600 hover:via-pink-600 hover:to-rose-600 text-white font-semibold shadow-lg shadow-red-500/25"
                >
                  {feedbackMutation.isPending ? (
                    <>
                      <motion.div
                        animate={{ rotate: 360 }}
                        transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                        className="mr-2 h-4 w-4 border-2 border-slate-300 border-t-slate-600 rounded-full"
                      />
                      Gönderiliyor...
                    </>
                  ) : (
                    <>
                      <Send className="mr-2 h-4 w-4" />
                      Gönder
                    </>
                  )}
                </Button>
              </motion.div>
            </div>

            <p className="text-xs text-slate-400 text-center flex items-center justify-center gap-1">
              <CheckCircle2 className="h-3 w-3" />
              Kişisel verileriniz gizli tutulacaktır.
            </p>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
