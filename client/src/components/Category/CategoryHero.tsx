import { motion } from 'framer-motion';
import { Calculator } from 'lucide-react';
import { CategorySearch } from '@/components/Search/CategorySearch';

interface CategoryHeroProps {
  name: string;
  description?: string | null;
  color: string;
  slug: string;
  calculationCount?: number;
}

export function CategoryHero({
  name,
  description,
  color,
  slug,
  calculationCount = 0,
}: CategoryHeroProps) {
  return (
    <section className="relative overflow-hidden">
      {/* Dark gradient base */}
      <div className="absolute inset-0 bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900" />

      {/* Category color glows */}
      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 1, ease: 'easeOut' }}
        className={`absolute -top-40 -right-20 h-96 w-96 rounded-full bg-gradient-to-br ${color} opacity-20 blur-3xl`}
      />
      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 1, delay: 0.2, ease: 'easeOut' }}
        className={`absolute -bottom-40 -left-20 h-96 w-96 rounded-full bg-gradient-to-br ${color} opacity-15 blur-3xl`}
      />

      {/* Grid pattern */}
      <div
        className="absolute inset-0 opacity-[0.04]"
        style={{
          backgroundImage:
            'linear-gradient(white 1px, transparent 1px), linear-gradient(90deg, white 1px, transparent 1px)',
          backgroundSize: '48px 48px',
        }}
      />

      <div className="relative container mx-auto px-4 py-10 sm:py-14 lg:py-16">
        <div className="mx-auto flex max-w-4xl flex-col items-center text-center">
          {/* Badge */}
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className={`inline-flex items-center gap-2 rounded-full bg-gradient-to-r ${color} px-4 py-1.5 text-xs font-semibold text-white shadow-lg`}
          >
            <Calculator className="h-3.5 w-3.5" />
            Kategori
            {calculationCount > 0 && (
              <span className="ml-1 rounded-full bg-white/20 px-2 py-0.5 text-[10px]">
                {calculationCount} araç
              </span>
            )}
          </motion.div>

          {/* Title */}
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="mt-5 font-display text-3xl font-black tracking-tight text-white sm:text-4xl lg:text-5xl"
          >
            <span className={`bg-gradient-to-r ${color} bg-clip-text text-transparent`}>
              {name}
            </span>
          </motion.h1>

          {/* Subtitle */}
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base"
          >
            {description ||
              `${name} kategorisindeki profesyonel finansal hesaplama araçları ile doğru ve güvenilir sonuçlar alın.`}
          </motion.p>

          {/* Search */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="mt-7 w-full max-w-2xl"
          >
            <CategorySearch
              category={slug}
              categoryName={name}
              placeholder={`${name} içinde ara...`}
            />
          </motion.div>
        </div>
      </div>
    </section>
  );
}
