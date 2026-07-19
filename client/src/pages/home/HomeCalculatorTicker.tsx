import { Link } from 'wouter';
import { Calculator, ArrowRight } from 'lucide-react';
import { useRecentCalculations } from '@/lib/apiQueries';

export function HomeCalculatorTicker() {
  const { data: latestCalculations } = useRecentCalculations(10);

  if (!latestCalculations || latestCalculations.length === 0) {
    return null;
  }

  const tickerItems = latestCalculations.slice(0, 8);

  return (
    <div className="bg-white/70 backdrop-blur-2xl border-y border-white/20 shadow-sm overflow-hidden">
      <div className="flex items-center">
        <div className="shrink-0 bg-gradient-to-r from-blue-500 to-cyan-500 px-4 py-3 flex items-center gap-2 z-10 shadow-sm">
          <Calculator className="h-4 w-4 text-white" />
          <span className="text-white font-bold text-sm whitespace-nowrap">Yeni Hesaplamalar</span>
        </div>

        <div className="flex-1 overflow-hidden relative">
          <div className="flex animate-ticker-scroll">
            {[...tickerItems, ...tickerItems].map((calc, index) => (
              <Link
                key={`${calc.id}-${index}`}
                href={`/hesaplama/${calc.slug}`}
                className="flex items-center gap-2 px-6 py-3 text-slate-600 hover:text-blue-600 whitespace-nowrap transition-colors shrink-0"
              >
                <span className="text-sm font-medium">{calc.title}</span>
                <ArrowRight className="h-3 w-3 text-slate-300" />
              </Link>
            ))}
          </div>
        </div>
      </div>

      <style>{`
        @keyframes ticker-scroll {
          0 {
            transform: translateX(0);
          }
          100% {
            transform: translateX(-50%);
          }
        }
        .animate-ticker-scroll {
          animation: ticker-scroll 30s linear infinite;
        }
        .animate-ticker-scroll:hover {
          animation-play-state: paused;
        }
      `}</style>
    </div>
  );
}
