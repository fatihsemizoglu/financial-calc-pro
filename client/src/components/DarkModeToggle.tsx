import { useTheme } from '@/contexts/ThemeContext';
import { Moon, Sun, Monitor } from 'lucide-react';
import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export function DarkModeToggle() {
  const { theme, setTheme } = useTheme();
  const [isOpen, setIsOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  const current = theme.mode;
  const Icon = current === 'dark' ? Moon : current === 'system' ? Monitor : Sun;

  if (!mounted) {
    return <div className="h-9 w-9" />;
  }

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen((v) => !v)}
        className="h-9 w-9 inline-flex items-center justify-center rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 hover:text-slate-900 transition-colors dark:bg-slate-800 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-700 dark:hover:text-white"
        aria-label="Tema değiştir"
        aria-haspopup="menu"
        aria-expanded={isOpen}
      >
        <Icon className="h-4 w-4" />
      </button>

      <AnimatePresence>
        {isOpen && (
          <>
            <div
              className="fixed inset-0 z-40"
              onClick={() => setIsOpen(false)}
              aria-hidden
            />
            <motion.div
              initial={{ opacity: 0, y: -4, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -4, scale: 0.97 }}
              transition={{ duration: 0.15 }}
              className="absolute right-0 top-full mt-2 w-40 bg-white dark:bg-slate-800 rounded-xl shadow-xl border border-slate-100 dark:border-slate-700 overflow-hidden z-50"
              role="menu"
            >
              {[
                { id: 'light' as const, Icon: Sun, label: 'Açık' },
                { id: 'dark' as const, Icon: Moon, label: 'Koyu' },
                { id: 'system' as const, Icon: Monitor, label: 'Sistem' },
              ].map(({ id, Icon, label }) => (
                <button
                  key={id}
                  onClick={() => {
                    setTheme({ mode: id });
                    setIsOpen(false);
                  }}
                  className={`w-full flex items-center gap-3 px-4 py-2.5 text-sm transition-colors ${
                    current === id
                      ? 'bg-violet-50 text-violet-700 dark:bg-violet-900/30 dark:text-violet-200'
                      : 'text-slate-700 hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-slate-700'
                  }`}
                  role="menuitemradio"
                  aria-checked={current === id}
                >
                  <Icon className="h-4 w-4" />
                  <span>{label}</span>
                </button>
              ))}
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
