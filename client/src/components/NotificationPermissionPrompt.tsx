import { motion, AnimatePresence } from 'framer-motion';
import { Bell, X, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useEffect, useState } from 'react';

interface NotificationPermissionPromptProps {
  onAllow: () => void;
  onDismiss: () => void;
}

const DISMISS_KEY = 'fc_notif_prompt_dismissed';

export function NotificationPermissionPrompt({
  onAllow,
  onDismiss,
}: NotificationPermissionPromptProps) {
  const [visible, setVisible] = useState(false);
  const [isIOS, setIsIOS] = useState(false);

  useEffect(() => {
    const isStandalone = window.matchMedia('(display-mode: standalone)').matches;
    if (isStandalone) return;

    const dismissed = localStorage.getItem(DISMISS_KEY);
    if (dismissed) {
      const { ts } = JSON.parse(dismissed) as { ts: number };
      if (Date.now() - ts < 7 * 24 * 60 * 60 * 1000) return;
    }

    if (Notification.permission === 'granted' || Notification.permission === 'denied') return;

    setIsIOS(/iPad|iPhone|iPod/.test(navigator.userAgent));

    const timer = setTimeout(() => setVisible(true), 5000);
    return () => clearTimeout(timer);
  }, []);

  const handleDismiss = () => {
    localStorage.setItem(DISMISS_KEY, JSON.stringify({ ts: Date.now() }));
    setVisible(false);
    onDismiss();
  };

  const handleAllow = () => {
    setVisible(false);
    onAllow();
  };

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[9998] flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm"
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.9, opacity: 0, y: 20 }}
            transition={{ type: 'spring', stiffness: 300, damping: 25 }}
            className="relative bg-white rounded-2xl shadow-2xl max-w-sm w-full overflow-hidden"
          >
            <div className="h-1.5 bg-gradient-to-r from-violet-500 via-fuchsia-500 to-indigo-500" />
            <div className="p-6">
              <button
                onClick={handleDismiss}
                className="absolute top-3 right-3 p-1 rounded-md hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition-colors"
                aria-label="Kapat"
              >
                <X className="h-4 w-4" />
              </button>

              <div className="w-12 h-12 bg-violet-100 rounded-2xl flex items-center justify-center mb-4">
                <Bell className="h-6 w-6 text-violet-600" />
              </div>

              <h3 className="text-lg font-semibold text-slate-900 mb-1">Bildirimlere izin ver</h3>
              <p className="text-sm text-slate-500 mb-6 leading-relaxed">
                {isIOS
                  ? 'Önemli finansal gelişmeleri kaçırmayın. Ayarlar &gt; Bildirimler bölümünden izin verebilirsiniz.'
                  : 'Önemli vergi tarihlerini, Merkez Bankası faiz kararlarını ve yeni hesaplama araçlarını anında öğrenin.'}
              </p>

              <div className="flex items-center gap-2">
                <Button
                  onClick={handleAllow}
                  className="flex-1 bg-gradient-to-r from-violet-500 to-indigo-500 hover:from-violet-600 hover:to-indigo-600 text-white"
                >
                  İzin Ver
                  <ArrowRight className="h-4 w-4 ml-1" />
                </Button>
                <Button variant="ghost" onClick={handleDismiss} className="text-slate-500">
                  Daha sonra
                </Button>
              </div>

              <p className="text-xs text-slate-400 mt-4 text-center">
                Bildirimleri daha sonra ayarlardan yönetebilirsiniz.
              </p>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
