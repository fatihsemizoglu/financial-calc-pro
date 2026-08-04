import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  CheckCircle2,
  TrendingUp,
  ChevronDown,
  Lightbulb,
  AlertTriangle,
  GitCompare,
  Share2,
  MessageCircle,
  Mail,
  Link as LinkIcon,
  Check,
  ShoppingCart,
  ShoppingBag,
  FileText,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { CalcResultCharts } from './CalcResultCharts';
import { CalcResultSpeech } from './CalcResultSpeech';
import { ScenarioCompare, type ScenarioSnapshot } from './ScenarioCompare';
import { readScenariosFromUrl } from '@/lib/scenarioShare';
import { buildWhatsAppUrl, buildEmailUrl } from '@/lib/shareResults';
import { useComparisonBasket } from '@/contexts/ComparisonBasketContext';
import { PdfReportDialog } from '@/components/PdfReportDialog';
import { exportCalculationPdf } from '@/lib/pdfExport';

interface CalculationResult {
  [key: string]: number | string;
}

interface CalcDetailResultProps {
  results: CalculationResult | null;
  isAutoCalculated?: boolean;
  /** Optional interpretation map: key -> description text */
  interpretations?: Record<string, string>;
  /** Calculation title for speech & scenarios */
  title?: string;
  /** Calculation slug for share URLs */
  slug?: string;
  /** Input field label/value pairs for PDF report */
  fields?: { label: string; value: string }[];
}

/** Get a status indicator color based on numeric value */
function getValueStatus(value: number | string): 'positive' | 'negative' | 'neutral' {
  if (typeof value === 'string') return 'neutral';
  if (value > 0) return 'positive';
  if (value < 0) return 'negative';
  return 'neutral';
}

const statusStyles = {
  positive: 'bg-emerald-100 text-emerald-700 border-emerald-200',
  negative: 'bg-red-100 text-red-700 border-red-200',
  neutral: 'bg-slate-100 text-slate-700 border-slate-200',
};

const statusIcons = {
  positive: TrendingUp,
  negative: AlertTriangle,
  neutral: CheckCircle2,
};

