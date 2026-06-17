import { Link } from 'wouter';
import { motion } from 'framer-motion';
import { ArrowRight, Calendar, Star, TrendingUp } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import type { Calculation } from '@shared/schema';

interface CalculationsSidebarProps {
  popularCalculations: Calculation[];
  latestCalculations: Calculation[];
}

export function CalculationsSidebar({
  popularCalculations,
  latestCalculations,
}: CalculationsSidebarProps) {
  const formatDate = (date: Date | string | null | undefined) => {
    if (!date) return '-';
    const dateObj = date instanceof Date ? date : new Date(date);
    return dateObj.toLocaleDateString('tr-TR', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  return (
    <div className="space-y-6">
      {/* Popular Calculations */}
      <Card className="bg-white/90 backdrop-blur-xl border-0 shadow-lg">
        <CardHeader className="pb-3">
          <CardTitle className="text-lg flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-orange-500" />
            Popüler Hesaplamalar
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {popularCalculations.length > 0 ? (
            popularCalculations.slice(0, 5).map((calc, index) => (
              <Link key={calc.id} href={`/hesaplama/${calc.slug}`}>
                <motion.div
                  whileHover={{ x: 4 }}
                  className="group flex items-start gap-3 p-2 rounded-lg hover:bg-slate-50 transition-colors cursor-pointer"
                >
                  <div className="flex-shrink-0 w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center text-white font-bold text-sm">
                    {index + 1}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="text-xs sm:text-sm font-semibold text-slate-900 line-clamp-2 leading-snug group-hover:text-blue-600 transition-colors">
                      {calc.title}
                    </h4>
                    <div className="flex items-center gap-2 mt-1">
                      {calc.badge && (
                        <Badge variant="secondary" className="text-[10px] px-1.5 py-0">
                          {calc.badge === 'popular' ? '🔥 Popüler' : calc.badge}
                        </Badge>
                      )}
                    </div>
                  </div>
                  <ArrowRight className="h-4 w-4 text-slate-400 group-hover:text-blue-500 transition-colors flex-shrink-0" />
                </motion.div>
              </Link>
            ))
          ) : (
            <p className="text-sm text-slate-500 text-center py-4">Henüz popüler hesaplama yok</p>
          )}
        </CardContent>
      </Card>

      {/* Latest Calculations */}
      <Card className="bg-white/90 backdrop-blur-xl border-0 shadow-lg">
        <CardHeader className="pb-3">
          <CardTitle className="text-lg flex items-center gap-2">
            <Calendar className="h-5 w-5 text-emerald-500" />
            Son Eklenenler
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {latestCalculations.length > 0 ? (
            latestCalculations.slice(0, 5).map((calc) => (
              <Link key={calc.id} href={`/hesaplama/${calc.slug}`}>
                <motion.div
                  whileHover={{ x: 4 }}
                  className="group flex items-start gap-3 p-2 rounded-lg hover:bg-slate-50 transition-colors cursor-pointer"
                >
                  <div className="flex-shrink-0 w-16 h-12 rounded-lg bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center">
                    <Star className="h-5 w-5 text-white" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="text-xs sm:text-sm font-semibold text-slate-900 line-clamp-2 leading-snug group-hover:text-blue-600 transition-colors">
                      {calc.title}
                    </h4>
                    <p className="text-xs text-slate-500 mt-1 flex items-center gap-1">
                      <Calendar className="h-3 w-3" />
                      {formatDate(calc.createdAt)}
                    </p>
                  </div>
                </motion.div>
              </Link>
            ))
          ) : (
            <p className="text-sm text-slate-500 text-center py-4">Henüz hesaplama yok</p>
          )}
        </CardContent>
      </Card>

      {/* Quick Info Card */}
      <Card className="bg-gradient-to-br from-blue-500 to-cyan-500 border-0 shadow-lg text-white">
        <CardContent className="p-5">
          <h3 className="font-bold text-lg mb-2">Hızlı Erişim</h3>
          <p className="text-sm text-white/80 mb-4">
            Tüm finansal hesaplamalarınızı tek yerden yapın. Kredi, yatırım, vergi ve muhasebe
            hesaplamaları için profesyonel araçlar.
          </p>
          <Link href="/kategori/kredi">
            <span className="inline-flex items-center justify-center w-full px-4 py-2 bg-white text-blue-600 rounded-lg font-medium text-sm hover:bg-blue-50 transition-colors cursor-pointer">
              Kredi Hesaplamaları
            </span>
          </Link>
        </CardContent>
      </Card>
    </div>
  );
}
