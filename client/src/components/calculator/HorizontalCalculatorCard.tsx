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
  const fallbackDescription = calc.category
    ? `${calc.category} kategorisinde profesyonel hesaplama aracı`
    : 'Profesyonel finansal hesaplama aracı';

  return (
    <motion.a
      href={href}
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: index * 0.04, ease: 'easeOut' }}
      viewport={{ once: true, margin: '-40px' }}
      className="group flex bg-white border border-slate-200 rounded-2xl overflow-hidden transition-all duration-300 hover:shadow-lg hover:border-slate-300 h-full"
    >
      {/* Sol: Görsel alanı - tam kaplar (object-cover) */}
      <div className="relative flex-shrink-0 w-[110px] sm:w-[140px] lg:w-[180px] bg-gradient-to-br from-slate-100 to-slate-200 overflow-hidden">
        <div
          className={`absolute inset-0 opacity-0 group-hover:opacity-25 transition-opacity duration-500 bg-gradient-to-br ${categoryColor}`}
        />
        {calc.mainImage ? (
          <img
            src={calc.mainImage}
            alt={calc.title}
            className="relative z-10 absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
            loading="lazy"
          />
        ) : (
          <div
            className={`relative z-10 absolute inset-0 flex items-center justify-center bg-gradient-to-br ${categoryColor} transition-transform duration-500 group-hover:scale-110`}
          >
            <CalcIcon className="h-10 w-10 sm:h-14 sm:w-14 lg:h-16 lg:w-16 text-white drop-shadow-md" strokeWidth={1.6} />
        </div>
        )}
         {/* Alt köşe accent */}
         <div
          className={`absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r ${categoryColor} opacity-80 z-20`}
        />
     </div>

      {/* Sağ: İçerik - dikey (title top, description middle, button bottom) */}
      <div className="flex-1 min-w-0 flex flex-col justify-between p-4 sm:p-5 gap-3">
        {/* Üst: Başlık */}
        <h3 className="text-base sm:text-lg lg:text-xl font-bold text-slate-900 leading-snug line-clamp-2 group-hover:text-slate-700 transition-colors">
          {calc.title}
        </h3>

        {/* Orta: Açıklama (her zaman gösterilir, fallback ile) */}
        <p className="text-xs sm:text-sm text-slate-500 leading-relaxed line-clamp-3 flex-1">
          {description || fallbackDescription}
        </p>

        {/* Alt: Hesapla butonu */}
        <span className="self-start inline-flex items-center gap-2 px-3 sm:px-4 py-2 text-xs sm:text-sm font-semibold text-slate-700 bg-white border border-slate-300 hover:border-slate-900 hover:bg-slate-50 rounded-lg transition-all duration-300 group-hover:translate-y-[-1px]">
          Hesapla
          <ArrowRight className="h-3.5 w-3.5 sm:h-4 sm:w-4 transition-transform group-hover:translate-x-0.5" />
        </span>
      </div>
    </motion.a>
  );
}
