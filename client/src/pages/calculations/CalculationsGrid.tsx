import { Link } from 'wouter';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowRight,
  Calculator,
  Search,
  CreditCard,
  TrendingUp,
  Wallet,
  BarChart3,
  Percent,
  Shield,
  Building2,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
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

// Color mapping for categories
const categoryColors: Record<string, string> = {
  kredi: 'from-blue-500 to-cyan-500',
  yatirim: 'from-green-500 to-emerald-500',
  yatırım: 'from-green-500 to-emerald-500',
  vergi: 'from-amber-500 to-orange-500',
  muhasebe: 'from-rose-500 to-pink-500',
  genel: 'from-indigo-500 to-blue-500',
  finans: 'from-purple-500 to-violet-500',
  matematik: 'from-cyan-500 to-teal-500',
  sigorta: 'from-red-500 to-rose-500',
  emeklilik: 'from-yellow-500 to-amber-500',
};

interface CalculationsGridProps {
  calculations: Calculation[] | undefined;
  isLoading: boolean;
  selectedCategory: string;
  categoriesList: {
    id: string;
    name: string;
    icon: React.ComponentType<{ className?: string }>;
    color: string;
  }[];
  searchQuery: string;
  onSearchChange: (query: string) => void;
  onCategoryChange: (category: string) => void;
}

export function CalculationsGrid({
  calculations,
  isLoading,
  selectedCategory,
  categoriesList,
  searchQuery,
  onSearchChange,
  onCategoryChange,
}: CalculationsGridProps) {
  const filteredCalculations =
    calculations?.filter((calc) => {
      const matchesCategory =
        selectedCategory === 'all' ||
        calc.category === selectedCategory ||
        calc.categoryId === selectedCategory ||
        (calc.category?.toLowerCase() || '').includes(selectedCategory.toLowerCase());
      const matchesSearch =
        !searchQuery ||
        calc.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (calc.description?.toLowerCase() || '').includes(searchQuery.toLowerCase());
      return matchesCategory && matchesSearch;
    }) || [];

  return (
    <div className="lg:col-span-2">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-2 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-xl shadow-lg">
          <Calculator className="h-5 w-5 text-white" />
        </div>
        <h2 className="text-2xl font-bold text-slate-900">
          {selectedCategory === 'all'
            ? 'Tüm Hesaplamalar'
            : categoriesList.find((c) => c.id === selectedCategory)?.name + ' Hesaplamaları'}
        </h2>
        <Badge variant="secondary" className="ml-auto bg-slate-100">
          {filteredCalculations.length}
        </Badge>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 items-stretch">
          {[...Array(8)].map((_, i) => (
            <Card key={i} className="min-h-[180px] animate-pulse">
              <CardContent className="p-5 flex flex-col h-full">
                <div className="flex items-start justify-between mb-3">
                  <div className="h-12 w-12 bg-slate-200 rounded-xl" />
                  <div className="h-5 w-12 bg-slate-200 rounded-full" />
                </div>
                <div className="h-4 bg-slate-200 w-full mb-2 rounded" />
                <div className="h-4 bg-slate-200 w-2/3 mb-3 rounded" />
                <div className="h-3 bg-slate-200 w-full mb-1 rounded mt-auto" />
                <div className="h-3 bg-slate-200 w-1/2 rounded" />
              </CardContent>
            </Card>
          ))}
        </div>
      ) : filteredCalculations.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 items-stretch">
          <AnimatePresence>
            {filteredCalculations.map((calc, index) => {
              const categoryColor =
                categoryColors[calc.category?.toLowerCase() || ''] || 'from-indigo-500 to-blue-500';
              const IconComponent = getIcon(calc);

              return (
                <motion.div
                  key={calc.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ duration: 0.3, delay: index * 0.02 }}
                  whileHover={{ y: -4 }}
                  className="h-full"
                >
                  <Link href={`/hesaplama/${calc.slug}`} className="block h-full">
                    <Card className="h-full min-h-[160px] sm:min-h-[180px] overflow-hidden border border-slate-200 hover:shadow-xl hover:border-blue-300 transition-all duration-300 bg-white group cursor-pointer">
                      <CardContent className="p-3 sm:p-5 flex flex-col h-full">
                        {/* Header with icon and badge */}
                        <div className="flex items-start justify-between mb-2 sm:mb-3">
                          <div
                            className={`w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-gradient-to-br ${categoryColor} flex items-center justify-center flex-shrink-0 shadow-lg group-hover:scale-110 transition-transform`}
                          >
                            <IconComponent className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
                          </div>
                          <div className="flex gap-1">
                            {calc.badge === 'new' && (
                              <Badge className="bg-gradient-to-r from-emerald-500 to-teal-500 text-white text-[10px] px-1.5 sm:px-2 py-0.5 rounded-full shadow">
                                Yeni
                              </Badge>
                            )}
                            {calc.badge === 'popular' && (
                              <Badge className="bg-gradient-to-r from-amber-500 to-orange-500 text-white text-[10px] px-1.5 sm:px-2 py-0.5 rounded-full shadow">
                                🔥
                              </Badge>
                            )}
                            {calc.badge === 'editor_pick' && (
                              <Badge className="bg-gradient-to-r from-violet-500 to-purple-500 text-white text-[10px] px-1.5 sm:px-2 py-0.5 rounded-full shadow">
                                ⭐
                              </Badge>
                            )}
                          </div>
                        </div>

                        {/* Title */}
                        <h3 className="text-xs sm:text-sm font-bold text-slate-900 mb-1.5 sm:mb-2 line-clamp-3 sm:line-clamp-2 group-hover:text-blue-600 transition-colors min-h-[2rem] sm:min-h-[2.5rem] leading-snug">
                          {calc.title}
                        </h3>

                        {/* Description */}
                        <p className="text-[10px] sm:text-xs text-slate-500 line-clamp-2 mb-2 sm:mb-3 flex-grow min-h-[1.5rem] sm:min-h-[2rem]">
                          {calc.description || 'Finansal hesaplama aracı'}
                        </p>

                        {/* Footer */}
                        <div className="flex items-center justify-between pt-1.5 sm:pt-2 mt-auto border-t border-slate-100">
                          <span className="text-[11px] sm:text-[10px] text-slate-400 uppercase tracking-wide">
                            {calc.category || 'Genel'}
                          </span>
                          <div className="flex items-center gap-1 sm:gap-1.5 text-blue-600 text-[10px] sm:text-xs font-semibold group-hover:gap-2.5 transition-all">
                            <span>Hesapla</span>
                            <ArrowRight className="h-3 w-3 sm:h-4 sm:w-4" />
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </Link>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      ) : (
        <Card className="bg-white/80 backdrop-blur-xl border-slate-200">
          <CardContent className="py-16 text-center">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-slate-100 mb-4"
            >
              <Search className="h-10 w-10 text-slate-400" />
            </motion.div>
            <h3 className="text-xl font-semibold text-slate-900 mb-2">Hesaplama Bulunamadı</h3>
            <p className="text-slate-500 mb-4">
              {searchQuery
                ? `"${searchQuery}" için sonuç bulunamadı`
                : 'Bu kategoride henüz hesaplama yok'}
            </p>
            <Button
              onClick={() => {
                onSearchChange('');
                onCategoryChange('all');
              }}
            >
              Tümünü Göster
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
