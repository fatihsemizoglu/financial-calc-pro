import { motion } from 'framer-motion';
import { Card, CardContent } from '@/components/ui/card';
import { TrendingUp, Eye, Users, MousePointer, Clock } from 'lucide-react';

interface TrafficStatsProps {
  totalViews: number;
  totalVisitors: number;
  avgViewsPerDay: number;
  avgVisitorsPerDay: number;
}

export function TrafficStats({
  totalViews,
  totalVisitors,
  avgViewsPerDay,
  avgVisitorsPerDay,
}: TrafficStatsProps) {
  const stats = [
    {
      title: 'Toplam Sayfa Görüntüleme',
      value: totalViews,
      avg: avgViewsPerDay,
      icon: Eye,
      color: 'blue',
      gradient: 'from-blue-500 to-indigo-600',
    },
    {
      title: 'Tekil Ziyaretçi',
      value: totalVisitors,
      avg: avgVisitorsPerDay,
      icon: Users,
      color: 'emerald',
      gradient: 'from-emerald-500 to-teal-600',
    },
    {
      title: 'Tıklama Oranı',
      value: `${((totalVisitors / totalViews) * 100).toFixed(1)}%`,
      sub: 'CTR',
      icon: MousePointer,
      color: 'violet',
      gradient: 'from-violet-500 to-purple-600',
    },
    {
      title: 'Ortalama Oturum',
      value: '2:45',
      sub: 'Süre',
      icon: Clock,
      color: 'amber',
      gradient: 'from-amber-500 to-orange-600',
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {stats.map((stat, index) => {
        const Icon = stat.icon;
        return (
          <motion.div
            key={stat.title}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 * (index + 1) }}
          >
            <Card
              className={`relative overflow-hidden border-0 bg-gradient-to-br ${stat.gradient} text-white shadow-lg ${stat.color === 'blue' ? 'shadow-blue-500/20' : stat.color === 'emerald' ? 'shadow-emerald-500/20' : stat.color === 'violet' ? 'shadow-violet-500/20' : 'shadow-amber-500/20'}`}
            >
              <div className="absolute -top-8 -right-8 w-32 h-32 bg-white/10 rounded-full blur-2xl"></div>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p
                      className={`${stat.color === 'blue' ? 'text-blue-100' : stat.color === 'emerald' ? 'text-emerald-100' : stat.color === 'violet' ? 'text-violet-100' : 'text-amber-100'} text-sm font-medium`}
                    >
                      {stat.title}
                    </p>
                    <p className="text-4xl font-bold mt-2">{stat.value}</p>
                    <p
                      className={`${stat.color === 'blue' ? 'text-blue-200' : stat.color === 'emerald' ? 'text-emerald-200' : stat.color === 'violet' ? 'text-violet-200' : 'text-amber-200'} text-xs mt-1`}
                    >
                      {stat.avg ? `Son 30 gün` : stat.sub}
                    </p>
                  </div>
                  <div className="p-3 bg-white/20 rounded-xl">
                    <Icon className="h-8 w-8" />
                  </div>
                </div>
                {stat.avg && (
                  <div className="mt-4 flex items-center gap-2">
                    <TrendingUp className="h-4 w-4 text-green-300" />
                    <span
                      className={`text-sm ${stat.color === 'blue' ? 'text-blue-100' : stat.color === 'emerald' ? 'text-emerald-100' : 'text-white'}`}
                    >
                      Ortalama {stat.avg.toLocaleString()} / gün
                    </span>
                  </div>
                )}
                {!stat.avg && (
                  <div className="mt-4 flex items-center gap-2">
                    <span
                      className={`text-sm ${stat.color === 'violet' ? 'text-violet-100' : 'text-amber-100'}`}
                    >
                      Dakika:saniye
                    </span>
                  </div>
                )}
              </CardContent>
            </Card>
          </motion.div>
        );
      })}
    </div>
  );
}
