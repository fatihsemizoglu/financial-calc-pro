import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  Trash2,
  TrendingUp,
  TrendingDown,
  Minus,
  GitCompare,
  Share2,
  Check,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { copyShareUrl } from '@/lib/scenarioShare';

export interface ScenarioSnapshot {
  id: string;
  label: string;
  results: Record<string, number | string>;
  timestamp: string;
}

interface ScenarioCompareProps {
  scenarios: ScenarioSnapshot[];
  onRemove: (id: string) => void;
  onClose: () => void;
}

const COLORS = [
  'from-blue-500 to-cyan-500',
  'from-violet-500 to-purple-500',
  'from-emerald-500 to-teal-500',
  'from-amber-500 to-orange-500',
];

/** Calculate % difference between two values */
function pctDiff(a: number | string, b: number | string): string | null {
  if (typeof a !== 'number' || typeof b !== 'number' || b === 0) return null;
  const pct = ((a - b) / Math.abs(b)) * 100;
  if (Math.abs(pct) < 0.01) return '0%';
  return `${pct > 0 ? '+' : ''}${pct.toFixed(1)}%`;
}

function DiffIndicator({ a, b }: { a: number | string; b: number | string }) {
  const diff = pctDiff(a, b);
  if (!diff) return <Minus className="h-3 w-3 text-slate-400" />;

  const isPositive = diff.startsWith('+');
  const isZero = diff === '0%';

  if (isZero) return <Minus className="h-3 w-3 text-slate-400" />;

  return (
    <span
      className={`inline-flex items-center gap-0.5 text-xs font-semibold ${isPositive ? 'text-emerald-600' : 'text-red-600'}`}
    >
      {isPositive ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
      {diff}
    </span>
  );
}

export function ScenarioCompare({ scenarios, onRemove, onClose }: ScenarioCompareProps) {
  const [copied, setCopied] = useState(false);

  const handleShare = async () => {
    const ok = await copyShareUrl(scenarios);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  // Collect all unique result keys across all scenarios
  const allKeys = Array.from(new Set(scenarios.flatMap((s) => Object.keys(s.results))));

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.3 }}
      className="mt-4 max-w-full overflow-hidden"
    >
      <Card className="max-w-full overflow-hidden rounded-2xl border-0 bg-white shadow-xl">
        <div className="h-1.5 bg-gradient-to-r from-blue-500 via-violet-500 to-purple-500" />

        <CardHeader className="pb-3">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <CardTitle className="flex min-w-0 items-start gap-3 text-base sm:text-lg">
              <div className="p-2 bg-gradient-to-br from-blue-500 to-violet-600 rounded-xl">
                <GitCompare className="h-5 w-5 text-white" />
              </div>
              <div className="min-w-0">
                <span className="text-slate-900 break-words">Senaryo Karşılaştırma</span>
                <span className="block text-xs font-normal text-slate-500 sm:ml-2 sm:inline">
                  {scenarios.length} senaryo kaydedildi
                </span>
              </div>
            </CardTitle>
            <div className="flex flex-wrap items-center gap-1">
              <Button
                variant="ghost"
                size="sm"
                onClick={handleShare}
                className={`flex items-center gap-1.5 h-8 px-2.5 rounded-lg transition-all ${
                  copied
                    ? 'bg-emerald-50 text-emerald-700'
                    : 'bg-violet-50 text-violet-700 hover:bg-violet-100'
                }`}
                aria-label="Senaryoları paylaş"
              >
                {copied ? <Check className="h-3.5 w-3.5" /> : <Share2 className="h-3.5 w-3.5" />}
                <span className="text-xs font-medium">{copied ? 'Kopyalandı!' : 'Paylaş'}</span>
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={onClose}
                className="h-8 w-8 p-0 text-slate-500 hover:text-slate-900"
                aria-label="Kapat"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </CardHeader>

        <CardContent>
          {/* Scenario badges */}
          <div className="flex flex-wrap gap-2 mb-5">
            {scenarios.map((s, i) => (
              <Badge
                key={s.id}
                className={`bg-gradient-to-r ${COLORS[i % COLORS.length]} text-white border-0 shadow-md px-3 py-1 gap-2`}
              >
                <span className="font-medium">{s.label}</span>
                <span className="opacity-70 text-[10px]">{s.timestamp}</span>
                <button
                  onClick={() => onRemove(s.id)}
                  className="ml-1 hover:bg-white/20 rounded p-0.5 transition-colors"
                  aria-label={`${s.label} senaryosunu kaldır`}
                >
                  <Trash2 className="h-3 w-3" />
                </button>
              </Badge>
            ))}
          </div>

          {/* Comparison Table */}
          <div className="-mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0">
            <table className="min-w-[520px] w-full border-collapse text-sm">
              <thead>
                <tr className="border-b border-slate-100">
                  <th className="text-left py-2 px-2 text-slate-500 font-medium min-w-[120px]">
                    Sonuç
                  </th>
                  {scenarios.map((s, i) => (
                    <th key={s.id} className="text-right py-2 px-2 font-semibold min-w-[100px]">
                      <span
                        className={`inline-block bg-gradient-to-r ${COLORS[i % COLORS.length]} bg-clip-text text-transparent`}
                      >
                        {s.label}
                      </span>
                    </th>
                  ))}
                  {scenarios.length >= 2 && (
                    <th className="text-center py-2 px-2 text-slate-500 font-medium min-w-[80px]">
                      Fark
                    </th>
                  )}
                </tr>
              </thead>
              <tbody>
                <AnimatePresence>
                  {allKeys.map((key) => {
                    const firstVal = scenarios[0]?.results[key] ?? '-';
                    const lastVal = scenarios[scenarios.length - 1]?.results[key] ?? '-';
                    return (
                      <motion.tr
                        key={key}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="border-b border-slate-50 hover:bg-slate-50/50 transition-colors"
                      >
                        <td className="py-2.5 px-2 font-medium text-slate-700 capitalize">
                          {key.replace(/_/g, ' ')}
                        </td>
                        {scenarios.map((s) => {
                          const val = s.results[key];
                          return (
                            <td
                              key={s.id}
                              className="text-right py-2.5 px-2 font-bold text-slate-900"
                            >
                              {typeof val === 'number'
                                ? val.toLocaleString('tr-TR', {
                                    minimumFractionDigits: 2,
                                    maximumFractionDigits: 2,
                                  })
                                : (val ?? '-')}
                            </td>
                          );
                        })}
                        {scenarios.length >= 2 && (
                          <td className="text-center py-2.5 px-2">
                            <DiffIndicator a={lastVal} b={firstVal} />
                          </td>
                        )}
                      </motion.tr>
                    );
                  })}
                </AnimatePresence>
              </tbody>
            </table>
          </div>

          <p className="text-xs text-slate-500 mt-4 text-center">
            💡 Değerleri değiştirdikçe yeni senaryo kaydedin ve farkları görün.
          </p>
        </CardContent>
      </Card>
    </motion.div>
  );
}
