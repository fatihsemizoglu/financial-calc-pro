import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  Activity,
  Filter,
  ChevronLeft,
  ChevronRight,
  Clock,
  User,
  FileText,
  Calculator,
  FolderTree,
  MessageSquare,
  Mail,
  Settings,
  Image,
  LogIn,
  LogOut,
  Trash2,
  RotateCcw,
  Plus,
  Pencil,
  Calendar,
  RefreshCw,
} from 'lucide-react';
import { queryClient } from '@/lib/queryClient';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

interface ActivityLogItem {
  id: string;
  userId: string | null;
  username: string | null;
  action: string;
  entityType: string;
  entityId: string | null;
  entityName: string | null;
  details: string | null;
  ipAddress: string | null;
  userAgent: string | null;
  createdAt: string | null;
}

interface ActivityLogsResponse {
  logs: ActivityLogItem[];
  total: number;
}

const actionIcons: Record<string, typeof Activity> = {
  create: Plus,
  update: Pencil,
  delete: Trash2,
  login: LogIn,
  logout: LogOut,
  restore: RotateCcw,
  schedule: Calendar,
  unschedule: Calendar,
  password_reset_request: Settings,
  password_reset: Settings,
  cleanup: Trash2,
};

const actionColors: Record<string, string> = {
  create: 'bg-emerald-100 text-emerald-700',
  update: 'bg-blue-100 text-blue-700',
  delete: 'bg-red-100 text-red-700',
  login: 'bg-green-100 text-green-700',
  logout: 'bg-gray-100 text-gray-700',
  restore: 'bg-amber-100 text-amber-700',
  schedule: 'bg-purple-100 text-purple-700',
  unschedule: 'bg-purple-100 text-purple-700',
  password_reset_request: 'bg-orange-100 text-orange-700',
  password_reset: 'bg-orange-100 text-orange-700',
  cleanup: 'bg-gray-100 text-gray-700',
};

const actionLabels: Record<string, string> = {
  create: 'Oluşturdu',
  update: 'Güncelledi',
  delete: 'Sildi',
  login: 'Giriş yaptı',
  logout: 'Çıkış yaptı',
  restore: 'Geri yükledi',
  schedule: 'Planladı',
  unschedule: 'Planlamayı iptal etti',
  password_reset_request: 'Şifre sıfırlama istedi',
  password_reset: 'Şifresini sıfırladı',
  cleanup: 'Temizlik yaptı',
};

const entityIcons: Record<string, typeof Activity> = {
  category: FolderTree,
  calculation: Calculator,
  blog_post: FileText,
  comment: MessageSquare,
  feedback: Mail,
  media: Image,
  user: User,
  settings: Settings,
  activity_log: Activity,
};

const entityLabels: Record<string, string> = {
  category: 'Kategori',
  calculation: 'Hesaplama',
  blog_post: 'Blog Yazısı',
  comment: 'Yorum',
  feedback: 'Mesaj',
  media: 'Medya',
  user: 'Kullanıcı',
  settings: 'Ayar',
  activity_log: 'Aktivite Logu',
};

const actionFilters = [
  { value: '', label: 'Tümü' },
  { value: 'create', label: 'Oluşturma' },
  { value: 'update', label: 'Güncelleme' },
  { value: 'delete', label: 'Silme' },
  { value: 'login', label: 'Giriş' },
  { value: 'restore', label: 'Geri Yükleme' },
];

const entityFilters = [
  { value: '', label: 'Tümü' },
  { value: 'category', label: 'Kategori' },
  { value: 'calculation', label: 'Hesaplama' },
  { value: 'blog_post', label: 'Blog' },
  { value: 'comment', label: 'Yorum' },
  { value: 'feedback', label: 'Mesaj' },
  { value: 'user', label: 'Kullanıcı' },
  { value: 'media', label: 'Medya' },
];

