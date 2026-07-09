import { useEffect, useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { motion } from 'framer-motion';
import { Share2, ExternalLink } from 'lucide-react';

const STEPS = [
  {
    icon: Share2,
    title: 'Paylaş butonuna dokun',
    description: 'Safari alt menüsündeki paylaş ikonuna (kare + yukarı ok) dokunun.',
  },
  {
    icon: null,
    title: 'Ana Ekrana Ekle seçeneğini bul',
    description: 'Aşağı kaydırarak "Ana Ekrana Ekle" butonuna dokunun.',
  },
  {
    icon: null,
    title: "Ekle'ye dokun",
    description: 'Sağ üst köşedeki "Ekle" butonuna dokunarak kurulumu tamamlayın.',
  },
];

export function IosInstallGuide() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const handler = () => setOpen(true);
    window.addEventListener('show-ios-install-help', handler);
    return () => window.removeEventListener('show-ios-install-help', handler);
  }, []);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="sm:max-w-sm rounded-2xl">
        <DialogHeader>
          <DialogTitle className="text-center text-lg">Ana Ekrana Ekle</DialogTitle>
          <DialogDescription className="text-center">
            FinancialCalcPro'u ana ekranınıza ekleyerek uygulama gibi kullanın.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-2">
          {STEPS.map((step, i) => {
            const Icon = step.icon;
            return (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.15 }}
                className="flex items-start gap-3"
              >
                <div className="flex-shrink-0 w-8 h-8 rounded-full bg-violet-100 flex items-center justify-center text-violet-600 text-sm font-bold">
                  {i + 1}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-sm text-slate-900">{step.title}</p>
                  <p className="text-xs text-slate-500 mt-0.5">{step.description}</p>
                </div>
              </motion.div>
            );
          })}
        </div>

        <div className="bg-amber-50 border border-amber-200 rounded-xl p-3">
          <p className="text-xs text-amber-800 text-center">
            Bu işlem yalnızca Safari tarayıcısında kullanılabilir.
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
}
