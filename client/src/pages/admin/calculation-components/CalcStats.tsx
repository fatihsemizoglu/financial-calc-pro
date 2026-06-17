import { motion } from 'framer-motion';
import { Card, CardContent } from '@/components/ui/card';
import { Calculator, ArrowUpRight, Activity } from 'lucide-react';
import type { Calculation, Category } from '@shared/schema';

interface CalcStatsProps {
  calculations: Calculation[] | undefined;
  categories: Category[] | undefined;
}

export function CalcStats({ calculations, categories }: CalcStatsProps) {
  const totalCalculations = calculations?.length || 0;
  const featuredCalculations = calculations?.filter((c) => c.featured)?.length || 0;
  const totalCategories = categories?.length || 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.1 }}
      className="grid gap-6 sm:grid-cols-1 md:grid-cols-3"
    >
      <motion.div whileHover={{ y: -5 }} transition={{ type: 'spring', stiffness: 300 }}>
        <Card className="relative overflow-hidden border-0 bg-gradient-to-br from-violet-500 to-purple-600 text-white shadow-lg shadow-purple-500/20">
          <div className="absolute -top-8 -right-8 w-32 h-32 bg-white/10 rounded-full blur-2xl"></div>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-purple-100 text-sm font-medium">Toplam Hesaplama</p>
                <p className="text-4xl font-bold mt-2">{totalCalculations}</p>
                <p className="text-purple-200 text-xs mt-1">Aktif araç sayısı</p>
              </div>
              <div className="p-4 bg-white/20 rounded-2xl">
                <Calculator className="h-8 w-8" />
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      <motion.div whileHover={{ y: -5 }} transition={{ type: 'spring', stiffness: 300 }}>
        <Card className="relative overflow-hidden border-0 bg-gradient-to-br from-emerald-500 to-green-600 text-white shadow-lg shadow-emerald-500/20">
          <div className="absolute -top-8 -right-8 w-32 h-32 bg-white/10 rounded-full blur-2xl"></div>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-emerald-100 text-sm font-medium">Öne Çıkanlar</p>
                <p className="text-4xl font-bold mt-2">{featuredCalculations}</p>
                <p className="text-emerald-200 text-xs mt-1">Seçili hesaplamalar</p>
              </div>
              <div className="p-4 bg-white/20 rounded-2xl">
                <ArrowUpRight className="h-8 w-8" />
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      <motion.div whileHover={{ y: -5 }} transition={{ type: 'spring', stiffness: 300 }}>
        <Card className="relative overflow-hidden border-0 bg-gradient-to-br from-blue-500 to-cyan-600 text-white shadow-lg shadow-blue-500/20">
          <div className="absolute -top-8 -right-8 w-32 h-32 bg-white/10 rounded-full blur-2xl"></div>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-blue-100 text-sm font-medium">Kategoriler</p>
                <p className="text-4xl font-bold mt-2">{totalCategories}</p>
                <p className="text-blue-200 text-xs mt-1">Mevcut kategori</p>
              </div>
              <div className="p-4 bg-white/20 rounded-2xl">
                <Activity className="h-8 w-8" />
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </motion.div>
  );
}
