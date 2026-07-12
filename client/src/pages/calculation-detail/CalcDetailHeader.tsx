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
    <div className="bg-gradient-to-r from-slate-50 to-slate-100 border-b border-slate-200">
      <div className="container mx-auto px-4 py-3">
        <div className="flex items-center gap-3">
          <div className={`p-2 bg-gradient-to-br ${categoryColor} rounded-xl shadow-md`}>
            <CategoryIcon className="h-5 w-5 text-white" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-0.5">
              <Badge
                className={`px-2 py-0.5 bg-gradient-to-r ${categoryColor} text-white text-xs font-semibold rounded-full`}
              >
                <Sparkles className="h-3 w-3 mr-1" />
                {calculation.category || 'Hesaplama'}
              </Badge>
              {calculation.badge && (
                <Badge className="px-2 py-0.5 bg-gradient-to-r from-amber-400 to-orange-500 text-white text-xs font-semibold rounded-full">
                  {calculation.badge === 'popular'
                    ? '🔥 Popüler'
                    : calculation.badge === 'new'
                      ? '✨ Yeni'
                      : calculation.badge === 'editor_pick'
                        ? '⭐ Editörün Seçimi'
                        : calculation.badge}
                </Badge>
              )}
            </div>
            <h1 className="text-lg sm:text-xl font-bold text-slate-900 truncate">
              {calculation.title}
            </h1>
          </div>
          <div className="hidden sm:flex items-center gap-4 text-xs text-slate-500 shrink-0">
            {createdDate && (
              <div className="flex items-center gap-1">
                <Calendar className="h-3.5 w-3.5" />
                <span>Eklenme: {createdDate}</span>
              </div>
            )}
            {updatedDate && createdDate !== updatedDate && (
              <div className="flex items-center gap-1">
                <Calendar className="h-3.5 w-3.5" />
                <span>Güncellenme: {updatedDate}</span>
              </div>
            )}
          </div>
        </div>
        <p className="text-xs sm:text-sm text-slate-500 mt-1 sm:mt-2 ml-11 line-clamp-1">
          {calculation.description ||
            'Profesyonel hesaplama aracımız ile doğru ve güvenilir sonuçlar alın.'}
        </p>
      </div>
    </div>
  );
}
