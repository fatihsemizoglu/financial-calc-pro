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
      className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-purple-950 to-slate-900 p-8 text-white"
    >
      <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGNpcmNsZSBjeD0iMzAiIGN5PSIzMCIgcj0iMiIgZmlsbD0icmdiYSgyNTUsMjU1LDI1NiwwLjA1KSIvPjwvc3ZnPg==')] opacity-50"></div>
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-gradient-to-br from-purple-500/30 to-transparent rounded-full blur-3xl animate-pulse"></div>
      <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-gradient-to-tr from-blue-500/20 to-transparent rounded-full blur-3xl"></div>

      <div className="relative">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8">
          <div className="flex items-center gap-5">
            <motion.div
              whileHover={{ rotate: 360 }}
              transition={{ duration: 0.5 }}
              className="p-4 bg-white/10 backdrop-blur-xl rounded-2xl border border-white/20"
            >
              <Activity className="h-10 w-10 text-white" />
            </motion.div>
            <div>
              <h1 className="text-4xl font-bold bg-gradient-to-r from-white via-purple-200 to-blue-200 bg-clip-text text-transparent">
                Yönetim Paneli
              </h1>
              <p className="text-purple-200/80 mt-1 text-lg">
                Finansal hesaplama platformunuzun merkezi kontrol noktası
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="flex items-center gap-3 px-4 py-2 bg-white/10 backdrop-blur-xl rounded-xl border border-white/20">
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

        <div className="flex flex-wrap items-center gap-6 text-sm">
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
