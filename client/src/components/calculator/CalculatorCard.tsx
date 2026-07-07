import { Link } from 'wouter';
import { motion } from 'framer-motion';
import { ArrowRight, Eye, Calculator as CalcIcon } from 'lucide-react';
import type { CalculationData } from '@/lib/api';
import { getCategoryColor } from '@/lib/categoryColors';

export type CalculatorCardBadge = 'new' | 'popular' | 'editor';

interface CalculatorCardProps {
  calc: CalculationData;
  index: number;
  badge?: CalculatorCardBadge;
}

const BADGE_CONFIG: Record<
  CalculatorCardBadge,
  { label: string; icon: string; className: string }
> = {
  new: {
    label: 'Yeni',
    icon: '✨',
    className: 'bg-emerald-100 text-emerald-700 border-emerald-200',
  },
  popular: {
    label: 'Popüler',
    icon: '🔥',
    className: 'bg-orange-100 text-orange-700 border-orange-200',
  },
  editor: {
    label: 'Editörün Seçimi',
    icon: '⭐',
    className: 'bg-amber-100 text-amber-700 border-amber-200',
  },
};

function formatCount(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`;
  return String(n);
}

const truncate = (text: string, max: number) =>
  text.length > max ? text.slice(0, max) + '...' : text;

export function CalculatorCard({ calc, index, badge }: CalculatorCardProps) {
  const categoryColor = getCategoryColor(calc.category || '');
  const displayNumber = (index + 1).toString().padStart(2, '0');
  const views = (calc as any).viewCount ?? (calc as any).views ?? 0;
  const description = (calc as any).shortDescription || (calc as any).description || '';

  const badgeConfig = badge ? BADGE_CONFIG[badge] : null;

  return (
    <Link href={`/hesaplama/${calc.slug}`}>
      <motion.article
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: index * 0.04, ease: 'easeOut' }}
        viewport={{ once: true, margin: '-50px' }}
        whileHover={{ y: -4 }}
        className="group relative h-full cursor-pointer"
      >
        {/* Hover glow ring */}
        <div
          className={`absolute -inset-0.5 rounded-2xl bg-gradient-to-br ${categoryColor} opacity-0 group-hover:opacity-40 blur-md transition-opacity duration-500`}
        />

        {/* Card */}
        <div className="relative h-full bg-white border border-slate-200 rounded-2xl shadow-sm group-hover:shadow-xl group-hover:border-transparent transition-all duration-300 overflow-hidden flex flex-col">
          {/* Transparent featured image background (only when provided) */}
          {calc.mainImage && (
            <div
              className="absolute inset-0 bg-no-repeat bg-cover bg-center opacity-[0.07] group-hover:opacity-[0.14] transition-opacity duration-500 pointer-events-none"
              style={{ backgroundImage: `url(${calc.mainImage})` }}
              aria-hidden="true"
            />
          )}

          {/* Top accent line */}
          <div
            className={`absolute top-0 left-0 right-0 h-1 bg-gradient-to-r ${categoryColor} z-10`}
          />

          {/* Content */}
          <div className="p-5 sm:p-6 flex-1 flex flex-col relative z-10">
            {/* Top row: number + badge */}
            <div className="flex items-start justify-between mb-4">
              <div
                className={`relative flex items-center justify-center w-11 h-11 rounded-xl bg-gradient-to-br ${categoryColor} shadow-md`}
              >
                <CalcIcon className="h-5 w-5 text-white" strokeWidth={2.5} />
                <span className="absolute -top-1 -right-1 px-1.5 py-0.5 bg-white text-slate-900 text-[10px] font-bold rounded-md shadow-sm border border-slate-200">
                  #{displayNumber}
                </span>
              </div>
              {badgeConfig && (
                <span
                  className={`inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold rounded-full border ${badgeConfig.className}`}
                >
                  <span>{badgeConfig.icon}</span>
                  {badgeConfig.label}
                </span>
              )}
            </div>

            {/* Title */}
            <h3 className="text-base sm:text-lg font-bold text-slate-900 group-hover:text-slate-700 transition-colors leading-snug mb-2 line-clamp-2 min-h-[2.75rem]">
              {calc.title}
            </h3>

            {/* Description */}
            <p className="text-sm text-slate-500 line-clamp-2 leading-relaxed mb-4 flex-1">
              {description
                ? truncate(description, 55)
                : calc.category
                  ? `${calc.category} kategorisinde profesyonel hesaplama aracı`
                  : 'Profesyonel finansal hesaplama aracı'}
            </p>

            {/* Bottom row: stats + arrow */}
            <div className="flex items-center justify-between pt-4 border-t border-slate-100">
              <div className="flex items-center gap-3 text-xs text-slate-500">
                {views > 0 && (
                  <span className="inline-flex items-center gap-1" title="Görüntülenme">
                    <Eye className="h-3.5 w-3.5" />
                    <span className="font-medium tabular-nums">{formatCount(views)}</span>
                  </span>
                )}
                {calc.category && (
                  <span
                    className={`inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-semibold bg-gradient-to-r ${categoryColor} text-white`}
                  >
                    {calc.category}
                  </span>
                )}
              </div>
              <div
                className={`flex items-center justify-center w-8 h-8 rounded-lg bg-slate-100 group-hover:bg-gradient-to-br group-hover:${categoryColor} transition-all duration-300`}
              >
                <ArrowRight className="h-4 w-4 text-slate-400 group-hover:text-white group-hover:translate-x-0.5 transition-all" />
              </div>
            </div>
          </div>
        </div>
      </motion.article>
    </Link>
  );
}
