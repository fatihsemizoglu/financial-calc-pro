import { motion } from 'framer-motion';
import { ArrowRight, Calculator as CalcIcon } from 'lucide-react';
import type { CalculationData } from '@/lib/api';
import { getCategoryColor } from '@/lib/categoryColors';

interface HorizontalCalculatorCardProps {
  calc: CalculationData;
  index: number;
}

export function HorizontalCalculatorCard({ calc, index }: HorizontalCalculatorCardProps) {
  const categoryColor = getCategoryColor(calc.category || '');
  const description =
    (calc as any).shortDescription || (calc as any).description || '';
  const href = `/hesaplama/${calc.slug}`;

  return (
    <motion.a
      href={href}
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: index * 0.04, ease: 'easeOut' }}
      viewport={{ once: true, margin: '-40px' }}
      className="group flex items-start gap-4 sm:gap-5 p-4 sm:p-5 bg-white border border-slate-200 rounded-2xl transition-all duration-300 hover:shadow-lg hover:border-slate-300"
    >
      {/* Sol: Kare Görsel (155x155 tarzı) */}
      <div className="relative flex-shrink-0 w-[96px] h-[96px] sm:w-[120px] sm:h-[120px] lg:w-[155px] lg:h-[155px] bg-gradient-to-br from-slate-50 to-slate-100 rounded-xl overflow-hidden flex items-center justify-center border border-slate-100">
        <div
          className={`absolute inset-0 opacity-0 group-hover:opacity-15 transition-opacity duration-500 bg-gradient-to-br ${categoryColor}`}
        />
        {calc.mainImage ? (
          <img
            src={calc.mainImage}
            alt={calc.title}
            className="relative z-10 w-[78%] h-[78%] object-contain transition-transform duration-500 group-hover:scale-110"
            loading="lazy"
          />
        ) : (
          <div
            className={`relative z-10 flex items-center justify-center w-[78%] h-[78%] rounded-xl bg-gradient-to-br ${categoryColor} shadow-md transition-transform duration-500 group-hover:scale-110`}
          >
            <CalcIcon className="h-7 w-7 sm:h-9 sm:w-9 lg:h-11 lg:w-11 text-white" strokeWidth={1.8} />
         </div>
        )}
     </div>

      {/* Sağ: Başlık + Açıklama + Buton */}
      <div className="flex-1 min-w-0 flex flex-col">
        <h3 className="text-base sm:text-lg lg:text-xl font-bold text-slate-900 leading-snug mb-1.5 sm:mb-2 line-clamp-2 group-hover:text-slate-700 transition-colors">
          {calc.title}
       </h3>
        <p className="text-xs sm:text-sm text-slate-500 leading-relaxed line-clamp-2 sm:line-clamp-3 mb-3 sm:mb-4 flex-1">
          {description ||
            (calc.category
              ? `${calc.category} kategorisinde profesyonel hesaplama aracı`
              : 'Profesyonel finansal hesaplama aracı')}
       </p>

        {/* Hesapla butonu (ince gri çerçeveli, ok ikonlu) */}
        <span
          className="self-start inline-flex items-center gap-2 px-3 sm:px-4 py-2 text-xs sm:text-sm font-semibold text-slate-700 bg-white border border-slate-300 hover:border-slate-900 hover:bg-slate-50 rounded-lg transition-all duration-300 group-hover:translate-y-[-1px]"
        >
          Hesapla
          <ArrowRight className="h-3.5 w-3.5 sm:h-4 sm:w-4 transition-transform group-hover:translate-x-0.5" />
       </span>
     </div>
   </motion.a>
  );
}
