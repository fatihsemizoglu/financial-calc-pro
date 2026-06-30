import { Link } from 'wouter';
import { motion } from 'framer-motion';
import { ArrowRight, Flame } from 'lucide-react';
import type { CalculationData } from '@/lib/api';
import { HorizontalCalculatorCard } from '@/components/calculator/HorizontalCalculatorCard';
import { SectionHeader } from '@/components/calculator/SectionHeader';
import { CalculatorCardSkeleton } from '@/components/SkeletonLoaders';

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
        ? latestCalculations.slice(0, 6)
        : [];

  if (!isLoading && displayCalculations.length === 0) return null;

  return (
    <section className="relative py-12 sm:py-16 overflow-hidden bg-slate-50/50">
      <div className="absolute top-0 left-0 w-[400px] h-[400px] bg-violet-200/20 rounded-full blur-3xl -translate-y-1/2 -translate-x-1/2 pointer-events-none" />
      <div className="absolute bottom-0 right-0 w-[400px] h-[400px] bg-fuchsia-200/20 rounded-full blur-3xl translate-y-1/2 translate-x-1/2 pointer-events-none" />

      <div className="relative container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-5xl mx-auto">
          <SectionHeader
            badge="En Çok Kullanılanlar"
            badgeIcon={Flame}
            title="Popüler Hesaplamalar"
            description="Kullanıcıların en çok tercih ettiği finansal hesaplama araçları"
            badgeColorClass="bg-violet-50 border-violet-200 text-violet-700"
            iconColorClass="text-violet-500"
            titleGradientClass="bg-gradient-to-r from-violet-600 via-purple-600 to-fuchsia-600 bg-clip-text text-transparent"
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {isLoading ? (
              Array.from({ length: 6 }).map((_, index) => (
                <CalculatorCardSkeleton key={index} />
              ))
            ) : (
              displayCalculations.slice(0, 6).map((calc, index) => (
                <HorizontalCalculatorCard key={calc.id} calc={calc} index={index} variant="home" />
              ))
            )}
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
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-slate-700 hover:text-white bg-white border border-slate-200 hover:bg-gradient-to-r hover:from-violet-600 hover:to-fuchsia-600 hover:border-transparent rounded-xl transition-all duration-300 shadow-sm hover:shadow-lg"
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
