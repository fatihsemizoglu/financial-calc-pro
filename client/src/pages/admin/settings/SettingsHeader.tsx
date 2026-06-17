import { motion } from 'framer-motion';
import { Save, Settings as SettingsIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { InsertSiteSettings } from '@shared/schema';

interface SettingsHeaderProps {
  formData: InsertSiteSettings;
  isPending: boolean;
  onFormDataChange: (data: InsertSiteSettings) => void;
  onSubmit: (e: React.FormEvent) => void;
}

export function SettingsHeader({ isPending, onSubmit }: SettingsHeaderProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-8 text-white"
    >
      <div className="relative z-10">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-center gap-5">
            <div className="p-4 bg-white/10 backdrop-blur-xl rounded-2xl border border-white/20">
              <SettingsIcon className="h-10 w-10 text-white" />
            </div>
            <div>
              <h1 className="text-4xl font-bold bg-gradient-to-r from-white via-slate-200 to-slate-300 bg-clip-text text-transparent">
                Site Ayarları
              </h1>
              <p className="text-slate-300/80 mt-1 text-lg">
                Web sitenizin genel ayarlarını yönetin
              </p>
            </div>
          </div>
          <Button
            onClick={onSubmit}
            disabled={isPending}
            className="bg-white text-slate-900 hover:bg-slate-100 shadow-lg h-12 px-8"
          >
            <Save className="mr-2 h-5 w-5" />
            {isPending ? 'Kaydediliyor...' : 'Ayarları Kaydet'}
          </Button>
        </div>
      </div>
    </motion.div>
  );
}
