import { Link } from 'wouter';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import type { CalculationData } from '@/lib/api';
import { HorizontalCalculatorCard } from '@/components/calculator/HorizontalCalculatorCard';

interface HomeFeaturedCalculatorsProps {
  popularCalculations?: CalculationData[];
  latestCalculations?: CalculationData[];
  isLoading?: boolean;
}

export function HomeFeaturedCalculators({
  popularCalculations,
  latestCalculations,
  isLoading,
}: HomeFeaturedCalculatorsProps) {
  const displayCalculations =
    popularCalculations && popularCalculations.length > 0
      ? popularCalculations
      : latestCalculations
        ? latestCalculations.slice(0, 8)
        : [];

  if (!isLoading && displayCalculations.length === 0) return null;

  return (
    <section className="py-12 sm:py-16">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto">
          {/* Header - musavirlerkulubu tarzi */}
          <div className="flex items-center gap-3 mb-6">
            <span className="flex-none w-9 h-9 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-500 text-white flex items-center justify-center shadow-md shadow-emerald-500/30">
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
              </svg>
            </span>
            <h2 className="text-[18px] md:text-[22px] font-semibold text-slate-900">
              En Çok Kullanılan Araçlar
            </h2>
          </div>

          {/* Grid - musavirlerkulubu tarzi: 2-col md:4-col */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {isLoading
              ? Array.from({ length: 8 }).map((_, index) => (
                  <div
                    key={index}
                    className="bg-white rounded-2xl border border-slate-200 p-3.5 animate-pulse"
                  >
                    <div className="w-10 h-10 rounded-xl bg-slate-200 mb-2.5" />
                    <div className="h-4 bg-slate-200 rounded w-3/4 mb-2" />
                    <div className="h-3 bg-slate-200 rounded w-full" />
                  </div>
                ))
              : displayCalculations
                  .slice(0, 8)
                  .map((calc, index) => (
                    <HorizontalCalculatorCard
                      key={calc.id}
                      calc={calc}
                      index={index}
                      variant="home"
                    />
                  ))}
          </div>

          {/* View All Button */}
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            transition={{ duration: 0.4, delay: 0.2 }}
            viewport={{ once: true }}
            className="text-center mt-8"
          >
            <Link
              href="/hesaplamalar"
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-slate-600 bg-white border border-slate-200 hover:border-slate-300 hover:text-slate-800 rounded-xl transition-all duration-200 shadow-sm hover:shadow-md"
            >
              Tüm Araçları Gör
              <ArrowRight className="h-4 w-4" />
            </Link>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
