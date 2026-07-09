import { useState, useCallback } from 'react';
import { Search, X, SlidersHorizontal, ChevronDown } from 'lucide-react';
import { cn } from '@/lib/utils';
import { motion, AnimatePresence } from 'framer-motion';

interface FilterOption {
  id: string;
  label: string;
  type: 'search' | 'select' | 'checkbox' | 'range';
  placeholder?: string;
  options?: { value: string; label: string }[];
  min?: number;
  max?: number;
  step?: number;
}

interface FilterPanelProps {
  options: FilterOption[];
  values: Record<string, string | string[] | number>;
  onChange: (id: string, value: string | string[] | number) => void;
  onReset: () => void;
  className?: string;
}

export function FilterPanel({ options, values, onChange, onReset, className }: FilterPanelProps) {
  const [open, setOpen] = useState(false);
  const hasActiveFilters = Object.values(values).some((v) => {
    if (Array.isArray(v)) return v.length > 0;
    return v !== '' && v !== undefined;
  });

  const renderFilter = useCallback(
    (option: FilterOption) => {
      const value = values[option.id];

      switch (option.type) {
        case 'search':
          return (
            <div key={option.id} className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <input
                type="text"
                value={(value as string) || ''}
                onChange={(e) => onChange(option.id, e.target.value)}
                placeholder={option.placeholder || 'Ara...'}
                className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent"
              />
              {value && (
                <button
                  onClick={() => onChange(option.id, '')}
                  className="absolute right-2 top-1/2 -translate-y-1/2 p-0.5 rounded hover:bg-slate-200"
                >
                  <X className="h-3.5 w-3.5 text-slate-400" />
                </button>
              )}
            </div>
          );

        case 'select':
          return (
            <div key={option.id} className="relative">
              <select
                value={(value as string) || ''}
                onChange={(e) => onChange(option.id, e.target.value)}
                className="w-full appearance-none px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent pr-8"
              >
                <option value="">{option.placeholder || 'Tümü'}</option>
                {option.options?.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
              <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 pointer-events-none" />
            </div>
          );

        case 'checkbox':
          return (
            <div key={option.id} className="space-y-1.5">
              {option.options?.map((opt) => {
                const selected = (values[option.id] as string[]) || [];
                const checked = selected.includes(opt.value);
                return (
                  <label
                    key={opt.value}
                    className="flex items-center gap-2 px-2 py-1.5 rounded-lg hover:bg-slate-50 cursor-pointer text-sm"
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => {
                        const next = checked
                          ? selected.filter((v) => v !== opt.value)
                          : [...selected, opt.value];
                        onChange(option.id, next);
                      }}
                      className="rounded border-slate-300 text-violet-600 focus:ring-violet-500"
                    />
                    {opt.label}
                  </label>
                );
              })}
            </div>
          );

        case 'range':
          return (
            <div key={option.id} className="space-y-1">
              <div className="flex justify-between text-xs text-slate-500">
                <span>{(value as number) || option.min || 0}</span>
                <span>{option.max || 100}</span>
              </div>
              <input
                type="range"
                min={option.min || 0}
                max={option.max || 100}
                step={option.step || 1}
                value={(value as number) || option.min || 0}
                onChange={(e) => onChange(option.id, Number(e.target.value))}
                className="w-full accent-violet-600"
              />
            </div>
          );

        default:
          return null;
      }
    },
    [values, onChange],
  );

  return (
    <div className={cn('space-y-3', className)}>
      <div className="flex items-center justify-between">
        <button
          onClick={() => setOpen(!open)}
          className="flex items-center gap-2 px-3 py-1.5 text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
        >
          <SlidersHorizontal className="h-4 w-4" />
          Filtrele
          {hasActiveFilters && <span className="w-2 h-2 rounded-full bg-violet-500" />}
        </button>
        {hasActiveFilters && (
          <button
            onClick={onReset}
            className="text-xs text-violet-600 hover:text-violet-700 font-medium"
          >
            Temizle
          </button>
        )}
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 p-4 bg-white border border-slate-200 rounded-xl">
              {options.map(renderFilter)}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