export default function ActivityLogPage() {
  const [page, setPage] = useState(0);
  const [actionFilter, setActionFilter] = useState('');
  const [entityFilter, setEntityFilter] = useState('');
  const limit = 20;

  const { data, isLoading } = useQuery<ActivityLogsResponse>({
    queryKey: [
      '/api/admin/activity-logs',
      { offset: page * limit, limit, action: actionFilter, entityType: entityFilter },
    ],
    queryFn: async () => {
      const params = new URLSearchParams();
      params.set('limit', String(limit));
      params.set('offset', String(page * limit));
      if (actionFilter) params.set('action', actionFilter);
      if (entityFilter) params.set('entityType', entityFilter);
      const res = await fetch(`/api/admin/activity-logs?${params}`);
      if (!res.ok) throw new Error('Failed to fetch activity logs');
      return res.json();
    },
    staleTime: 1000 * 30,
  });

  const { data: stats } = useQuery<{
    totalActions: number;
    actionsByType: Record<string, number>;
    actionsByEntity: Record<string, number>;
    recentUsers: string[];
  }>({
    queryKey: ['/api/admin/activity-logs/stats'],
    staleTime: 1000 * 60,
  });

  const totalPages = Math.ceil((data?.total || 0) / limit) || 1;

  const formatDate = (date: string | null) => {
    if (!date) return '-';
    return new Date(date).toLocaleString('tr-TR', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-gradient-to-br from-teal-500 to-cyan-600 rounded-xl shadow-lg shadow-teal-500/20">
            <Activity className="h-6 w-6 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-900">Aktivite Logu</h1>
            <p className="text-sm text-slate-500">Tüm admin aksiyonları ve değişiklik geçmişi</p>
          </div>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={() => {
            queryClient.invalidateQueries({ queryKey: ['/api/admin/activity-logs'] });
            queryClient.invalidateQueries({ queryKey: ['/api/admin/activity-logs/stats'] });
          }}
        >
          <RefreshCw className="h-4 w-4 mr-1" /> Yenile
        </Button>
      </div>

      {/* Stats Summary */}
      {stats && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card className="border-0 bg-white/80 backdrop-blur-xl shadow-lg">
            <CardContent className="p-5">
              <div className="flex items-center gap-4">
                <div className="p-3 rounded-xl bg-gradient-to-br from-teal-500 to-cyan-600 shadow-lg shadow-teal-500/20">
                  <Activity className="h-5 w-5 text-white" />
                </div>
                <div>
                  <div className="text-2xl font-bold text-slate-900">{stats.totalActions}</div>
                  <div className="text-sm text-slate-500">Toplam Aktivite</div>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="border-0 bg-white/80 backdrop-blur-xl shadow-lg">
            <CardContent className="p-5">
              <div className="flex items-center gap-4">
                <div className="p-3 rounded-xl bg-gradient-to-br from-emerald-500 to-green-600 shadow-lg shadow-emerald-500/20">
                  <Plus className="h-5 w-5 text-white" />
                </div>
                <div>
                  <div className="text-2xl font-bold text-slate-900">
                    {stats.actionsByType?.create || 0}
                  </div>
                  <div className="text-sm text-slate-500">Oluşturma</div>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="border-0 bg-white/80 backdrop-blur-xl shadow-lg">
            <CardContent className="p-5">
              <div className="flex items-center gap-4">
                <div className="p-3 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 shadow-lg shadow-blue-500/20">
                  <Pencil className="h-5 w-5 text-white" />
                </div>
                <div>
                  <div className="text-2xl font-bold text-slate-900">
                    {stats.actionsByType?.update || 0}
                  </div>
                  <div className="text-sm text-slate-500">Güncelleme</div>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="border-0 bg-white/80 backdrop-blur-xl shadow-lg">
            <CardContent className="p-5">
              <div className="flex items-center gap-4">
                <div className="p-3 rounded-xl bg-gradient-to-br from-red-500 to-rose-600 shadow-lg shadow-red-500/20">
                  <Trash2 className="h-5 w-5 text-white" />
                </div>
                <div>
                  <div className="text-2xl font-bold text-slate-900">
                    {stats.actionsByType?.delete || 0}
                  </div>
                  <div className="text-sm text-slate-500">Silme</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Filters */}
      <Card className="border-0 bg-white/80 backdrop-blur-xl shadow-lg">
        <CardContent className="p-4">
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-2">
              <Filter className="h-4 w-4 text-teal-500" />
              <span className="text-sm font-medium text-slate-700">Filtrele:</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {actionFilters.map((f) => (
                <Button
                  key={f.value}
                  variant={actionFilter === f.value ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => {
                    setActionFilter(f.value);
                    setPage(0);
                  }}
                  className="text-xs rounded-lg"
                >
                  {f.label}
                </Button>
              ))}
            </div>
            <div className="w-px h-6 bg-slate-200" />
            <div className="flex flex-wrap gap-2">
              {entityFilters.map((f) => (
                <Button
                  key={f.value}
                  variant={entityFilter === f.value ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => {
                    setEntityFilter(f.value);
                    setPage(0);
                  }}
                  className="text-xs rounded-lg"
                >
                  {f.label}
                </Button>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Activity Log List */}
      <Card className="border-0 bg-white/80 backdrop-blur-xl shadow-lg overflow-hidden">
        <CardHeader className="pb-3 border-b border-slate-100">
          <CardTitle className="flex items-center gap-2 text-base">
            <Clock className="h-5 w-5 text-teal-500" />
            Aktivite Kayıtları
            {data?.total !== undefined && (
              <span className="text-sm font-normal text-slate-400">({data.total})</span>
            )}
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="flex items-center justify-center py-16">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-teal-500" />
            </div>
          ) : data?.logs && data.logs.length > 0 ? (
            <div className="divide-y divide-slate-100">
              {data.logs.map((log) => {
                const ActionIcon = actionIcons[log.action] || Activity;
                const EntityIcon = entityIcons[log.entityType] || Activity;
                return (
                  <div
                    key={log.id}
                    className="flex items-start gap-4 p-4 hover:bg-slate-50 transition-colors"
                  >
                    <div
                      className={`p-2 rounded-lg ${actionColors[log.action] || 'bg-gray-100 text-gray-700'}`}
                    >
                      <ActionIcon className="h-4 w-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-medium text-slate-900">
                          {log.username || 'Sistem'}
                        </span>
                        <Badge
                          variant="outline"
                          className={`text-xs px-1.5 py-0 ${actionColors[log.action] || 'bg-gray-100 text-gray-700'}`}
                        >
                          {actionLabels[log.action] || log.action}
                        </Badge>
                        <Badge variant="outline" className="text-xs px-1.5 py-0 text-slate-600">
                          <EntityIcon className="h-3 w-3 mr-1 inline" />
                          {entityLabels[log.entityType] || log.entityType}
                        </Badge>
                      </div>
                      {log.entityName && (
                        <p className="text-sm text-slate-600 mt-1 truncate">{log.entityName}</p>
                      )}
                      {log.details &&
                        (() => {
                          try {
                            const parsed = JSON.parse(log.details);
                            return (
                              <p className="text-xs text-slate-400 mt-1">
                                {Object.keys(parsed)
                                  .map((k) => `${k}: ${JSON.stringify(parsed[k])}`)
                                  .join(' | ')}
                              </p>
                            );
                          } catch {
                            return <p className="text-xs text-slate-400 mt-1">{log.details}</p>;
                          }
                        })()}
                    </div>
                    <div className="text-right shrink-0">
                      <div className="flex items-center gap-1 text-xs text-slate-400">
                        <Clock className="h-3 w-3" />
                        {formatDate(log.createdAt)}
                      </div>
                      {log.ipAddress && (
                        <p className="text-xs text-slate-300 mt-1">{log.ipAddress}</p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-16">
              <Activity className="h-12 w-12 text-slate-300 mb-4" />
              <p className="text-slate-500 font-medium">Henüz aktivite kaydı yok</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setPage((p) => Math.max(0, p - 1))}
            disabled={page === 0}
            className="rounded-lg"
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <span className="text-sm text-slate-600 px-2">
            Sayfa {page + 1} / {totalPages}
          </span>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
            disabled={page >= totalPages - 1}
            className="rounded-lg"
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      )}
    </div>
  );
}
