import { Link } from 'wouter';
import { motion } from 'framer-motion';
import { Activity, Settings, RefreshCw, Clock } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface DashboardHeaderProps {
  wsConnected: boolean;
}

export function DashboardHeader({ wsConnected }: DashboardHeaderProps) {
  const handleRefresh = () => {
    // Guard against rapid repeated reloads to avoid reload storms
    const key = 'reload_guard_dashboard';
    const reloadCount = parseInt(sessionStorage.getItem(key + '_count') || '0');

    if (reloadCount < 3) {
      sessionStorage.setItem(key + '_count', String(reloadCount + 1));
      window.location.reload();
    } else {
      // Too many reloads, clear the counter and show error
      console.error('Too many reload attempts, stopping reload cycle');
      sessionStorage.removeItem(key + '_count');
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: 'easeOut' }}
      className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-slate-900 via-purple-950 to-slate-900 p-4 text-white sm:rounded-3xl sm:p-8"
    >
      <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGNpcmNsZSBjeD0iMzAiIGN5PSIzMCIgcj0iMiIgZmlsbD0icmdiYSgyNTUsMjU1LDI1NiwwLjA1KSIvPjwvc3ZnPg==')] opacity-50"></div>
      <div className="absolute -right-28 -top-28 h-72 w-72 rounded-full bg-gradient-to-br from-purple-500/30 to-transparent blur-3xl sm:right-0 sm:top-0 sm:h-[500px] sm:w-[500px] sm:animate-pulse"></div>
      <div className="absolute -bottom-28 -left-28 h-64 w-64 rounded-full bg-gradient-to-tr from-blue-500/20 to-transparent blur-3xl sm:bottom-0 sm:left-0 sm:h-[400px] sm:w-[400px]"></div>

      <div className="relative">
        <div className="mb-5 flex flex-col justify-between gap-4 md:mb-8 md:flex-row md:items-center md:gap-6">
          <div className="flex items-start gap-3 sm:items-center sm:gap-5">
            <motion.div
              whileHover={{ rotate: 360 }}
              transition={{ duration: 0.5 }}
              className="rounded-2xl border border-white/20 bg-white/10 p-3 backdrop-blur-xl sm:p-4"
            >
              <Activity className="h-7 w-7 text-white sm:h-10 sm:w-10" />
            </motion.div>
            <div>
              <h1 className="bg-gradient-to-r from-white via-purple-200 to-blue-200 bg-clip-text text-2xl font-bold leading-tight text-transparent sm:text-4xl">
                Yönetim Paneli
              </h1>
              <p className="mt-1 text-sm text-purple-200/80 sm:text-lg">
                Finansal hesaplama platformunuzun merkezi kontrol noktası
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 sm:gap-4">
            <div className="flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-3 py-2 backdrop-blur-xl sm:gap-3 sm:px-4">
              <div
                className={`w-2.5 h-2.5 rounded-full ${wsConnected ? 'bg-green-400 animate-pulse' : 'bg-red-400'}`}
              ></div>
              <span className="text-sm font-medium text-white/90">
                {wsConnected ? 'Canlı Bağlantı' : 'Çevrimdışı'}
              </span>
            </div>

            <Link href="/admin/ayarlar">
              <Button
                variant="ghost"
                size="sm"
                className="text-white/90 hover:bg-white/10 border border-white/20"
              >
                <Settings className="h-4 w-4 mr-2" />
                Ayarlar
              </Button>
            </Link>

            <Button
              variant="ghost"
              size="sm"
              className="text-white/90 hover:bg-white/10 border border-white/20"
              onClick={handleRefresh}
            >
              <RefreshCw className="h-4 w-4" />
            </Button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 text-xs sm:gap-6 sm:text-sm">
          <div className="flex items-center gap-2 text-purple-200/70">
            <Clock className="h-4 w-4" />
            <span>Son güncelleme: {new Date().toLocaleTimeString('tr-TR')}</span>
          </div>

          {wsConnected && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="flex items-center gap-2 px-3 py-1.5 bg-green-500/20 backdrop-blur-xl rounded-lg border border-green-500/30"
            >
              <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
              <span className="text-sm text-green-300">Canlı bağlantı aktif</span>
            </motion.div>
          )}
        </div>
      </div>
    </motion.div>
  );
}
