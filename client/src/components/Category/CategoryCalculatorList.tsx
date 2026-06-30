import { motion, AnimatePresence } from 'framer-motion';
import { Calculator, ArrowRight } from 'lucide-react';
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
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
        {[...Array(6)].map((_, i) => (
          <div
            key={i}
            className="animate-pulse flex items-start gap-4 sm:gap-5 p-4 sm:p-5 bg-white rounded-2xl border border-slate-200"
          >
            <div className="flex-shrink-0 w-[96px] h-[96px] sm:w-[120px] sm:h-[120px] bg-gradient-to-br from-slate-100 to-slate-200 rounded-xl" />
            <div className="flex-1 space-y-2.5 pt-1">
              <div className="h-5 bg-slate-200 w-3/4 rounded" />
              <div className="h-3 bg-slate-200 w-full rounded" />
              <div className="h-3 bg-slate-200 w-5/6 rounded" />
              <div className="h-9 bg-slate-200 w-28 rounded-lg mt-2" />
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
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
      <AnimatePresence>
        {calculations.map((calc, index) => (
          <motion.a
            key={calc.id}
            href={`/hesaplama/${calc.slug}`}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.35, delay: index * 0.04, ease: 'easeOut' }}
            whileHover={{ y: -3 }}
            className="group flex items-start gap-4 sm:gap-5 p-4 sm:p-5 bg-white border border-slate-200 rounded-2xl transition-all duration-300 hover:shadow-lg hover:border-slate-300"
          >
            <div className="relative flex-shrink-0 w-[96px] h-[96px] sm:w-[120px] sm:h-[120px] lg:w-[155px] lg:h-[155px] bg-gradient-to-br from-slate-50 to-slate-100 rounded-xl overflow-hidden flex items-center justify-center border border-slate-100">
              <div
                className={`absolute inset-0 opacity-0 group-hover:opacity-15 transition-opacity duration-500 bg-gradient-to-br ${color}`}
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
                  className={`relative z-10 flex items-center justify-center w-[78%] h-[78%] rounded-xl bg-gradient-to-br ${color} shadow-md transition-transform duration-500 group-hover:scale-110`}
                >
                  <Calculator className="h-7 w-7 sm:h-9 sm:w-9 lg:h-11 lg:w-11 text-white" strokeWidth={1.8} />
              </div>
              )}
          </div>

            <div className="flex-1 min-w-0 flex flex-col">
              <h3 className="text-base sm:text-lg lg:text-xl font-bold text-slate-900 leading-snug mb-1.5 sm:mb-2 line-clamp-2 group-hover:text-slate-700 transition-colors">
                {calc.title}
            </h3>
              <p className="text-xs sm:text-sm text-slate-500 leading-relaxed line-clamp-2 sm:line-clamp-3 mb-3 sm:mb-4 flex-1">
                {calc.description || 'Profesyonel finansal hesaplama aracı'}
            </p>
              <span className="self-start inline-flex items-center gap-2 px-3 sm:px-4 py-2 text-xs sm:text-sm font-semibold text-slate-700 bg-white border border-slate-300 hover:border-slate-900 hover:bg-slate-50 rounded-lg transition-all duration-300 group-hover:translate-y-[-1px]">
                Hesapla
                <ArrowRight className="h-3.5 w-3.5 sm:h-4 sm:w-4 transition-transform group-hover:translate-x-0.5" />
            </span>
          </div>
        </motion.a>
        ))}
    </AnimatePresence>
  </div>
  );
}
