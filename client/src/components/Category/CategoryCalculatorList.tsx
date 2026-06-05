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
  Clock,
  Star,
} from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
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
  icon: CategoryIcon,
}: CategoryCalculatorListProps) {
  if (isLoading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {[...Array(8)].map((_, i) => (
          <Card key={i} className="animate-pulse overflow-hidden border-0 shadow-none">
            <CardContent className="p-0">
              <div className="h-40 bg-gradient-to-br from-slate-100 to-slate-200" />
              <div className="p-5 space-y-3">
                <div className="h-4 bg-slate-200 w-3/4 rounded" />
                <div className="h-3 bg-slate-200 w-full rounded" />
                <div className="h-3 bg-slate-200 w-2/3 rounded" />
              </div>
            </CardContent>
          </Card>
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
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
      <AnimatePresence>
        {calculations.map((calc, index) => {
          const IconComponent = getIcon(calc);

          return (
            <motion.div
              key={calc.id}
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.4, delay: index * 0.05 }}
              whileHover={{ y: -8 }}
              className="h-full"
            >
              <Link href={`/hesaplama/${calc.slug}`} className="block h-full group">
                <Card className="h-full overflow-hidden border-0 shadow-lg hover:shadow-2xl transition-all duration-500 bg-white relative">
                  {/* Top Gradient Bar */}
                  <div className={`h-2 bg-gradient-to-r ${color}`} />

                  {/* Card Content */}
                  <CardContent className="p-6 flex flex-col h-full relative">
                    {/* Background Pattern */}
                    <div
                      className="absolute inset-0 opacity-[0.02] pointer-events-none"
                      style={{
                        backgroundImage:
                          'radial-gradient(circle at 1px 1px, gray 1px, transparent 0)',
                        backgroundSize: '20px 20px',
                      }}
                    />

                    {/* Header with icon and badge */}
                    <div className="flex items-start justify-between mb-4 relative z-10">
                      <motion.div
                        whileHover={{ scale: 1.1, rotate: 5 }}
                        className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${color} flex items-center justify-center flex-shrink-0 shadow-lg`}
                      >
                        <IconComponent className="w-7 h-7 text-white" />
                      </motion.div>
                      <div className="flex gap-1.5 flex-wrap justify-end">
                        {calc.badge === 'new' && (
                          <Badge className="bg-gradient-to-r from-emerald-500 to-teal-500 text-white text-[11px] px-3 py-1 rounded-full shadow-md flex items-center gap-1">
                            <Zap className="h-3 w-3" />
                            Yeni
                          </Badge>
                        )}
                        {calc.badge === 'popular' && (
                          <Badge className="bg-gradient-to-r from-amber-500 to-orange-500 text-white text-[11px] px-3 py-1 rounded-full shadow-md flex items-center gap-1">
                            <Star className="h-3 w-3 fill-white" />
                            Popüler
                          </Badge>
                        )}
                        {calc.badge === 'editor_pick' && (
                          <Badge className="bg-gradient-to-r from-violet-500 to-purple-500 text-white text-[11px] px-3 py-1 rounded-full shadow-md">
                            ⭐ Editörün Seçimi
                          </Badge>
                        )}
                      </div>
                    </div>

                    {/* Title */}
                    <h3 className="text-base font-bold text-slate-900 mb-3 line-clamp-2 group-hover:text-blue-600 transition-colors min-h-[3rem] relative z-10">
                      {calc.title}
                    </h3>

                    {/* Description */}
                    <p className="text-sm text-slate-500 line-clamp-2 mb-4 flex-grow min-h-[2.5rem] relative z-10">
                      {calc.description || 'Profesyonel finansal hesaplama aracı'}
                    </p>

                    {/* Footer */}
                    <div className="flex items-center justify-between pt-4 mt-auto border-t border-slate-100 relative z-10">
                      <span className="text-xs text-slate-400 uppercase tracking-wider font-medium">
                        {categoryName}
                      </span>
                      <motion.div
                        whileHover={{ x: 5 }}
                        className="flex items-center gap-2 text-blue-600 text-sm font-semibold group-hover:text-blue-700"
                      >
                        <span>Hesapla</span>
                        <ArrowRight className="h-4 w-4" />
                      </motion.div>
                    </div>
                  </CardContent>

                  {/* Hover Overlay */}
                  <motion.div
                    initial={{ opacity: 0 }}
                    whileHover={{ opacity: 1 }}
                    className={`absolute inset-0 bg-gradient-to-r ${color} opacity-5 pointer-events-none`}
                  />
                </Card>
              </Link>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
