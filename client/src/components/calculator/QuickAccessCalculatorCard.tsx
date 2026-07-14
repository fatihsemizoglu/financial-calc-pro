import { Link } from 'wouter';
import { motion } from 'framer-motion';
import { Calculator } from 'lucide-react';
import type { CalculationData } from '@/lib/api';

interface QuickAccessCalculatorCardProps {
  calc: CalculationData;
  index?: number;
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

export function QuickAccessCalculatorCard({ calc, index = 0 }: QuickAccessCalculatorCardProps) {
  const category = calc.category || '';
  const styles = (CATEGORY_STYLES[category] || CATEGORY_STYLES.default)!;
  const description = (calc as any).shortDescription || (calc as any).description || '';
  const href = `/hesaplama/${calc.slug}`;

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: index * 0.03, ease: 'easeOut' }}
      viewport={{ once: true, margin: '-40px' }}
    >
      <Link
        href={href}
        className={`group flex items-center gap-2.5 px-3 py-2.5 rounded-xl border ${styles.border} ${styles.bg} backdrop-blur-sm ${styles.hoverBg} ${styles.hoverBorder} hover:shadow-md transition-all text-left dark:border-slate-700 dark:bg-slate-800/70 dark:hover:bg-slate-700`}
      >
        <div
          className={`flex-shrink-0 p-2 rounded-lg ${styles.iconBg} ${styles.iconColor} group-hover:scale-110 transition-all dark:bg-slate-700 dark:text-slate-300 dark:group-hover:bg-slate-600`}
        >
          <Calculator className="h-4 w-4" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-medium text-sm text-slate-700 group-hover:text-slate-900 truncate transition-colors dark:text-slate-200 dark:group-hover:text-slate-100">
            {calc.title}
          </p>
          <p className="text-xs text-slate-400 truncate dark:text-slate-500">
            {description ||
              (category ? `${category} kategorisinde hesaplama aracı` : 'Hesaplama aracı')}
          </p>
        </div>
      </Link>
    </motion.div>
  );
}
