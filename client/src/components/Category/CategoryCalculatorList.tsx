import { Link } from 'wouter';
import { motion } from 'framer-motion';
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

const CATEGORY_STYLES: Record<
  string,
  {
    border: string;
    bg: string;
    iconBg: string;
    iconColor: string;
    hoverBg: string;
    hoverBorder: string;
  }
> = {
  Muhasebe: {
    border: 'border-blue-200',
    bg: 'bg-blue-50/70',
    iconBg: 'bg-blue-100',
    iconColor: 'text-blue-600',
    hoverBg: 'hover:bg-blue-100',
    hoverBorder: 'hover:border-blue-300',
  },
  Kredi: {
    border: 'border-emerald-200',
    bg: 'bg-emerald-50/70',
    iconBg: 'bg-emerald-100',
    iconColor: 'text-emerald-600',
    hoverBg: 'hover:bg-emerald-100',
    hoverBorder: 'hover:border-emerald-300',
  },
  Finans: {
    border: 'border-amber-200',
    bg: 'bg-amber-50/70',
    iconBg: 'bg-amber-100',
    iconColor: 'text-amber-600',
    hoverBg: 'hover:bg-amber-100',
    hoverBorder: 'hover:border-amber-300',
  },
  Dini: {
    border: 'border-violet-200',
    bg: 'bg-violet-50/70',
    iconBg: 'bg-violet-100',
    iconColor: 'text-violet-600',
    hoverBg: 'hover:bg-violet-100',
    hoverBorder: 'hover:border-violet-300',
  },
  'Özel Sağlık': {
    border: 'border-rose-200',
    bg: 'bg-rose-50/70',
    iconBg: 'bg-rose-100',
    iconColor: 'text-rose-600',
    hoverBg: 'hover:bg-rose-100',
    hoverBorder: 'hover:border-rose-300',
  },
  Sağlık: {
    border: 'border-orange-200',
    bg: 'bg-orange-50/70',
    iconBg: 'bg-orange-100',
    iconColor: 'text-orange-600',
    hoverBg: 'hover:bg-orange-100',
    hoverBorder: 'hover:border-orange-300',
  },
  Sigorta: {
    border: 'border-cyan-200',
    bg: 'bg-cyan-50/70',
    iconBg: 'bg-cyan-100',
    iconColor: 'text-cyan-600',
    hoverBg: 'hover:bg-cyan-100',
    hoverBorder: 'hover:border-cyan-300',
  },
  Vergi: {
    border: 'border-yellow-200',
    bg: 'bg-yellow-50/70',
    iconBg: 'bg-yellow-100',
    iconColor: 'text-yellow-600',
    hoverBg: 'hover:bg-yellow-100',
    hoverBorder: 'hover:border-yellow-300',
  },
  Borsa: {
    border: 'border-indigo-200',
    bg: 'bg-indigo-50/70',
    iconBg: 'bg-indigo-100',
    iconColor: 'text-indigo-600',
    hoverBg: 'hover:bg-indigo-100',
    hoverBorder: 'hover:border-indigo-300',
  },
  Yatırım: {
    border: 'border-green-200',
    bg: 'bg-green-50/70',
    iconBg: 'bg-green-100',
    iconColor: 'text-green-600',
    hoverBg: 'hover:bg-green-100',
    hoverBorder: 'hover:border-green-300',
  },
  default: {
    border: 'border-slate-200',
    bg: 'bg-slate-50/70',
    iconBg: 'bg-slate-100',
    iconColor: 'text-slate-600',
    hoverBg: 'hover:bg-slate-100',
    hoverBorder: 'hover:border-slate-300',
  },
};

export function CategoryCalculatorList({
  calculations,
  isLoading,
  categoryName,
}: CategoryCalculatorListProps) {
  const styles = (CATEGORY_STYLES[categoryName] || CATEGORY_STYLES.default)!;

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2">
        {[...Array(6)].map((_, i) => (
          <div
            key={i}
            className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl border border-slate-200 bg-slate-50/70 animate-pulse"
          >
            <div className="flex-shrink-0 p-2 rounded-lg bg-slate-100">
              <div className="w-4 h-4 bg-slate-200 rounded" />
            </div>
            <div className="flex-1 space-y-1.5">
              <div className="h-3 bg-slate-200 w-3/4 rounded" />
              <div className="h-2 bg-slate-200 w-1/2 rounded" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (!calculations || calculations.length === 0) {
    return (
      <Card className="bg-white/80 backdrop-blur-xl border-slate-200 shadow-lg">
        <CardContent className="py-16 text-center">
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.5 }}
            className="w-20 h-20 mx-auto mb-6 bg-gradient-to-br from-slate-100 to-slate-200 rounded-2xl flex items-center justify-center shadow-inner"
          >
            <Calculator className="h-10 w-10 text-slate-300" />
          </motion.div>
          <h3 className="text-xl font-bold text-slate-900 mb-2">Henüz Hesaplama Yok</h3>
          <p className="text-slate-500">Bu kategoride henüz hesaplama aracı eklenmemiş.</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2">
      {calculations.map((calc, index) => (
        <motion.div
          key={calc.id}
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: index * 0.03, ease: 'easeOut' }}
          viewport={{ once: true, margin: '-40px' }}
        >
          <Link
            href={`/hesaplama/${calc.slug}`}
            className={`group flex items-center gap-2.5 px-3 py-2.5 rounded-xl border ${styles.border} ${styles.bg} backdrop-blur-sm ${styles.hoverBg} ${styles.hoverBorder} hover:shadow-md transition-all text-left`}
          >
            <div
              className={`flex-shrink-0 p-2 rounded-lg ${styles.iconBg} ${styles.iconColor} group-hover:scale-110 transition-all`}
            >
              <Calculator className="h-4 w-4" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-medium text-sm text-slate-700 group-hover:text-slate-900 truncate transition-colors">
                {calc.title}
              </p>
              <p className="text-xs text-slate-400 truncate">
                {calc.description || 'Hesaplama aracı'}
              </p>
            </div>
          </Link>
        </motion.div>
      ))}
    </div>
  );
}
