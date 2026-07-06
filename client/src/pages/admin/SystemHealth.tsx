import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import {
  Activity,
  Server,
  Cpu,
  MemoryStick,
  Timer,
  CheckCircle,
  AlertTriangle,
  XCircle,
  BarChart3,
  Zap,
  Database,
  RefreshCw,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';

interface HealthCheck {
  status: 'healthy' | 'degraded' | 'unhealthy';
  timestamp: string;
  checks: {
    memory: boolean;
    uptime: boolean;
    recentErrors: boolean;
  };
  stats: {
    requests: {
      total: number;
      successful: number;
      failed: number;
      averageDuration: number;
    };
    memory: {
      heapUsed: number;
      heapTotal: number;
      external: number;
      unit: string;
    };
    uptime: number;
    endpoints: Record<string, { count: number; avgDuration: number }>;
  };
}

interface PerformanceData {
  requests: {
    total: number;
    successful: number;
    failed: number;
    averageDuration: number;
  };
  memory: {
    heapUsed: number;
    heapTotal: number;
    heapUsedPercent: number;
    unit: string;
  };
  uptime: number;
  endpoints: Record<string, { count: number; avgDuration: number }>;
}

interface CacheStats {
  hits: number;
  misses: number;
  hitRate: number;
  size: number;
  totalSize: number;
  maxSize: number;
  maxEntries: number;
  utilizationPercent: number;
}

function StatCard({
  icon: Icon,
  label,
  value,
  color,
  sub,
}: {
  icon: any;
  label: string;
  value: string | number;
  color: string;
  sub?: string;
}) {
  return (
    <Card className="border-0 bg-white/80 backdrop-blur-xl shadow-lg">
      <CardContent className="p-5">
        <div className="flex items-center gap-4">
          <div className={`p-3 rounded-xl ${color}`}>
            <Icon className="h-5 w-5 text-white" />
          </div>
          <div>
            <p className="text-2xl font-bold text-slate-900">{value}</p>
            <p className="text-sm text-slate-500">{label}</p>
            {sub && <p className="text-xs text-slate-400 mt-0.5">{sub}</p>}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export default function SystemHealth() {
  const { data: health, isLoading: healthLoading } = useQuery<HealthCheck>({
    queryKey: ['/api/admin/health'],
    refetchInterval: 30000,
  });

  const { data: performance } = useQuery<PerformanceData>({
    queryKey: ['/api/admin/performance'],
    refetchInterval: 30000,
  });

  const { data: cache } = useQuery<CacheStats>({
    queryKey: ['/api/admin/cache/stats'],
    refetchInterval: 30000,
  });

  const statusIcon = (status: string) => {
    if (status === 'healthy') return <CheckCircle className="h-5 w-5 text-emerald-500" />;
    if (status === 'degraded') return <AlertTriangle className="h-5 w-5 text-amber-500" />;
    return <XCircle className="h-5 w-5 text-red-500" />;
  };

  const formatUptime = (seconds: number) => {
    const d = Math.floor(seconds / 86400);
    const h = Math.floor((seconds % 86400) / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    return `${d}g ${h}s ${m}d`;
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div
          className={`p-3 rounded-xl shadow-lg ${
            health?.status === 'healthy'
              ? 'bg-gradient-to-br from-emerald-500 to-green-600 shadow-emerald-500/20'
              : health?.status === 'degraded'
                ? 'bg-gradient-to-br from-amber-500 to-orange-600 shadow-amber-500/20'
                : 'bg-gradient-to-br from-red-500 to-rose-600 shadow-red-500/20'
          }`}
        >
          <Server className="h-6 w-6 text-white" />
        </div>
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-slate-900">Sistem Durumu</h1>
            {health && (
              <Badge
                className={
                  health.status === 'healthy'
                    ? 'bg-emerald-100 text-emerald-700'
                    : health.status === 'degraded'
                      ? 'bg-amber-100 text-amber-700'
                      : 'bg-red-100 text-red-700'
                }
              >
                {health.status === 'healthy'
                  ? 'Sağlıklı'
                  : health.status === 'degraded'
                    ? 'Uyarı'
                    : 'Kritik'}
              </Badge>
            )}
          </div>
          <p className="text-sm text-slate-500">
            {health
              ? `Son kontrol: ${new Date(health.timestamp).toLocaleString('tr-TR')}`
              : 'Sistem izleme'}
          </p>
        </div>
      </div>

      {healthLoading ? (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-24 bg-slate-100 rounded-xl animate-pulse" />
          ))}
        </div>
      ) : (
        <>
          {/* Health Checks */}
          <Card className="border-0 bg-white/80 backdrop-blur-xl shadow-lg">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Activity className="h-5 w-5 text-slate-500" />
                Sağlık Kontrolleri
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {health?.checks &&
                  Object.entries(health.checks).map(([key, val]) => (
                    <div key={key} className="flex items-center gap-3 p-3 rounded-lg bg-slate-50">
                      {val ? (
                        <CheckCircle className="h-5 w-5 text-emerald-500" />
                      ) : (
                        <XCircle className="h-5 w-5 text-red-500" />
                      )}
                      <div>
                        <p className="text-sm font-medium text-slate-900">
                          {key === 'memory'
                            ? 'Bellek'
                            : key === 'uptime'
                              ? 'Çalışma Süresi'
                              : 'Hata Oranı'}
                        </p>
                        <p className="text-xs text-slate-500">{val ? 'Normal' : 'Sorunlu'}</p>
                      </div>
                    </div>
                  ))}
              </div>
            </CardContent>
          </Card>

          {/* Request Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <StatCard
              icon={BarChart3}
              label="Toplam İstek"
              value={performance?.requests.total ?? health?.stats.requests.total ?? 0}
              color="bg-blue-600"
            />
            <StatCard
              icon={CheckCircle}
              label="Başarılı"
              value={performance?.requests.successful ?? health?.stats.requests.successful ?? 0}
              color="bg-emerald-600"
            />
            <StatCard
              icon={XCircle}
              label="Başarısız"
              value={performance?.requests.failed ?? health?.stats.requests.failed ?? 0}
              color="bg-red-600"
            />
            <StatCard
              icon={Timer}
              label="Ort. Süre"
              value={`${(performance?.requests.averageDuration ?? health?.stats.requests.averageDuration ?? 0).toFixed(1)}ms`}
              color="bg-violet-600"
            />
          </div>

          {/* Memory & Uptime */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <StatCard
              icon={MemoryStick}
              label="Heap Kullanımı"
              value={`${performance?.memory.heapUsed ?? health?.stats.memory.heapUsed ?? 0} MB`}
              color="bg-amber-600"
              sub={`Toplam: ${performance?.memory.heapTotal ?? health?.stats.memory.heapTotal ?? 0} MB`}
            />
            <StatCard
              icon={Cpu}
              label="Heap Kullanım %"
              value={`${performance?.memory.heapUsedPercent?.toFixed(1) ?? (((health?.stats.memory.heapUsed ?? 0) / (health?.stats.memory.heapTotal || 1)) * 100).toFixed(1)}%`}
              color="bg-purple-600"
            />
            <StatCard
              icon={Timer}
              label="Çalışma Süresi"
              value={formatUptime(performance?.uptime ?? health?.stats.uptime ?? 0)}
              color="bg-indigo-600"
            />
            <StatCard
              icon={Zap}
              label="EPD (harici)"
              value={`${health?.stats.memory.external ?? 0} MB`}
              color="bg-cyan-600"
            />
          </div>

          {/* Endpoints */}
          {health?.stats.endpoints && Object.keys(health.stats.endpoints).length > 0 && (
            <Card className="border-0 bg-white/80 backdrop-blur-xl shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BarChart3 className="h-5 w-5 text-slate-500" />
                  Endpoint İstatistikleri
                </CardTitle>
                <CardDescription>En çok çağrılan endpoint'ler</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="text-left text-xs text-slate-500 uppercase tracking-wider">
                        <th className="pb-3 font-medium">Endpoint</th>
                        <th className="pb-3 font-medium text-right">İstek</th>
                        <th className="pb-3 font-medium text-right">Ort. Süre</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {Object.entries(health.stats.endpoints)
                        .sort(([, a], [, b]) => b.count - a.count)
                        .slice(0, 20)
                        .map(([path, data], idx) => (
                          <tr key={path} className="hover:bg-slate-50 transition-colors">
                            <td className="py-2">
                              <span className="text-sm font-mono text-slate-700">{path}</span>
                            </td>
                            <td className="py-2 text-right font-mono text-sm text-slate-900">
                              {data.count}
                            </td>
                            <td className="py-2 text-right font-mono text-sm text-slate-500">
                              {data.avgDuration.toFixed(1)}ms
                            </td>
                          </tr>
                        ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Cache Stats */}
          {cache && (
            <Card className="border-0 bg-white/80 backdrop-blur-xl shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Database className="h-5 w-5 text-slate-500" />
                  Önbellek İstatistikleri
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <StatCard
                    icon={Zap}
                    label="Hit Oranı"
                    value={`${cache.hitRate}%`}
                    color="bg-emerald-600"
                  />
                  <StatCard
                    icon={RefreshCw}
                    label="Cache Hit"
                    value={cache.hits}
                    color="bg-blue-600"
                  />
                  <StatCard
                    icon={XCircle}
                    label="Cache Miss"
                    value={cache.misses}
                    color="bg-amber-600"
                  />
                  <StatCard
                    icon={Database}
                    label="Kullanım"
                    value={`${cache.utilizationPercent.toFixed(1)}%`}
                    color="bg-violet-600"
                  />
                </div>
              </CardContent>
            </Card>
          )}
        </>
      )}
    </div>
  );
}
