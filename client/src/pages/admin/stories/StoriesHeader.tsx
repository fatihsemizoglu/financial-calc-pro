import { motion } from 'framer-motion';
import { Sparkles, Plus, Clock } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface StoriesHeaderProps {
  activeCount: number;
  onAddClick: () => void;
}

export function StoriesHeader({ activeCount, onAddClick }: StoriesHeaderProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: 'easeOut' }}
      className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-rose-900 via-pink-900 to-fuchsia-900 p-8 text-white"
    >
      <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGNpcmNsZSBjeD0iMzAiIGN5PSIzMCIgcj0iMiIgZmlsbD0icmdiYSgyNTUsMjU1LDI1NSwwLjA1KSIvPjwvc3ZnPg==')] opacity-50"></div>
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-gradient-to-br from-rose-500/30 to-transparent rounded-full blur-3xl animate-pulse"></div>
      <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-gradient-to-tr from-fuchsia-500/20 to-transparent rounded-full blur-3xl"></div>

      <div className="relative">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8">
          <div className="flex items-center gap-5">
            <motion.div
              whileHover={{ rotate: 360 }}
              transition={{ duration: 0.5 }}
              className="p-4 bg-white/10 backdrop-blur-xl rounded-2xl border border-white/20"
            >
              <Sparkles className="h-10 w-10 text-white" />
            </motion.div>
            <div>
              <h1 className="text-4xl font-bold bg-gradient-to-r from-white via-rose-200 to-pink-200 bg-clip-text text-transparent">
                Hikaye Yönetimi
              </h1>
              <p className="text-rose-200/80 mt-1 text-lg">
                Anasayfa üstünde gösterilecek Instagram tarzı hikayeleri yönetin
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 px-4 py-2 bg-white/10 backdrop-blur-xl rounded-xl border border-white/20">
              <div className="w-2.5 h-2.5 rounded-full bg-green-400 animate-pulse"></div>
              <span className="text-sm font-medium text-white/90">{activeCount} Aktif</span>
            </div>

            <Button
              onClick={onAddClick}
              variant="ghost"
              size="sm"
              className="text-white/90 hover:bg-white/10 border border-white/20"
              data-testid="button-add-story"
            >
              <Plus className="h-4 w-4 mr-2" />
              Yeni Hikaye
            </Button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-6 text-sm">
          <div className="flex items-center gap-2 text-rose-200/70">
            <Clock className="h-4 w-4" />
            <span>Son güncelleme: {new Date().toLocaleTimeString('tr-TR')}</span>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
