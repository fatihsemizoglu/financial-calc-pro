import { motion, AnimatePresence } from 'framer-motion';
import { Bell, X, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useEffect, useState } from 'react';

interface NotificationPermissionPromptProps {
  onAllow: () => void;
  onDismiss: () => void;
}

const DISMISS_KEY = 'fc_notif_prompt_dismissed';
const ALLOW_KEY = 'fc_notif_prompt_allowed';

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

    const allowed = localStorage.getItem(ALLOW_KEY);
    if (allowed) {
      const { ts } = JSON.parse(allowed) as { ts: number };
      if (Date.now() - ts < 30 * 24 * 60 * 60 * 1000) return;
    }

    if (typeof Notification === 'undefined') return;

    if (Notification.permission === 'granted' || Notification.permission === 'denied') return;

    setIsIOS(/iPad|iPhone|iPod/.test(navigator.userAgent));

    const timer = setTimeout(() => setVisible(true), 3000);
    return () => clearTimeout(timer);
  }, []);

  const handleDismiss = () => {
    localStorage.setItem(DISMISS_KEY, JSON.stringify({ ts: Date.now() }));
    setVisible(false);
    onDismiss();
  };

  const handleAllow = () => {
    localStorage.setItem(ALLOW_KEY, JSON.stringify({ ts: Date.now() }));
    setVisible(false);
    onAllow();
  };

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 0, y: -80 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -80 }}
          transition={{ type: 'spring', stiffness: 300, damping: 28 }}
          className="fixed top-0 left-0 right-0 z-[9999] bg-gradient-to-r from-violet-600 via-fuchsia-600 to-indigo-600 shadow-lg shadow-violet-500/20"
        >
          <div className="container mx-auto px-4 py-3 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <div className="p-1.5 bg-white/20 rounded-lg shrink-0">
                <Bell className="h-4 w-4 text-white" />
              </div>
              <p className="text-sm text-white/90 truncate">
                {isIOS
                  ? 'Önemli finansal gelişmeleri kaçırmayın.'
                  : 'Vergi tarihleri, faiz kararları ve yeni araçlar için bildirim alın.'}
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <Button
                onClick={handleAllow}
                size="sm"
                className="bg-white text-violet-700 hover:bg-white/90 hover:text-violet-800 font-medium shadow-sm"
              >
                <Check className="h-3.5 w-3.5 mr-1" />
                İzin Ver
              </Button>
              <Button
                onClick={handleDismiss}
                size="sm"
                variant="ghost"
                className="text-white/80 hover:text-white hover:bg-white/10"
              >
                <X className="h-3.5 w-3.5 mr-1" />
                Reddet
              </Button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
