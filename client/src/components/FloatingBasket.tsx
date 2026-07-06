import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ShoppingCart, X, Trash2, GitCompare, ArrowRight } from 'lucide-react';
import { useComparisonBasket } from '@/contexts/ComparisonBasketContext';
import { useLocation } from 'wouter';

export function FloatingBasket() {
  const { items, removeItem, clearBasket, itemCount } = useComparisonBasket();
  const [open, setOpen] = useState(false);
  const [, setLocation] = useLocation();

  if (itemCount === 0) return null;

  return (
    <div className="fixed bottom-20 right-4 z-[9999]">
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            className="mb-2 bg-white rounded-xl shadow-2xl border border-slate-200 w-72 overflow-hidden"
          >
            <div className="flex items-center justify-between px-4 py-2.5 bg-gradient-to-r from-violet-50 to-blue-50 border-b border-slate-100">
              <span className="text-xs font-semibold text-slate-700">
                Karşılaştırma Sepeti ({itemCount})
              </span>
              <button
                onClick={clearBasket}
                className="text-xs text-red-500 hover:text-red-700 flex items-center gap-1"
              >
                <Trash2 className="h-3 w-3" /> Temizle
              </button>
            </div>
            <div className="max-h-60 overflow-y-auto">
              {items.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center gap-2 px-4 py-2.5 border-b border-slate-50 hover:bg-slate-50 group"
                >
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-medium text-slate-800 truncate">{item.title}</p>
                    <p className="text-[10px] text-slate-400">
                      {Object.keys(item.results).length} sonuç
                    </p>
                  </div>
                  <button
                    onClick={() => removeItem(item.id)}
                    className="p-1 rounded hover:bg-red-50 text-slate-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-all"
                    aria-label={`${item.title} sepetten çıkar`}
                  >
                    <X className="h-3 w-3" />
                  </button>
                </div>
              ))}
            </div>
            <div className="p-2 border-t border-slate-100">
              <button
                onClick={() => {
                  setOpen(false);
                  setLocation('/karsilastir');
                }}
                className="w-full flex items-center justify-center gap-1.5 py-2 text-xs font-semibold text-white bg-gradient-to-r from-violet-500 to-indigo-500 hover:from-violet-600 hover:to-indigo-600 rounded-lg transition-colors"
              >
                <GitCompare className="h-3.5 w-3.5" />
                Karşılaştırmaya Git
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => setOpen((v) => !v)}
        className="relative p-3 bg-gradient-to-r from-violet-500 to-indigo-500 text-white rounded-full shadow-lg hover:shadow-xl transition-all"
        aria-label={`Karşılaştırma sepeti (${itemCount} öğe)`}
      >
        <ShoppingCart className="h-5 w-5" />
        <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center shadow-md">
          {itemCount}
        </span>
      </motion.button>
    </div>
  );
}
