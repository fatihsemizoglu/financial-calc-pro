import { motion } from 'framer-motion';
import { Sparkles, Calendar } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import type { Calculation } from '@shared/schema';

interface CalcDetailHeaderProps {
  calculation: Calculation;
  slug: string;
  categoryColor: string;
  categoryIcon: React.ComponentType<{ className?: string }>;
  categorySlug: string;
}

export function CalcDetailHeader({
  calculation,
  slug: _slug,
  categoryColor,
  categoryIcon,
  categorySlug: _categorySlug,
}: CalcDetailHeaderProps) {
  const CategoryIcon = categoryIcon;
  const createdDate = calculation.createdAt
    ? new Date(calculation.createdAt).toLocaleDateString('tr-TR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
      })
    : null;
  const updatedDate = calculation.updatedAt
    ? new Date(calculation.updatedAt).toLocaleDateString('tr-TR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
      })
    : null;

  return (
    <>
      {/* Hero Section with Modern Design */}
      <section className="relative py-8 sm:py-10 lg:py-16 overflow-hidden">
        {/* Animated Background */}
        <div className="absolute inset-0">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1 }}
            className={`absolute top-0 left-1/4 w-[500px] h-[500px] bg-gradient-to-br ${categoryColor}/15 rounded-full blur-3xl`}
          />
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1, delay: 0.3 }}
            className={`absolute bottom-0 right-1/4 w-[400px] h-[400px] bg-gradient-to-tl ${categoryColor}/10 rounded-full blur-3xl`}
          />
          {/* Grid pattern overlay */}
          <div className="absolute inset-0 bg-[linear-gradient(rgba(0,0,0,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(0,0,0,0.02)_1px,transparent_1px)] bg-[size:40px_40px]" />
        </div>

        <div className="relative container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="max-w-4xl mx-auto"
          >
            {/* Icon + Category Badge Row */}
            <div className="flex items-center justify-center gap-3 mb-6">
              <motion.div
                initial={{ scale: 0, rotate: -180 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ type: 'spring', stiffness: 200, delay: 0.2 }}
                className={`p-3 bg-gradient-to-br ${categoryColor} rounded-2xl shadow-xl`}
              >
                <CategoryIcon className="h-8 w-8 text-white" />
              </motion.div>
            </div>

            {/* Category Badge */}
            <motion.div
              whileHover={{ scale: 1.05 }}
              className="inline-flex items-center gap-2 mx-auto block mb-4"
            >
              <Badge
                className={`px-4 py-1.5 bg-gradient-to-r ${categoryColor} text-white text-sm font-semibold rounded-full shadow-lg`}
              >
                <Sparkles className="h-3.5 w-3.5 mr-1.5" />
                {calculation.category || 'Hesaplama'}
              </Badge>
              {calculation.badge && (
                <Badge className="px-3 py-1.5 bg-gradient-to-r from-amber-400 to-orange-500 text-white text-xs font-semibold rounded-full shadow-md">
                  {calculation.badge === 'popular'
                    ? '🔥 Popüler'
                    : calculation.badge === 'new'
                      ? '✨ Yeni'
                      : calculation.badge === 'editor_pick'
                        ? '⭐ Editörün Seçimi'
                        : calculation.badge}
                </Badge>
              )}
            </motion.div>

            {/* Title */}
            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="text-3xl sm:text-4xl md:text-5xl font-black mb-4 text-center leading-tight"
            >
              <span className="bg-gradient-to-r from-slate-900 via-slate-700 to-slate-900 bg-clip-text text-transparent">
                {calculation.title}
              </span>
            </motion.h1>

            {/* Meta Info */}
            {(createdDate || updatedDate) && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.3 }}
                className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 mb-6 text-sm text-slate-500"
              >
                {createdDate && (
                  <div className="flex items-center gap-1.5">
                    <Calendar className="h-4 w-4" />
                    <span>
                      <span className="font-medium text-slate-600">Eklenme Tarihi:</span>{' '}
                      {createdDate}
                    </span>
                  </div>
                )}
                {updatedDate && (
                  <div className="flex items-center gap-1.5">
                    <Calendar className="h-4 w-4" />
                    <span>
                      <span className="font-medium text-slate-600">Güncellenme Tarihi:</span>{' '}
                      {updatedDate}
                    </span>
                  </div>
                )}
              </motion.div>
            )}

            {/* Description */}
            <motion.p
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.3 }}
              className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-2xl mx-auto text-center"
            >
              {calculation.description ||
                'Profesyonel hesaplama aracımız ile doğru ve güvenilir sonuçlar alın.'}
            </motion.p>

            {/* Decorative line */}
            <motion.div
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: 0.8, delay: 0.5 }}
              className={`w-24 h-1 bg-gradient-to-r ${categoryColor} mx-auto mt-6 rounded-full`}
            />
          </motion.div>
        </div>
      </section>
    </>
  );
}
