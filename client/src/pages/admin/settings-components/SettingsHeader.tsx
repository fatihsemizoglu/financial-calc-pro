import { motion } from 'framer-motion';
import { Settings as SettingsIcon, Save } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface SettingsHeaderProps {
  onSave: () => void;
}

export function SettingsHeader({ onSave }: SettingsHeaderProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-violet-900 to-indigo-900 p-8 text-white"
    >
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
        <div className="flex items-center gap-5">
          <SettingsIcon className="h-10 w-10 text-white" />
          <div>
            <h1 className="text-4xl font-bold">Gelişmiş Tema Ayarları</h1>
            <p className="text-purple-200/80 mt-1 uppercase text-sm tracking-wider">
              Sitenizi Özelleştirin
            </p>
          </div>
        </div>
        <Button onClick={onSave} className="bg-white text-violet-900 hover:bg-purple-50">
          <Save className="mr-2 h-4 w-4" /> Kaydet ve Uygula
        </Button>
      </div>
    </motion.div>
  );
}
