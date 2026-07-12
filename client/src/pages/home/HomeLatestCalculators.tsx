import { Link } from 'wouter';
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
  const items = (latestCalculations || []).slice(0, 6);

  if (!isLoading && items.length === 0) return null;

  return (
    <section className="py-16 sm:py-20 bg-white dark:bg-neutral-950">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-5xl mx-auto">
          <SectionHeader
            badge="Yeni Eklenenler"
            badgeIcon={Sparkles}
            title="Yeni Hesaplama Araçları"
            description="En son eklenen finansal hesaplama araçlarını keşfedin"
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {isLoading
              ? Array.from({ length: 6 }).map((_, index) => <CalculatorCardSkeleton key={index} />)
              : items.map((calc, index) => (
                  <HorizontalCalculatorCard
                    key={calc.id}
                    calc={calc}
                    index={index}
                    variant="home"
                  />
                ))}
          </div>

          <div className="text-center mt-10">
            <Link
              href="/hesaplamalar"
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-neutral-600 dark:text-neutral-400 border border-neutral-200 dark:border-neutral-800 rounded-lg hover:border-neutral-300 dark:hover:border-neutral-700 hover:text-neutral-900 dark:hover:text-white transition-all"
            >
              Tüm Hesaplamaları Görüntüle
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
