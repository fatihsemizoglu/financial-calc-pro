import { motion } from 'framer-motion';
import type { CalculationData } from '@/lib/api';

interface HorizontalCalculatorCardProps {
  calc: CalculationData;
  index?: number;
}

const CATEGORY_DOT_COLORS: Record<string, string> = {
  Kredi: '#3b82f6',
  Faiz: '#22c55e',
  Yatırım: '#f59e0b',
  Borsa: '#8b5cf6',
  Sigorta: '#f43f5e',
  Vergi: '#ef4444',
  Maaş: '#6366f1',
  KDV: '#a855f7',
};

const DOT_DEFAULT_COLOR = '#8b5cf6';

function getCategoryDotColor(category: string | undefined): string {
  if (!category) return DOT_DEFAULT_COLOR;
  return CATEGORY_DOT_COLORS[category] || DOT_DEFAULT_COLOR;
}

const truncate = (text: string, max: number) =>
  text.length > max ? text.slice(0, max) + '...' : text;

export function HorizontalCalculatorCard({ calc, index = 0 }: HorizontalCalculatorCardProps) {
  const dotColor = getCategoryDotColor(calc.category);
  const description = (calc as any).shortDescription || (calc as any).description || '';
  const href = `/hesaplama/${calc.slug}`;

  return (
    <motion.a
      href={href}
      initial={{ opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: index * 0.03, ease: 'easeOut' }}
      viewport={{ once: true, margin: '-40px' }}
      className="lux-tool-card rounded-2xl p-4 group flex flex-col"
    >
      <div className="flex items-start justify-between mb-2">
        <span
          className="w-2.5 h-2.5 rounded-full mt-1 shrink-0 shadow-sm"
          style={{ backgroundColor: dotColor }}
        />
        {calc.badge === 'popular' && (
          <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full border bg-amber-50 text-amber-700 border-amber-200">
            Popüler
          </span>
        )}
      </div>
      <h3 className="text-[14px] font-bold text-slate-900 group-hover:text-[#0277bd] transition leading-snug mb-1">
        {calc.title}
      </h3>
      {description && (
        <p className="text-[12px] text-slate-500 leading-relaxed flex-1">
          {truncate(description, 55)}
        </p>
      )}
      <div className="mt-3 flex items-center justify-end">
        <span className="text-[12px] font-semibold text-[#0288d1] group-hover:translate-x-0.5 transition inline-flex items-center gap-1">
          Başlat
          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" />
          </svg>
        </span>
      </div>
    </motion.a>
  );
}
