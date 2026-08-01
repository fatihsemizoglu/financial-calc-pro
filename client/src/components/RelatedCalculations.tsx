import { Link } from 'wouter';
import { ArrowRight, TrendingUp } from 'lucide-react';
import type { Calculation } from '@shared/schema';

interface RelatedCalculationsProps {
  calculations: Calculation[];
  currentSlug?: string;
  limit?: number;
}

/**
 * İlgili Hesaplamalar Akışı — aynı kategorideki diğer hesaplamaları
 * akış kartları olarak gösterir (Feature #6).
 */
export function RelatedCalculations({
  calculations,
  currentSlug,
  limit = 4,
}: RelatedCalculationsProps) {
  const items = calculations.filter((c) => c.slug !== currentSlug).slice(0, limit);

  if (items.length === 0) return null;

  return (
    <section className="mt-8">
      <div className="flex items-center gap-2 mb-4">
        <div className="w-1 h-6 bg-gradient-to-b from-emerald-500 to-cyan-500 rounded-full" />
        <h2 className="text-lg font-semibold text-slate-800">İlgili Hesaplamalar</h2>
      </div>
      <div className="grid sm:grid-cols-2 gap-3">
        {items.map((calc) => (
          <Link
            key={calc.id}
            href={`/hesaplama/${calc.slug}`}
            className="group flex items-center justify-between gap-3 p-4 rounded-xl border border-slate-200 bg-white hover:border-emerald-300 hover:shadow-md transition-all"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 shrink-0 rounded-xl bg-gradient-to-br from-emerald-100 to-cyan-100 flex items-center justify-center">
                <TrendingUp className="w-5 h-5 text-emerald-600" />
              </div>
              <div className="min-w-0">
                <h3 className="text-sm font-medium text-slate-800 truncate">{calc.title}</h3>
                {calc.description && (
                  <p className="text-xs text-slate-500 truncate">{calc.description}</p>
                )}
              </div>
            </div>
            <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-emerald-600 group-hover:translate-x-0.5 transition-all shrink-0" />
          </Link>
        ))}
      </div>
    </section>
  );
}
