import { motion, AnimatePresence } from 'framer-motion';
import { Calculator, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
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
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
        {[...Array(6)].map((_, i) => (
          <div
            key={i}
            className="animate-pulse bg-white rounded-2xl border border-slate-200 overflow-hidden"
          >
            <div className="aspect-square w-full bg-gradient-to-br from-slate-100 to-slate-200" />
            <div className="p-4 sm:p-5 space-y-3">
              <div className="h-5 bg-slate-200 w-3/4 rounded" />
              <div className="h-3 bg-slate-200 w-full rounded" />
              <div className="h-3 bg-slate-200 w-5/6 rounded" />
              <div className="h-10 bg-slate-200 w-full rounded-xl mt-2" />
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
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
      <AnimatePresence>
        {calculations.map((calc, index) => (
          <motion.a
            key={calc.id}
            href={`/hesaplama/${calc.slug}`}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.4, delay: index * 0.04, ease: 'easeOut' }}
            whileHover={{ y: -6 }}
            className="group block"
          >
            <article className="relative h-full bg-white border border-slate-200 rounded-2xl overflow-hidden transition-all duration-300 group-hover:shadow-2xl group-hover:border-amber-300 flex flex-col">
              {/* Görsel Alanı */}
              <div className="relative aspect-square w-full bg-gradient-to-br from-slate-50 to-slate-100 flex items-center justify-center overflow-hidden border-b border-slate-100">
                <div
                  className={`absolute inset-0 opacity-0 group-hover:opacity-20 transition-opacity duration-500 bg-gradient-to-br ${color}`}
                />
                {calc.mainImage ? (
                  <img
                    src={calc.mainImage}
                    alt={calc.title}
                    className="relative z-10 w-[78%] h-[78%] object-contain transition-transform duration-500 group-hover:scale-110"
                    loading="lazy"
                    onError={(e) => {
                      const target = e.currentTarget;
                      target.style.display = 'none';
                      const parent = target.parentElement;
                      if (parent && !parent.querySelector('.fallback-icon')) {
                        const fallback = document.createElement('div');
                        fallback.className = `fallback-icon relative z-10 flex items-center justify-center w-[78%] h-[78%] rounded-2xl bg-gradient-to-br ${color} shadow-lg transition-transform duration-500 group-hover:scale-110`;
                        fallback.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="16" height="20" x="4" y="2" rx="2"/><line x1="8" x2="16" y1="6" y2="6"/><line x1="16" x2="16" y1="14" y2="18"/><path d="M16 10h.01"/><path d="M12 10h.01"/><path d="M8 10h.01"/><path d="M12 14h.01"/><path d="M8 14h.01"/><path d="M12 18h.01"/><path d="M8 18h.01</svg>`;
                        parent.appendChild(fallback);
                      }
                    }}
                  />
                ) : (
                  <div
                    className={`relative z-10 flex items-center justify-center w-[78%] h-[78%] rounded-2xl bg-gradient-to-br ${color} shadow-lg transition-transform duration-500 group-hover:scale-110`}
                  >
                    <Calculator className="h-12 w-12 sm:h-14 sm:w-14 text-white" strokeWidth={1.8} />
                 </div>
                )}
             </div>

              {/* İçerik Alanı */}
              <div className="p-4 sm:p-5 flex-1 flex flex-col">
                <h3 className="text-base sm:text-lg font-bold text-slate-900 leading-snug mb-2 line-clamp-2 min-h-[2.75rem] group-hover:text-slate-700 transition-colors">
                  {calc.title}
               </h3>
                <p className="text-sm text-slate-500 leading-relaxed line-clamp-3 mb-4 flex-1">
                  {calc.description || 'Profesyonel finansal hesaplama aracı'}
               </p>
                <Button
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    window.location.href = `/hesaplama/${calc.slug}`;
                  }}
                  className="w-full bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-500 hover:to-amber-600 text-slate-900 font-semibold rounded-xl shadow-sm hover:shadow-md transition-all duration-300 group-hover:translate-y-[-1px]"
                >
                  <span className="inline-flex items-center justify-center gap-1.5">
                    Hesapla
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                 </span>
               </Button>
             </div>
           </article>
         </motion.a>
        ))}
     </AnimatePresence>
   </div>
  );
}