export function CalcDetailResult({
  results,
  isAutoCalculated = false,
  interpretations,
  title,
  slug,
}: CalcDetailResultProps) {
  const [showInterpretation, setShowInterpretation] = useState(false);
  const { addItem } = useComparisonBasket();
  const [basketAdded, setBasketAdded] = useState(false);
  const [reportDialogOpen, setReportDialogOpen] = useState(false);
  const [isGeneratingReport, setIsGeneratingReport] = useState(false);

  const [scenarios, setScenarios] = useState<ScenarioSnapshot[]>(() => {
    const shared = readScenariosFromUrl();
    return shared.length > 0 ? shared : [];
  });
  const [showCompare, setShowCompare] = useState(() => {
    if (typeof window === 'undefined') return false;
    return new URLSearchParams(window.location.search).has('sc');
  });
  const [showShareMenu, setShowShareMenu] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const shareMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!showShareMenu) return;
    const handleClick = (e: MouseEvent) => {
      if (shareMenuRef.current && !shareMenuRef.current.contains(e.target as Node)) {
        setShowShareMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, [showShareMenu]);

  const copyPageLink = async () => {
    if (typeof window === 'undefined') return;
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      /* ignore */
    }
  };

  const saveScenario = () => {
    if (!results) return;
    const label = `Senaryo ${scenarios.length + 1}`;
    const snapshot: ScenarioSnapshot = {
      id: Date.now().toString(),
      label,
      results: { ...results },
      timestamp: new Date().toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' }),
    };
    setScenarios((prev) => [...prev, snapshot]);
    setShowCompare(true);
  };

  const handleGenerateReport = async (customSettings: {
    companyName: string;
    logoUrl: string;
    brandColor: string;
    showWatermark: boolean;
  }) => {
    if (!results || !title) return;
    setIsGeneratingReport(true);
    try {
      await exportCalculationPdf({
        title,
        results,
        url: slug ? `${window.location.origin}/hesaplama/${slug}` : window.location.href,
        companyName: customSettings.companyName || undefined,
        logoUrl: customSettings.logoUrl || undefined,
        brandColor: customSettings.brandColor || undefined,
        showWatermark: customSettings.showWatermark,
      });
    } catch {
      console.error('[Report] PDF generation failed');
    } finally {
      setIsGeneratingReport(false);
      setReportDialogOpen(false);
    }
  };

  const removeScenario = (id: string) => {
    setScenarios((prev) => {
      const updated = prev.filter((s) => s.id !== id);
      if (updated.length < 2) setShowCompare(false);
      return updated;
    });
  };

  return (
    <>
      <AnimatePresence mode="wait">
        {results && (
          <motion.div
            initial={isAutoCalculated ? { opacity: 0, y: 20 } : { opacity: 0, height: 0, y: 0 }}
            animate={isAutoCalculated ? { opacity: 1, y: 0 } : { opacity: 1, height: 'auto', y: 0 }}
            exit={isAutoCalculated ? { opacity: 0, y: -20 } : { opacity: 0, height: 0 }}
            transition={{ duration: isAutoCalculated ? 0.3 : 0.2 }}
            className="max-w-full overflow-hidden"
            id="calculation-results"
            role="region"
            aria-label="Hesaplama sonuçları"
            aria-live="polite"
            style={{ overflowAnchor: 'none' }}
          >
            <Card className="max-w-full overflow-hidden rounded-2xl border-0 bg-white shadow-xl">
              {/* Top gradient bar with pulse animation */}
              <motion.div
                className="h-1.5 bg-gradient-to-r from-green-500 via-emerald-500 to-teal-500"
                animate={{ opacity: [0.8, 1, 0.8] }}
                transition={{ duration: 2, repeat: Infinity }}
              />

              <CardHeader className="pb-3">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <CardTitle className="flex min-w-0 items-start gap-3 text-base sm:text-lg">
                    <motion.div
                      className="p-2 bg-gradient-to-br from-green-500 to-emerald-600 rounded-xl"
                      whileHover={{ scale: 1.1, rotate: 5 }}
                    >
                      <CheckCircle2 className="h-5 w-5 text-white" />
                    </motion.div>
                    <div className="min-w-0">
                      <span className="text-slate-900 break-words">Hesaplama Sonuçları</span>
                      {isAutoCalculated && (
                        <span className="block text-xs font-normal text-slate-500 sm:ml-2 sm:inline">
                          (Otomatik hesaplandı)
                        </span>
                      )}
                    </div>
                  </CardTitle>

                  {/* Action buttons: Speech + Basket + Report + Scenario Save + Share */}
                  <div className="flex w-full flex-wrap items-center gap-1.5 sm:w-auto sm:justify-end">
                    <CalcResultSpeech results={results} title={title} />
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        if (slug && results) {
                          addItem({
                            slug,
                            title: title ?? 'Hesaplama',
                            category: undefined,
                            formData: {},
                            results: { ...results },
                          });
                          setBasketAdded(true);
                          setTimeout(() => setBasketAdded(false), 2000);
                        }
                      }}
                      className={`flex min-w-0 items-center gap-2 rounded-lg transition-colors ${
                        basketAdded
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-amber-50 text-amber-700 hover:bg-amber-100'
                      }`}
                      aria-label="Karşılaştırma sepetine ekle"
                    >
                      {basketAdded ? (
                        <ShoppingBag className="h-4 w-4" />
                      ) : (
                        <ShoppingCart className="h-4 w-4" />
                      )}
                      <span className="hidden text-xs font-medium sm:inline">
                        {basketAdded ? 'Eklendi!' : 'Sepete Ekle'}
                      </span>
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setReportDialogOpen(true)}
                      className="flex items-center gap-2 rounded-lg bg-emerald-50 text-emerald-700 transition-colors hover:bg-emerald-100"
                      aria-label="Profesyonel rapor oluştur"
                    >
                      <FileText className="h-4 w-4" />
                      <span className="text-xs font-medium">Rapor</span>
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={saveScenario}
                      className="flex items-center gap-2 rounded-lg bg-blue-50 text-blue-700 transition-colors hover:bg-blue-100"
                      aria-label="Senaryo kaydet"
                    >
                      <GitCompare className="h-4 w-4" />
                      <span className="text-xs font-medium">Senaryo Kaydet</span>
                    </Button>

                    {results && (
                      <div ref={shareMenuRef} className="relative">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setShowShareMenu((v) => !v)}
                          className="flex items-center gap-2 rounded-lg bg-emerald-50 text-emerald-700 transition-colors hover:bg-emerald-100"
                          aria-label="Sonucu paylaş"
                          aria-haspopup="menu"
                          aria-expanded={showShareMenu}
                        >
                          <Share2 className="h-4 w-4" />
                          <span className="text-xs font-medium">Paylaş</span>
                        </Button>

                        <AnimatePresence>
                          {showShareMenu && (
                            <motion.div
                              initial={{ opacity: 0, y: -4, scale: 0.97 }}
                              animate={{ opacity: 1, y: 0, scale: 1 }}
                              exit={{ opacity: 0, y: -4, scale: 0.97 }}
                              transition={{ duration: 0.15 }}
                              className="absolute right-0 top-full mt-2 w-56 bg-white rounded-xl shadow-xl border border-slate-100 overflow-hidden z-30"
                              role="menu"
                            >
                              <a
                                href={
                                  slug && results
                                    ? buildWhatsAppUrl(
                                        { title: title ?? 'Hesaplama', slug },
                                        results,
                                      )
                                    : '#'
                                }
                                target="_blank"
                                rel="noopener noreferrer"
                                onClick={() => setShowShareMenu(false)}
                                className="flex items-center gap-3 px-4 py-3 hover:bg-emerald-50 transition-colors text-sm text-slate-700"
                                role="menuitem"
                              >
                                <MessageCircle className="h-4 w-4 text-emerald-600" />
                                <span>WhatsApp ile paylaş</span>
                              </a>
                              <a
                                href={
                                  slug && results
                                    ? buildEmailUrl({ title: title ?? 'Hesaplama', slug }, results)
                                    : '#'
                                }
                                onClick={() => setShowShareMenu(false)}
                                className="flex items-center gap-3 px-4 py-3 hover:bg-blue-50 transition-colors text-sm text-slate-700 border-t border-slate-100"
                                role="menuitem"
                              >
                                <Mail className="h-4 w-4 text-blue-600" />
                                <span>E-posta ile gönder</span>
                              </a>
                              <button
                                onClick={() => {
                                  copyPageLink();
                                  setShowShareMenu(false);
                                }}
                                className="w-full flex items-center gap-3 px-4 py-3 hover:bg-violet-50 transition-colors text-sm text-slate-700 border-t border-slate-100"
                                role="menuitem"
                              >
                                {copiedLink ? (
                                  <Check className="h-4 w-4 text-emerald-600" />
                                ) : (
                                  <LinkIcon className="h-4 w-4 text-violet-600" />
                                )}
                                <span>
                                  {copiedLink ? 'Link kopyalandı!' : 'Sayfa linkini kopyala'}
                                </span>
                              </button>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    )}
                  </div>
                </div>
              </CardHeader>

              <CardContent className="min-w-0 space-y-3 px-4 pb-6 sm:px-6">
                {Object.entries(results).map(([key, value], index) => {
                  const status = getValueStatus(value);
                  const StatusIcon = statusIcons[status];
                  return (
                    <motion.div
                      key={key}
                      initial={isAutoCalculated ? { opacity: 0, x: -20 } : { opacity: 0 }}
                      animate={isAutoCalculated ? { opacity: 1, x: 0 } : { opacity: 1 }}
                      transition={{
                        duration: 0.3,
                        delay: isAutoCalculated ? index * 0.1 : index * 0.05,
                      }}
                      whileHover={{ scale: 1.01, x: 4 }}
                      className="group flex min-w-0 flex-col gap-2 rounded-xl border border-slate-100 bg-gradient-to-r from-slate-50 to-white p-3.5 transition-all hover:border-green-200 hover:shadow-md sm:flex-row sm:items-center sm:justify-between sm:p-4"
                    >
                      <span className="flex min-w-0 items-start gap-2 text-sm font-medium capitalize text-slate-700 sm:items-center sm:text-base">
                        <span
                          className={`inline-flex items-center justify-center w-5 h-5 rounded-full border ${statusStyles[status]}`}
                        >
                          <StatusIcon className="w-3 h-3" />
                        </span>
                        <span className="min-w-0 break-words">{key.replace(/_/g, ' ')}</span>
                      </span>
                      <span
                        className="max-w-full break-words bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-base font-bold text-transparent sm:text-right sm:text-lg"
                        data-testid={`result-${key}`}
                      >
                        {typeof value === 'number'
                          ? value.toLocaleString('tr-TR', {
                              minimumFractionDigits: 2,
                              maximumFractionDigits: 2,
                            })
                          : value}
                      </span>
                    </motion.div>
                  );
                })}

                {/* Interpretation Section - "Bu Ne Anlama Geliyor?" */}
                {interpretations && Object.keys(interpretations).length > 0 && (
                  <div className="mt-4">
                    <Button
                      variant="ghost"
                      onClick={() => setShowInterpretation(!showInterpretation)}
                      className="w-full justify-between text-slate-600 hover:text-slate-900 hover:bg-amber-50 rounded-xl p-3 h-auto"
                    >
                      <span className="flex items-center gap-2 text-sm font-medium">
                        <Lightbulb className="h-4 w-4 text-amber-500" />
                        Bu Ne Anlama Geliyor?
                      </span>
                      <motion.div
                        animate={{ rotate: showInterpretation ? 180 : 0 }}
                        transition={{ duration: 0.2 }}
                      >
                        <ChevronDown className="h-4 w-4" />
                      </motion.div>
                    </Button>
                    <AnimatePresence>
                      {showInterpretation && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.2 }}
                          className="overflow-hidden"
                        >
                          <div className="p-4 mt-2 bg-amber-50/50 border border-amber-100 rounded-xl space-y-3">
                            {Object.entries(interpretations).map(([key, text]) => (
                              <div key={key} className="flex gap-2 text-sm">
                                <span className="font-semibold text-amber-700 capitalize flex-shrink-0">
                                  {key.replace(/_/g, ' ')}:
                                </span>
                                <span className="text-slate-600">{text}</span>
                              </div>
                            ))}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                )}

                {/* Visual Distribution Charts */}
                <CalcResultCharts results={results} />
              </CardContent>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Scenario Comparison Panel */}
      {scenarios.length >= 2 && showCompare && (
        <ScenarioCompare
          scenarios={scenarios}
          onRemove={removeScenario}
          onClose={() => setShowCompare(false)}
        />
      )}

      {/* Show compare button when scenarios exist but panel is closed */}
      {scenarios.length >= 2 && !showCompare && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mt-4">
          <Button
            onClick={() => setShowCompare(true)}
            className="w-full bg-gradient-to-r from-blue-500 to-violet-500 hover:from-blue-600 hover:to-violet-600 text-white rounded-xl py-6 shadow-lg"
          >
            <GitCompare className="mr-2 h-5 w-5" />
            Senaryoları Karşılaştır ({scenarios.length})
          </Button>
        </motion.div>
      )}

      {/* PDF Report Dialog */}
      <PdfReportDialog
        open={reportDialogOpen}
        onClose={() => setReportDialogOpen(false)}
        onGenerate={handleGenerateReport}
        isGenerating={isGeneratingReport}
      />
    </>
  );
}
