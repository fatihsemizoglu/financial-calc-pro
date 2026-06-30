import { motion, AnimatePresence } from 'framer-motion';
import { Calculator } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import type { Calculation } from '@shared/schema';

interface CategoryCalculatorListProps {
  calculations?: Calculation[];
  isLoading: boolean;
  categoryName: string;
  color: string;
  icon: React.ElementType;
}

export function CategoryCalculatorList({
  calculations,
  isLoading,
  color,
}: CategoryCalculatorListProps) {
  if (isLoading) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden divide-y divide-slate-200">
        {[...Array(6)].map((_, i) => (
          <div key={i} className="flex items-center gap-4 sm:gap-5 py-5 sm:py-6 px-3 sm:px-4 animate-pulse">
            <div className="flex-shrink-0 w-[96px] h-[96px] sm:w-[120px] sm:h-[120px] bg-gradient-to-br from-slate-100 to-slate-200 rounded-md" />
            <div className="flex-1 space-y-2.5">
              <div className="h-5 bg-slate-200 w-3/4 rounded" />
              <div className="h-3 bg-slate-200 w-full rounded" />
              <div className="h-3 bg-slate-200 w-5/6 rounded" />
              <div className="h-8 bg-slate-200 w-24 rounded-md mt-2" />
           </div>
         </div>
        ))}
     </div>
    );
  }

  if (!calculations || calculations.length === 0) {
    return (
      <Card className="bg-white/80 backdrop-blur-xl border-slate-200 shadow-lg">
        <CardContent className="py-20 text-center">
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.5 }}
            className="w-28 h-28 mx-auto mb-8 bg-gradient-to-br from-slate-100 to-slate-200 rounded-3xl flex items-center justify-center shadow-inner"
          >
            <Calculator className="h-14 w-14 text-slate-300" />
         </motion.div>
          <h3 className="text-2xl font-bold text-slate-900 mb-3">Henüz Hesaplama Yok</h3>
          <p className="text-slate-500 max-w-md mx-auto">
            Bu kategoride henüz hesaplama aracı eklenmemiş. Yakında yeni araçlar eklenecektir.
         </p>
       </CardContent>
     </Card>
    );
  }

  return (
    <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden divide-y divide-slate-200">
      <AnimatePresence>
        {calculations.map((calc, index) => (
          <motion.a
            key={calc.id}
            href={`/hesaplama/${calc.slug}`}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.3, delay: index * 0.03, ease: 'easeOut' }}
            className="group flex items-center gap-4 sm:gap-5 py-5 sm:py-6 px-3 sm:px-4 bg-white transition-colors duration-200 hover:bg-slate-50/60"
          >
            {/* Sol: Kare Görsel - VakıfBank tarzı */}
            <div className="relative flex-shrink-0 w-[96px] h-[96px] sm:w-[120px] sm:h-[120px] bg-gradient-to-br from-slate-50 to-slate-100 rounded-md overflow-hidden flex items-center justify-center">
              <div
                className={`absolute inset-0 opacity-0 group-hover:opacity-15 transition-opacity duration-300 bg-gradient-to-br ${color}`}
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
                  className={`relative z-10 flex items-center justify-center w-[78%] h-[78%] rounded-md bg-gradient-to-br ${color} shadow-sm transition-transform duration-300 group-hover:scale-105`}
                >
                  <Calculator
                    className="h-7 w-7 sm:h-9 sm:w-9 text-white"
                    strokeWidth={1.8}
                  />
               </div>
              )}
           </div>

            {/* Sağ: İçerik */}
            <div className="flex-1 min-w-0 flex flex-col">
              <h3 className="text-base sm:text-lg font-semibold text-slate-800 leading-snug mb-1.5 sm:mb-2 line-clamp-2 group-hover:text-slate-900 transition-colors">
                {calc.title}
             </h3>
              <p className="text-xs sm:text-sm text-slate-500 leading-relaxed line-clamp-2 mb-3 sm:mb-4">
                {calc.description || 'Profesyonel finansal hesaplama aracı'}
             </p>
              <span className="self-start inline-flex items-center gap-1.5 px-3 sm:px-4 py-1.5 sm:py-2 text-xs sm:text-sm font-semibold text-slate-700 bg-white border border-slate-300 hover:border-slate-500 hover:bg-slate-50 rounded-md transition-colors duration-200">
                Hesapla
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 20 20"
                  fill="currentColor"
                  className="h-3.5 w-3.5 sm:h-4 sm:w-4"
                >
                  <path
                    fillRule="evenodd"
                    d="M7.21 14.77a.75.75 0 01.02-1.06L11.168 10 7.23 6.29a.75.75 0 111.04-1.08l4.5 4.25a.75.75 0 010 1.08l-4.5 4.25a.75.75 0 01-1.06-.02z"
                    clipRule="evenodd"
                  />
               </svg>
             </span>
           </div>
         </motion.a>
        ))}
     </AnimatePresence>
   </div>
  );
}
