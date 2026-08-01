import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { motion } from 'framer-motion';
import { Info, X, ChevronRight } from 'lucide-react';

interface LegalUpdate {
  id: string;
  title: string;
  description: string;
  category: string;
  effectiveDate: string;
  createdAt: string;
}

/**
 * Feature #8 — Otomatik Yasal Güncelleme Bildirimi.
 * En son yasal parametre güncellemelerini sayfa üstünde banner olarak gösterir.
 * Kullanıcı kapatana kadar localStorage'da gizlenir.
 */
export function LegalUpdateBanner() {
  const [dismissed, setDismissed] = useState<Set<string>>(() => {
    try {
      const raw = localStorage.getItem('legal-updates-dismissed');
      return raw ? new Set(JSON.parse(raw) as string[]) : new Set();
    } catch {
      return new Set();
    }
  });

  const { data } = useQuery<{ data: LegalUpdate[] }>({
    queryKey: ['/api/legal-updates/latest', { limit: 3 }],
    staleTime: 30 * 60 * 1000,
  });

  const visible = (data?.data || []).filter((u) => !dismissed.has(u.id));
  if (visible.length === 0) return null;

  const dismiss = (id: string) => {
    const next = new Set(dismissed).add(id);
    setDismissed(next);
    try {
      localStorage.setItem('legal-updates-dismissed', JSON.stringify([...next]));
    } catch {
      // ignore
    }
  };

  return (
    <div className="space-y-2">
      {visible.map((update) => (
        <motion.div
          key={update.id}
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, height: 0 }}
          className="relative flex items-start gap-3 rounded-xl bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-200 px-4 py-3"
        >
          <div className="w-8 h-8 shrink-0 rounded-lg bg-amber-100 flex items-center justify-center">
            <Info className="h-4 w-4 text-amber-600" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-amber-900">{update.title}</p>
            <p className="text-xs text-amber-700 mt-0.5 line-clamp-2">{update.description}</p>
            <div className="flex items-center gap-2 mt-1">
              <span className="text-[10px] text-amber-600">
                Yürürlük: {new Date(update.effectiveDate).toLocaleDateString('tr-TR')}
              </span>
              <ChevronRight className="h-3 w-3 text-amber-400" />
            </div>
          </div>
          <button
            onClick={() => dismiss(update.id)}
            className="p-1 rounded hover:bg-amber-100 text-amber-500 hover:text-amber-700"
            aria-label="Kapat"
          >
            <X className="h-4 w-4" />
          </button>
        </motion.div>
      ))}
    </div>
  );
}
