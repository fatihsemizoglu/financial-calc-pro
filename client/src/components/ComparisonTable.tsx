import { X, Trash2, BarChart3 } from 'lucide-react';
import { useComparisonBasket } from '@/contexts/ComparisonBasketContext';

export function ComparisonTable() {
  const { items, removeItem, clearBasket } = useComparisonBasket();

  if (items.length === 0) return null;

  const allKeys = new Set<string>();
  items.forEach((item) => {
    Object.keys(item.results).forEach((k) => allKeys.add(k));
  });

  const labels = ['Hesaplama', ...items.map((i) => i.title)];

  return (
    <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
      <div className="flex items-center justify-between px-4 py-3 border-b border-slate-200 bg-slate-50">
        <div className="flex items-center gap-2">
          <BarChart3 className="h-4 w-4 text-violet-600" />
          <span className="text-sm font-semibold text-slate-900">
            Karşılaştırma ({items.length})
          </span>
        </div>
        <button
          onClick={clearBasket}
          className="flex items-center gap-1 text-xs text-red-600 hover:text-red-700 font-medium"
        >
          <Trash2 className="h-3.5 w-3.5" />
          Temizle
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-slate-200">
              {labels.map((label, i) => (
                <th
                  key={i}
                  className="px-3 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider min-w-[140px]"
                >
                  <div className="flex items-center justify-between gap-1">
                    <span>{label}</span>
                    {i > 0 && (
                      <button
                        onClick={() => removeItem(items[i - 1]!.id)}
                        className="p-0.5 rounded hover:bg-slate-100 text-slate-300 hover:text-red-500 transition-colors"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {Array.from(allKeys).map((key) => (
              <tr key={key} className="border-b border-slate-100 last:border-b-0">
                <td className="px-3 py-2.5 text-xs font-medium text-slate-500 bg-slate-50/50">
                  {key}
                </td>
                {items.map((item, i) => (
                  <td key={i} className="px-3 py-2.5 text-sm text-slate-900">
                    {item.results[key] ?? '-'}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
