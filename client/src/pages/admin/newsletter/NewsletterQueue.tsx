import { useQuery, useMutation } from '@tanstack/react-query';
import { apiRequest, queryClient } from '@/lib/queryClient';
import { queryKeys } from '@/lib/queryKeys';
import { useToast } from '@/hooks/use-toast';
import { motion } from 'framer-motion';
import {
  Inbox,
  RefreshCw,
  Trash2,
  Database,
  HardDrive,
  CheckCircle,
  AlertTriangle,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

interface QueueStats {
  total: number;
  pending: number;
  processing: number;
  completed: number;
  failed: number;
}

export function NewsletterQueue() {
  const { toast } = useToast();

  const { data: stats, isLoading } = useQuery<QueueStats>({
    queryKey: queryKeys.newsletter.queueStats,
  });

  const { data: redisStats } = useQuery<any>({
    queryKey: queryKeys.newsletter.redisQueueStats,
  });

  const flushMutation = useMutation({
    mutationFn: async () => apiRequest('POST', '/api/newsletter/queue/flush', {}),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/newsletter/queue'] });
      toast({ title: 'Kuyruk temizlendi' });
    },
    onError: (err: any) => {
      toast({
        title: 'Hata',
        description: err?.message || 'Kuyruk temizlenemedi',
        variant: 'destructive',
      });
    },
  });

  const StatCard = ({
    icon: Icon,
    label,
    value,
    color,
  }: {
    icon: any;
    label: string;
    value: number | string;
    color: string;
  }) => (
    <Card className="border-0 bg-white/80 backdrop-blur-xl shadow-lg">
      <CardContent className="p-6">
        <div className="flex items-center gap-4">
          <div className={`p-3 rounded-xl ${color}`}>
            <Icon className="h-6 w-6 text-white" />
          </div>
          <div>
            <p className="text-2xl font-bold text-slate-900">{value}</p>
            <p className="text-sm text-slate-500">{label}</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="space-y-6"
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-gradient-to-br from-amber-500 to-orange-600 rounded-xl shadow-lg shadow-amber-500/20">
            <Inbox className="h-6 w-6 text-white" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-900">E-posta Kuyruğu</h2>
            <p className="text-sm text-slate-500">Sıradaki e-postaların durumu</p>
          </div>
        </div>
        <Button
          variant="destructive"
          size="sm"
          onClick={() => {
            if (confirm('Redis kuyruğunu temizlemek istediğinize emin misiniz?')) {
              flushMutation.mutate();
            }
          }}
          disabled={flushMutation.isPending}
          className="gap-2"
        >
          <Trash2 className="h-4 w-4" />
          Kuyruğu Temizle
        </Button>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="h-24 bg-slate-100 rounded-xl animate-pulse" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          <StatCard icon={Database} label="Toplam" value={stats?.total ?? 0} color="bg-slate-600" />
          <StatCard
            icon={RefreshCw}
            label="Bekleyen"
            value={stats?.pending ?? 0}
            color="bg-blue-600"
          />
          <StatCard
            icon={HardDrive}
            label="İşleniyor"
            value={stats?.processing ?? 0}
            color="bg-amber-600"
          />
          <StatCard
            icon={CheckCircle}
            label="Tamamlanan"
            value={stats?.completed ?? 0}
            color="bg-emerald-600"
          />
          <StatCard
            icon={AlertTriangle}
            label="Başarısız"
            value={stats?.failed ?? 0}
            color="bg-red-600"
          />
        </div>
      )}

      {redisStats && (
        <Card className="border-0 bg-white/80 backdrop-blur-xl shadow-lg">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <HardDrive className="h-5 w-5 text-slate-500" />
              Redis Kuyruk Detayları
            </CardTitle>
          </CardHeader>
          <CardContent>
            <pre className="text-sm text-slate-600 bg-slate-50 p-4 rounded-lg overflow-auto max-h-64">
              {JSON.stringify(redisStats, null, 2)}
            </pre>
          </CardContent>
        </Card>
      )}
    </motion.div>
  );
}
