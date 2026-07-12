import { ArrowRight, Calculator as CalcIcon } from 'lucide-react';
import type { CalculationData } from '@/lib/api';
import { getCategoryColor } from '@/lib/categoryColors';

interface HorizontalCalculatorCardProps {
  calc: CalculationData;
  index?: number;
  variant?: 'home' | 'category' | 'featured';
}

export function HorizontalCalculatorCard({
  calc,
  index = 0,
  variant = 'home',
}: HorizontalCalculatorCardProps) {
  const categoryColor = getCategoryColor(calc.category || '');
  const description = (calc as any).shortDescription || (calc as any).description || '';
  const href = `/hesaplama/${calc.slug}`;

  const isFeatured = variant === 'featured';
  const isCategory = variant === 'category';

  return (
    <a
      href={href}
      className={`group flex items-center gap-4 sm:gap-5 transition-all ${
        isFeatured
          ? 'py-4 px-4 sm:px-5 bg-white dark:bg-neutral-800 rounded-lg border border-neutral-200 dark:border-neutral-700 hover:border-amber-200 dark:hover:border-amber-800 hover:shadow-sm'
          : 'py-5 sm:py-6 px-3 sm:px-4 bg-white dark:bg-neutral-800 rounded-xl border border-neutral-200 dark:border-neutral-700 hover:bg-neutral-50 dark:hover:bg-neutral-750 hover:shadow-sm'
      }`}
    >
      <div
        className={`relative flex-shrink-0 ${
          isCategory
            ? 'w-[96px] h-[96px] sm:w-[120px] sm:h-[120px]'
            : isFeatured
              ? 'w-12 h-12 sm:w-14 sm:h-14'
              : 'w-[96px] h-[96px] sm:w-[120px] sm:h-[120px] lg:w-[155px] lg:h-[155px]'
        } rounded-md overflow-hidden flex items-center justify-center bg-gradient-to-br from-neutral-50 to-neutral-100 dark:from-neutral-700 dark:to-neutral-800`}
      >
        <div
          className={`absolute inset-0 opacity-0 group-hover:opacity-15 transition-opacity duration-300 bg-gradient-to-br ${categoryColor}`}
        />
        {calc.mainImage ? (
          <img
            src={calc.mainImage}
            alt={calc.title}
            className="relative z-10 w-[78%] h-[78%] object-contain transition-transform duration-300 group-hover:scale-105"
            loading="lazy"
          />
        ) : (
          <div
            className={`relative z-10 flex items-center justify-center ${
              isFeatured ? 'w-8 h-8 sm:w-10 sm:h-10' : 'w-[78%] h-[78%]'
            } rounded-md bg-gradient-to-br ${categoryColor} shadow-sm transition-transform duration-300 group-hover:scale-105`}
          >
            <CalcIcon
              className={`text-white ${isFeatured ? 'h-4 w-4 sm:h-5 sm:w-5' : 'h-7 w-7 sm:h-9 sm:w-9 lg:h-11 lg:w-11'}`}
              strokeWidth={1.8}
            />
          </div>
        )}
      </div>

      <div className="flex-1 min-w-0 flex flex-col">
        <h3
          className={`font-semibold text-neutral-800 dark:text-neutral-200 leading-snug mb-1.5 line-clamp-1 group-hover:text-neutral-900 dark:group-hover:text-white transition-colors ${
            isFeatured ? 'text-sm sm:text-base' : 'text-base sm:text-lg lg:text-xl'
          }`}
        >
          {calc.title}
        </h3>
        <p className="text-xs sm:text-sm text-neutral-500 dark:text-neutral-400 leading-relaxed line-clamp-1 mb-3 sm:mb-4">
          {description ||
            (calc.category
              ? `${calc.category} kategorisinde profesyonel hesaplama aracı`
              : 'Profesyonel finansal hesaplama aracı')}
        </p>

        <span
          className={`self-start inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium transition-colors ${
            isFeatured
              ? 'text-amber-600 dark:text-amber-400 group-hover:text-amber-700 dark:group-hover:text-amber-300'
              : 'text-neutral-600 dark:text-neutral-400 border border-neutral-200 dark:border-neutral-700 hover:border-neutral-300 dark:hover:border-neutral-600 rounded-md px-3 sm:px-4 py-1.5 sm:py-2 hover:bg-neutral-50 dark:hover:bg-neutral-700'
          }`}
        >
          Hesapla
          <ArrowRight className="h-3.5 w-3.5 sm:h-4 sm:w-4 transition-transform group-hover:translate-x-0.5" />
        </span>
      </div>
    </a>
  );
}
