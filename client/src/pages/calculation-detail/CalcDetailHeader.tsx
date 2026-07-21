import { Calendar, Clock, Sparkles } from 'lucide-react';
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
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-center sm:justify-start gap-3 mb-3">
          <div className={`p-2 bg-gradient-to-br ${categoryColor} rounded-xl shadow-md`}>
            <CategoryIcon className="h-5 w-5 text-white" />
          </div>
          <Badge
            className={`px-3 py-1 bg-gradient-to-r ${categoryColor} text-white text-xs font-semibold rounded-full`}
          >
            <Sparkles className="h-3 w-3 mr-1" />
            {calculation.category || 'Hesaplama'}
          </Badge>
          {calculation.badge && (
            <Badge className="px-3 py-1 bg-gradient-to-r from-amber-400 to-orange-500 text-white text-xs font-semibold rounded-full">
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
        <div className="flex items-center justify-center sm:justify-start gap-5 text-sm">
          {createdDate && (
            <div className="flex items-center gap-1.5 text-slate-500">
              <Calendar className="h-4 w-4 text-slate-400" />
              <span>
                Eklenme: <strong className="text-slate-700 font-semibold">{createdDate}</strong>
              </span>
            </div>
          )}
          {updatedDate && (
            <div className="flex items-center gap-1.5">
              <div className="w-px h-4 bg-slate-300" />
              <Clock className="h-4 w-4 text-slate-400" />
              <span className="text-slate-500">
                Güncellenme: <strong className="text-slate-700 font-semibold">{updatedDate}</strong>
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
