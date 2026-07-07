import { motion } from 'framer-motion';
import { ArrowRight, Calculator as CalcIcon } from 'lucide-react';
import type { CalculationData } from '@/lib/api';
import { getCategoryColor } from '@/lib/categoryColors';

interface HorizontalCalculatorCardProps {
  calc: CalculationData;
  index?: number;
  variant?: 'home' | 'category';
}

export function HorizontalCalculatorCard({
  calc,
  index = 0,
  variant = 'home',
}: HorizontalCalculatorCardProps) {
  const categoryColor = getCategoryColor(calc.category || '');
  const description = (calc as any).shortDescription || (calc as any).description || '';
  const href = `/hesaplama/${calc.slug}`;

  const isCategory = variant === 'category';

  return (
    <motion.a
      href={href}
      initial={{ opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: index * 0.03, ease: 'easeOut' }}
      viewport={{ once: true, margin: '-40px' }}
      className="group flex flex-col bg-white rounded-2xl border border-slate-200 p-3.5 transition-all duration-200 hover:shadow-md hover:border-slate-300"
    >
      {/* Icon */}
      <div
        className="w-10 h-10 rounded-xl flex items-center justify-center mb-2.5 transition-transform duration-200 group-hover:scale-105"
        style={{
          background: `linear-gradient(135deg, ${categoryColor.replace('from-', '').split(' ')[0] || '#0288d1'}14, ${categoryColor.replace('to-', '').split(' ')[0] || '#0288d1'}28)`,
        }}
      >
        {calc.mainImage ? (
          <img
            src={calc.mainImage}
            alt={calc.title}
            className="w-5 h-5 object-contain"
            loading="lazy"
          />
        ) : (
          <CalcIcon className="w-5 h-5" style={{ color: '#0288d1' }} strokeWidth={2} />
        )}
      </div>

      {/* Title */}
      <h3 className="text-sm sm:text-base font-bold text-slate-800 group-hover:text-[#0277bd] transition leading-snug mb-1 font-sans">
        {calc.title}
      </h3>

      {/* Description */}
      {description && (
        <p className="text-sm sm:text-base text-slate-400 mt-0.5 line-clamp-2 leading-relaxed flex-1">
          {description}
        </p>
      )}

      {/* Badge / Popular indicator */}
      {calc.badge === 'popular' && (
        <span className="self-start mt-2 text-[10px] font-semibold px-2 py-0.5 rounded-full border bg-amber-50 text-amber-700 border-amber-200">
          Popüler
        </span>
      )}

      {/* Hover arrow */}
      <div className="mt-2 flex items-center justify-end opacity-0 group-hover:opacity-100 transition-opacity">
        <span className="text-[12px] font-semibold text-[#0288d1] inline-flex items-center gap-1">
          Başlat
          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" />
          </svg>
        </span>
      </div>
    </motion.a>
  );
}
