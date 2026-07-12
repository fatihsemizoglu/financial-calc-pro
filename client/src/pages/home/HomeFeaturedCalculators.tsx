import { Link } from 'wouter';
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
    <section className="py-16 sm:py-20 bg-neutral-50 dark:bg-neutral-900">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-5xl mx-auto">
          <SectionHeader
            badge="En Çok Kullanılanlar"
            badgeIcon={Flame}
            title="Popüler Hesaplamalar"
            description="Kullanıcıların en çok tercih ettiği finansal hesaplama araçları"
          />

          <div className="flex flex-col gap-3">
            {isLoading
              ? Array.from({ length: 6 }).map((_, index) => <CalculatorCardSkeleton key={index} />)
              : displayCalculations
                  .slice(0, 6)
                  .map((calc, index) => (
                    <HorizontalCalculatorCard
                      key={calc.id}
                      calc={calc}
                      index={index}
                      variant="featured"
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
