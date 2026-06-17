import { motion } from 'framer-motion';
import { Card, CardContent } from '@/components/ui/card';
import { FolderTree } from 'lucide-react';

interface CategoryStatsProps {
  categoryCount: number;
}

export function CategoryStats({ categoryCount }: CategoryStatsProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.1 }}
    >
      <Card className="relative overflow-hidden border-0 bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500 text-white shadow-lg shadow-emerald-500/20">
        <div className="absolute -top-8 -right-8 w-40 h-40 bg-white/10 rounded-full blur-3xl"></div>
        <CardContent className="pt-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-emerald-100 text-sm font-medium">Toplam Kategori</p>
              <p className="text-5xl font-bold mt-2">{categoryCount}</p>
            </div>
            <div className="hidden md:block">
              <div className="p-6 bg-white/20 rounded-2xl">
                <FolderTree className="h-16 w-16" />
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
