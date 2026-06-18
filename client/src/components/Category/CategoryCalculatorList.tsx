import { Link } from 'wouter';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Calculator,
  ArrowRight,
  CreditCard,
  TrendingUp,
  Wallet,
  BarChart3,
  Percent,
  Shield,
  Building2,
  Zap,
  Star,
} from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import React from 'react';
import type { Calculation } from '@shared/schema';

// Icon mapping
const getIcon = (calc: Calculation) => {
  const title = (calc.title || '').toLowerCase();
  const category = (calc.category || '').toLowerCase();
  const text = title + category;

  if (text.includes('faiz')) return Percent;
  if (text.includes('kredi')) return CreditCard;
  if (text.includes('yatırım') || text.includes('yatirim')) return TrendingUp;
  if (text.includes('tasarruf')) return Wallet;
  if (text.includes('borsa')) return BarChart3;
  if (text.includes('sigorta')) return Shield;
  if (text.includes('emeklilik')) return Building2;
  return Calculator;
};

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
  categoryName,
  color,
}: CategoryCalculatorListProps) {
  if (isLoading) {
    return (
      <div className="space-y-3">
        {[...Array(6)].map((_, i) => (
          <div key={i} className="animate-pulse flex items-center gap-4 p-4 bg-white/80 backdrop-blur-xl rounded-2xl border border-slate-200">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-slate-100 to-slate-200 flex-shrink-0" />
            <div className="flex-1 space-y-2">
              <div className="h-4 bg-slate-200 w-1/3 rounded" />
              <div className="h-3 bg-slate-200 w-2/3 rounded" />
            </div>
            <div className="hidden sm:block w-24 h-8 bg-slate-200 rounded-lg" />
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
    <div className="space-y-2.5">
      <AnimatePresence>
        {calculations.map((calc, index) => {
          const IconComponent = getIcon(calc);

          return (
            <motion.div
              key={calc.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              transition={{ duration: 0.35, delay: index * 0.03 }}
            >
              <Link href={`/hesaplama/${calc.slug}`} className="block group">
                <div className="relative flex items-center gap-3 sm:gap-4 p-3.5 sm:p-4 bg-white/85 backdrop-blur-xl rounded-2xl border border-slate-200/80 shadow-sm hover:shadow-lg hover:border-violet-300 transition-all duration-300 overflow-hidden">
                  {/* Subtle left gradient strip on hover */}
                  <div className={`absolute left-0 top-0 bottom-0 w-1 bg-gradient-to-b ${color} opacity-0 group-hover:opacity-100 transition-opacity`} />

                  {/* Icon */}
                  <div className={`relative w-11 h-11 sm:w-12 sm:h-12 rounded-xl bg-gradient-to-br ${color} flex items-center justify-center flex-shrink-0 shadow-md`}>
                    <IconComponent className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
                  </div>

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap mb-0.5">
                      <h3 className="text-sm sm:text-base font-bold text-slate-900 group-hover:text-violet-700 transition-colors truncate">
                        {calc.title}
                      </h3>
                      {calc.badge === 'new' && (
                        <Badge className="bg-gradient-to-r from-emerald-500 to-teal-500 text-white text-[10px] px-2 py-0.5 rounded-full shadow-sm flex items-center gap-0.5 flex-shrink-0">
                          <Zap className="h-2.5 w-2.5" /> Yeni
                        </Badge>
                      )}
                      {calc.badge === 'popular' && (
                        <Badge className="bg-gradient-to-r from-amber-500 to-orange-500 text-white text-[10px] px-2 py-0.5 rounded-full shadow-sm flex items-center gap-0.5 flex-shrink-0">
                          <Star className="h-2.5 w-2.5 fill-white" /> Popüler
                        </Badge>
                      )}
                      {calc.badge === 'editor_pick' && (
                        <Badge className="bg-gradient-to-r from-violet-500 to-purple-500 text-white text-[10px] px-2 py-0.5 rounded-full shadow-sm flex-shrink-0">
                          ⭐ Editör
                        </Badge>
                      )}
                    </div>
                    <p className="text-xs sm:text-sm text-slate-500 truncate">
                      {calc.description || 'Profesyonel finansal hesaplama aracı'}
                    </p>
                  </div>

                  {/* CTA */}
                  <div className="flex items-center gap-1.5 sm:gap-2 text-violet-600 text-xs sm:text-sm font-semibold flex-shrink-0 group-hover:translate-x-1 transition-transform">
                    <span className="hidden sm:inline">Hesapla</span>
                    <div className={`w-8 h-8 rounded-lg bg-gradient-to-br ${color} flex items-center justify-center shadow-sm group-hover:shadow-md transition-shadow`}>
                      <ArrowRight className="h-4 w-4 text-white" />
                    </div>
                  </div>
                </div>
              </Link>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
