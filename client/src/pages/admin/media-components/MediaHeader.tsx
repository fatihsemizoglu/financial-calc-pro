import { motion } from 'framer-motion';
import { FileImage, UploadCloud, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

interface MediaHeaderProps {
  mediaCount: number;
  isUploading: boolean;
  onFileUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
}

export function MediaHeader({ mediaCount, isUploading, onFileUpload }: MediaHeaderProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: 'easeOut' }}
      className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-violet-900 via-purple-900 to-indigo-900 p-8 text-white"
    >
      <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGNpcmNsZSBjeD0iMzAiIGN5PSIzMCIgcj0iMiIgZmlsbD0icmdiYSgyNTUsMjU1LDI1NSwwLjA1KSIvPjwvc3ZnPg==')] opacity-50"></div>
      <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-gradient-to-br from-violet-500/30 to-transparent rounded-full blur-3xl animate-pulse"></div>
      <div className="absolute bottom-0 left-0 w-[300px] h-[300px] bg-gradient-to-tr from-purple-500/20 to-transparent rounded-full blur-3xl"></div>

      <div className="relative">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-center gap-5">
            <motion.div
              whileHover={{ rotate: 360 }}
              transition={{ duration: 0.5 }}
              className="p-4 bg-white/10 backdrop-blur-xl rounded-2xl border border-white/20"
            >
              <FileImage className="h-10 w-10 text-white" />
            </motion.div>
            <div>
              <h1 className="text-4xl font-bold bg-gradient-to-r from-white via-purple-200 to-indigo-200 bg-clip-text text-transparent">
                Medya Kütüphanesi
              </h1>
              <p className="text-purple-200/80 mt-1 text-lg">Sitenizin görsellerini yönetin</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 px-4 py-2 bg-white/10 backdrop-blur-xl rounded-xl border border-white/20">
              <FileImage className="h-4 w-4 text-violet-400" />
              <span className="text-sm font-medium text-white/90">{mediaCount} Görsel</span>
            </div>
            <Input
              type="file"
              className="hidden"
              id="media-upload"
              onChange={onFileUpload}
              accept="image/*"
            />
            <Button
              asChild
              disabled={isUploading}
              className="bg-white text-violet-900 hover:bg-violet-50 shadow-lg"
            >
              <label htmlFor="media-upload" className="cursor-pointer">
                {isUploading ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <UploadCloud className="mr-2 h-4 w-4" />
                )}
                Görsel Yükle
              </label>
            </Button>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
