import { Link } from 'wouter';
import { motion } from 'framer-motion';
import { ArrowRight, Sparkles } from 'lucide-react';
import type { CalculationData } from '@/lib/api';
import { HorizontalCalculatorCard } from '@/components/calculator/HorizontalCalculatorCard';
import { SectionHeader } from '@/components/calculator/SectionHeader';
import { CalculatorCardSkeleton } from '@/components/SkeletonLoaders';

interface HomeLatestCalculatorsProps {
  latestCalculations?: CalculationData[];
  isLoading?: boolean;
}

export function HomeLatestCalculators({
  latestCalculations,
  isLoading,
}: HomeLatestCalculatorsProps) {
  const items = (latestCalculations || []).slice(0, 8);

  // Don't render if no data and not loading
  if (!isLoading && items.length === 0) return null;

  return (
    <section className="relative py-12 sm:py-16 overflow-hidden bg-white">
      <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-blue-200/20 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-purple-200/20 rounded-full blur-3xl translate-y-1/2 -translate-x-1/2 pointer-events-none" />

      <div className="relative container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-5xl mx-auto">
          <SectionHeader
            badge="Yeni Eklenenler"
            badgeIcon={Sparkles}
            title="Yeni Hesaplama Araçları"
            description="En son eklenen finansal hesaplama araçlarını keşfedin"
            badgeColorClass="bg-blue-50 border-blue-200 text-blue-700"
            iconColorClass="text-blue-500"
            titleGradientClass="bg-gradient-to-r from-blue-600 via-cyan-600 to-purple-600 bg-clip-text text-transparent"
          />

          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {isLoading
              ? // Show skeleton loaders while loading
                Array.from({ length: 8 }).map((_, index) => <CalculatorCardSkeleton key={index} />)
              : // Show actual data
                items.map((calc, index) => (
                  <HorizontalCalculatorCard
                    key={calc.id}
                    calc={calc}
                    index={index}
                    variant="home"
                  />
                ))}
          </div>

          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            transition={{ duration: 0.4, delay: 0.2 }}
            viewport={{ once: true }}
            className="text-center mt-10"
          >
            <Link
              href="/hesaplamalar"
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-slate-700 hover:text-white bg-white border border-slate-200 hover:bg-gradient-to-r hover:from-blue-600 hover:to-purple-600 hover:border-transparent rounded-xl transition-all duration-300 shadow-sm hover:shadow-lg"
            >
              Tüm Hesaplamaları Görüntüle
              <ArrowRight className="h-4 w-4" />
            </Link>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
