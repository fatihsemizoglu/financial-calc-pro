import { Crown, Flame, Activity, Database } from 'lucide-react';

interface SystemHealthProps {
  systemHealth: {
    uptime: number;
    responseTime: number;
    storageUsed: number;
    databaseConnections: number;
  };
  wsConnected: boolean;
}

export function SystemHealth({ systemHealth, wsConnected }: SystemHealthProps) {
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mt-6 pt-6 border-t border-slate-100">
      <div className="p-4 rounded-xl bg-gradient-to-br from-green-50 to-emerald-50 border border-green-100">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-medium text-slate-600">Uptime</span>
          <Crown className="h-4 w-4 text-amber-500" />
        </div>
        <div className="text-2xl font-bold text-slate-900">{systemHealth.uptime}%</div>
        <div className="text-xs text-slate-500">Son 30 gün</div>
      </div>

      <div className="p-4 rounded-xl bg-gradient-to-br from-blue-50 to-cyan-50 border border-blue-100">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-medium text-slate-600">Ortalama</span>
          <Flame className="h-4 w-4 text-orange-500" />
        </div>
        <div className="text-2xl font-bold text-slate-900">{systemHealth.responseTime}ms</div>
        <div className="text-xs text-slate-500">Yanıt süresi</div>
      </div>

      <div className="p-4 rounded-xl bg-gradient-to-br from-violet-50 to-purple-50 border border-violet-100">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-medium text-slate-600">Sistem</span>
          <Activity className="h-4 w-4 text-violet-500" />
        </div>
        <div className="text-2xl font-bold text-slate-900">
          {wsConnected ? 'Aktif' : 'Çevr.dışı'}
        </div>
        <div className="text-xs text-slate-500">WebSocket</div>
      </div>

      <div className="p-4 rounded-xl bg-gradient-to-br from-amber-50 to-orange-50 border border-amber-100">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-medium text-slate-600">Bağlantı</span>
          <Database className="h-4 w-4 text-amber-500" />
        </div>
        <div className="text-2xl font-bold text-slate-900">{systemHealth.databaseConnections}</div>
        <div className="text-xs text-slate-500">Database</div>
      </div>
    </div>
  );
}
