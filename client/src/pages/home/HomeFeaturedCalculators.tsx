import { Link } from 'wouter';
import { motion } from 'framer-motion';
import { ArrowRight, Flame } from 'lucide-react';
import type { CalculationData } from '@/lib/api';
import { CalculatorCard } from '@/components/calculator/CalculatorCard';
import { SectionHeader } from '@/components/calculator/SectionHeader';

interface HomeFeaturedCalculatorsProps {
  popularCalculations?: CalculationData[];
  latestCalculations?: CalculationData[];
}

export function HomeFeaturedCalculators({
  popularCalculations,
  latestCalculations,
}: HomeFeaturedCalculatorsProps) {
  const displayCalculations =
    popularCalculations && popularCalculations.length > 0
      ? popularCalculations
      : latestCalculations
        ? latestCalculations.slice(0, 6)
        : [];

  if (displayCalculations.length === 0) return null;

  return (
    <section className="relative py-16 sm:py-20 overflow-hidden bg-gradient-to-b from-white via-violet-50/30 to-white">
      <div className="absolute top-0 left-0 w-[400px] h-[400px] bg-violet-200/20 rounded-full blur-3xl -translate-y-1/2 -translate-x-1/2" />
      <div className="absolute bottom-0 right-0 w-[400px] h-[400px] bg-fuchsia-200/20 rounded-full blur-3xl translate-y-1/2 translate-x-1/2" />

      <div className="relative container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <SectionHeader
            badge="En Çok Kullanılanlar"
            badgeIcon={Flame}
            title="Popüler Hesaplamalar"
            description="Kullanıcıların en çok tercih ettiği finansal hesaplama araçları"
            badgeColorClass="bg-violet-50 border-violet-200 text-violet-700"
            iconColorClass="text-violet-500"
            titleGradientClass="bg-gradient-to-r from-violet-600 via-purple-600 to-fuchsia-600 bg-clip-text text-transparent"
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6 mb-10">
            {displayCalculations.slice(0, 6).map((calc, index) => (
              <CalculatorCard key={calc.id} calc={calc} index={index} badge="popular" />
            ))}
          </div>

          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            transition={{ duration: 0.4, delay: 0.2 }}
            viewport={{ once: true }}
            className="text-center"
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
