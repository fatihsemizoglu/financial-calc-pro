import { useQuery } from '@tanstack/react-query';
import { Link } from 'wouter';
import { Calculator, ArrowRight } from 'lucide-react';

interface Calculation {
  id: string;
  title: string;
  slug: string;
  category: string;
  createdAt: string;
}

export function HomeCalculatorTicker() {
  const { data: latestCalculations } = useQuery<Calculation[]>({
    queryKey: ['/api/calculations', { limit: 10, sort: 'createdAt', order: 'desc' }],
    staleTime: 5 * 60 * 1000,
  });

  if (!latestCalculations || latestCalculations.length === 0) {
    return null;
  }

  const tickerItems = latestCalculations.slice(0, 8);

  return (
    <div className="bg-gradient-to-r from-blue-600 via-violet-600 to-purple-600 overflow-hidden">
      <div className="flex items-center">
        <div className="shrink-0 bg-white/20 px-4 py-3 flex items-center gap-2 z-10">
          <Calculator className="h-4 w-4 text-white" />
          <span className="text-white font-bold text-sm whitespace-nowrap">Yeni Hesaplamalar</span>
        </div>

        <div className="flex-1 overflow-hidden relative">
          <div className="flex animate-ticker-scroll">
            {[...tickerItems, ...tickerItems].map((calc, index) => (
              <Link
                key={`${calc.id}-${index}`}
                href={`/hesaplama/${calc.slug}`}
                className="flex items-center gap-2 px-6 py-3 text-white/90 hover:text-white whitespace-nowrap transition-colors shrink-0"
              >
                <span className="text-sm font-medium">{calc.title}</span>
                <ArrowRight className="h-3 w-3 opacity-60" />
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
