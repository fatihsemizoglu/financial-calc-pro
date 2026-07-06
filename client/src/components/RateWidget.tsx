import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  TrendingUp,
  TrendingDown,
  Minus,
  RefreshCw,
  ChevronDown,
  ChevronUp,
  Clock,
} from 'lucide-react';
import { useRates } from '@/hooks/useRates';

const MAJOR_CURRENCIES = ['USD', 'EUR', 'GBP', 'CHF'];
const MAJOR_GOLD = ['gram', 'quarter', 'ounce'];

function formatTime(isoString: string | null): string {
  if (!isoString) return '—';
  try {
    return new Date(isoString).toLocaleTimeString('tr-TR', {
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return '—';
  }
}

export function RateWidget() {
  const { rates, isLoading, refetch, formatRate, formatChange, getChangeClass } = useRates();
  const [expanded, setExpanded] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await refetch();
    setTimeout(() => setIsRefreshing(false), 1000);
  };

  if (isLoading && !rates) {
    return (
      <div className="bg-white rounded-xl border border-slate-200 p-2.5 shadow-sm">
        <div className="animate-pulse flex gap-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-8 w-20 bg-slate-100 rounded" />
          ))}
        </div>
      </div>
    );
  }

  const displayRates = MAJOR_CURRENCIES.map((code) => {
    const r = rates?.exchangeRates?.find((e) => e.currency_code.toUpperCase() === code);
    return { code, rate: r };
  });

  return (
    <div className="relative">
      <motion.div
        className="bg-white/90 backdrop-blur-sm rounded-xl border border-slate-200 shadow-sm"
        layout
      >
        <div className="flex items-center gap-1 px-3 py-2">
          {displayRates.map(({ code, rate }) => (
            <a
              key={code}
              href={`/hesaplama/${code.toLowerCase()}-try`}
              className="flex items-center gap-1.5 px-2 py-1 rounded-lg hover:bg-slate-100 transition-colors group"
              title={rate?.currency_name ?? code}
            >
              <span className="text-xs font-bold text-slate-800 min-w-[2.5rem]">{code}</span>
              <span className="text-xs font-semibold text-slate-900 tabular-nums">
                {formatRate(rate?.sell_rate, { decimals: 4 })}
              </span>
              {rate?.change_rate != null && (
                <span
                  className={`text-[10px] flex items-center gap-0.5 ${getChangeClass(rate.change_rate)}`}
                >
                  {rate.change_rate > 0 ? (
                    <TrendingUp className="h-2.5 w-2.5" />
                  ) : rate.change_rate < 0 ? (
                    <TrendingDown className="h-2.5 w-2.5" />
                  ) : (
                    <Minus className="h-2.5 w-2.5" />
                  )}
                  {formatChange(rate.change_rate)}
                </span>
              )}
            </a>
          ))}

          <button
            onClick={() => setExpanded(!expanded)}
            className="p-1 rounded-md hover:bg-slate-100 text-slate-400 transition-colors"
            aria-label={expanded ? 'Daralt' : 'Genişlet'}
          >
            {expanded ? (
              <ChevronUp className="h-3.5 w-3.5" />
            ) : (
              <ChevronDown className="h-3.5 w-3.5" />
            )}
          </button>

          <button
            onClick={handleRefresh}
            disabled={isRefreshing}
            className="p-1 rounded-md hover:bg-slate-100 text-slate-400 transition-colors disabled:opacity-50"
            aria-label="Yenile"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
          </button>
        </div>

        <AnimatePresence>
          {expanded && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="overflow-hidden border-t border-slate-100"
            >
              <div className="p-3 space-y-3 text-xs">
                <div>
                  <h4 className="font-semibold text-slate-700 mb-1.5 text-[11px] uppercase tracking-wider">
                    Altın Fiyatları
                  </h4>
                  <div className="grid grid-cols-3 gap-1.5">
                    {rates?.goldPrices
                      ?.filter((g) => MAJOR_GOLD.includes(g.gold_type))
                      .map((g) => (
                        <a
                          key={g.gold_type}
                          href={`/hesaplama/altin-${g.gold_type}`}
                          className="flex items-center justify-between px-2 py-1.5 rounded-lg bg-amber-50 hover:bg-amber-100 transition-colors"
                        >
                          <span className="text-slate-600">{g.display_name}</span>
                          <span className="font-semibold text-slate-900 tabular-nums">
                            {formatRate(g.sell_rate, { decimals: 2 })}
                          </span>
                        </a>
                      ))}
                  </div>
                </div>

                <div>
                  <h4 className="font-semibold text-slate-700 mb-1.5 text-[11px] uppercase tracking-wider">
                    Faiz Oranları
                  </h4>
                  <div className="grid grid-cols-2 gap-1.5">
                    {rates?.interestRates?.slice(0, 4).map((r) => (
                      <a
                        key={`${r.rate_type}-${r.term_months ?? 'genel'}`}
                        href={`/hesaplama/faiz-orani`}
                        className="flex items-center justify-between px-2 py-1.5 rounded-lg bg-blue-50 hover:bg-blue-100 transition-colors"
                      >
                        <span className="text-slate-600">{r.display_name}</span>
                        <span className="font-semibold text-slate-900 tabular-nums">
                          %{r.avg_rate.toFixed(2)}
                        </span>
                      </a>
                    ))}
                  </div>
                </div>

                <div className="flex items-center justify-between text-[10px] text-slate-400 pt-1 border-t border-slate-100">
                  <span className="flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    {rates?.lastUpdate
                      ? `Son güncelleme: ${formatTime(rates.lastUpdate)}`
                      : 'Henüz güncellenmedi'}
                  </span>
                  <span className="text-slate-300">
                    Kaynak: {rates?.source === 'tcmb' ? 'TCMB' : 'Gösterge'}
                  </span>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
