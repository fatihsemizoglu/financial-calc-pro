import { motion } from 'framer-motion';
import { ArrowRight, Calculator as CalcIcon } from 'lucide-react';
import type { CalculationData } from '@/lib/api';
import { getCategoryColor } from '@/lib/categoryColors';

interface HorizontalCalculatorCardProps {
  calc: CalculationData;
  index?: number;
  variant?: 'home' | 'category';
}

export function HorizontalCalculatorCard({
  calc,
  index = 0,
  variant = 'home',
}: HorizontalCalculatorCardProps) {
  const categoryColor = getCategoryColor(calc.category || '');
  const description = (calc as any).shortDescription || (calc as any).description || '';
  const href = `/hesaplama/${calc.slug}`;

  const isCategory = variant === 'category';

  return (
    <motion.a
      href={href}
      initial={{ opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: index * 0.03, ease: 'easeOut' }}
      viewport={{ once: true, margin: '-40px' }}
      className="group flex items-center gap-4 sm:gap-5 py-5 sm:py-6 px-3 sm:px-4 bg-white rounded-xl border border-slate-200 transition-all duration-200 hover:bg-slate-50/60 hover:shadow-sm"
    >
      {/* Sol: Kare Görsel - VakıfBank tarzı 155x155 */}
      <div
        className={`relative flex-shrink-0 ${
          isCategory
            ? 'w-[96px] h-[96px] sm:w-[120px] sm:h-[120px]'
            : 'w-[96px] h-[96px] sm:w-[120px] sm:h-[120px] lg:w-[155px] lg:h-[155px]'
        } bg-gradient-to-br from-slate-50 to-slate-100 rounded-md overflow-hidden flex items-center justify-center`}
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
            className={`relative z-10 flex items-center justify-center w-[78%] h-[78%] rounded-md bg-gradient-to-br ${categoryColor} shadow-sm transition-transform duration-300 group-hover:scale-105`}
          >
            <CalcIcon
              className="h-7 w-7 sm:h-9 sm:w-9 lg:h-11 lg:w-11 text-white"
              strokeWidth={1.8}
            />
          </div>
        )}
      </div>

      {/* Sağ: Başlık + Açıklama + Buton - VakıfBank tarzı dikey istif */}
      <div className="flex-1 min-w-0 flex flex-col">
        <h3 className="text-base sm:text-lg lg:text-xl font-semibold text-slate-800 leading-snug mb-1.5 sm:mb-2 line-clamp-2 group-hover:text-slate-900 transition-colors">
          {calc.title}
        </h3>
        <p className="text-xs sm:text-sm text-slate-500 leading-relaxed line-clamp-2 sm:line-clamp-2 mb-3 sm:mb-4">
          {description ||
            (calc.category
              ? `${calc.category} kategorisinde profesyonel hesaplama aracı`
              : 'Profesyonel finansal hesaplama aracı')}
        </p>

        {/* Hesapla butonu - VakıfBank tarzı küçük borderli link */}
        <span className="self-start inline-flex items-center gap-1.5 px-3 sm:px-4 py-1.5 sm:py-2 text-xs sm:text-sm font-semibold text-slate-700 bg-white border border-slate-300 hover:border-slate-500 hover:bg-slate-50 rounded-md transition-colors duration-200 group-hover:translate-y-[-1px]">
          Hesapla
          <ArrowRight className="h-3.5 w-3.5 sm:h-4 sm:w-4 transition-transform group-hover:translate-x-0.5" />
        </span>
      </div>
    </motion.a>
  );
}
