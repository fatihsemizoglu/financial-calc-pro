import { motion } from 'framer-motion';
import { TrendingUp, Sparkles, CheckCircle2, EyeOff, type LucideIcon } from 'lucide-react';
import { Card, CardContent, CardHeader } from '@/components/ui/card';

interface StoriesStatsProps {
  totalCount: number;
  activeCount: number;
  inactiveCount: number;
}

const iconMap: Record<string, LucideIcon> = {
  Toplam: Sparkles,
  Aktif: CheckCircle2,
  Pasif: EyeOff,
};

export function StoriesStats({ totalCount, activeCount, inactiveCount }: StoriesStatsProps) {
  const statsData = [
    {
      label: 'Toplam',
      value: totalCount,
      sub: 'Tüm kayıtlar',
      color: 'from-rose-500 via-pink-500 to-fuchsia-600',
      icon: 'Toplam',
      trend: totalCount > 0 ? '+100%' : '0%',
      trendUp: true,
    },
    {
      label: 'Aktif',
      value: activeCount,
      sub: 'Anasayfada görünür',
      color: 'from-emerald-500 via-green-500 to-teal-600',
      icon: 'Aktif',
      trend: totalCount > 0 ? `${Math.round((activeCount / totalCount) * 100)}%` : '0%',
      trendUp: activeCount > 0,
    },
    {
      label: 'Pasif',
      value: inactiveCount,
      sub: 'Gizli hikayeler',
      color: 'from-slate-500 via-gray-500 to-slate-700',
      icon: 'Pasif',
      trend: totalCount > 0 ? `${Math.round((inactiveCount / totalCount) * 100)}%` : '0%',
      trendUp: false,
    },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.1 }}
      className="grid gap-6 sm:grid-cols-2 md:grid-cols-3"
    >
      {statsData.map((stat) => {
        const Icon = iconMap[stat.icon] || Sparkles;
        return (
          <motion.div
            key={stat.label}
            whileHover={{ y: -8, scale: 1.02 }}
            transition={{ type: 'spring', stiffness: 300, damping: 20 }}
          >
            <Card className="relative overflow-hidden border border-slate-200 bg-white shadow-lg shadow-purple-500/10 cursor-default hover:shadow-xl hover:border-purple-200 transition-all duration-300">
              <div className={`absolute inset-0 bg-gradient-to-br ${stat.color} opacity-5`}></div>
              <div
                className={`absolute -top-12 -right-12 w-32 h-32 bg-gradient-to-br ${stat.color} opacity-10 rounded-full blur-2xl`}
              ></div>

              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3 relative">
                <div
                  className={`p-3 rounded-xl bg-gradient-to-br ${stat.color} shadow-lg shadow-purple-500/20`}
                >
                  <Icon className="h-6 w-6 text-white" />
                </div>
                <div className="flex items-center gap-1">
                  <TrendingUp
                    className={`h-4 w-4 ${stat.trendUp ? 'text-green-500' : 'text-slate-400'}`}
                  />
                  <span
                    className={`text-sm font-semibold ${stat.trendUp ? 'text-green-600' : 'text-slate-500'}`}
                  >
                    {stat.trend}
                  </span>
                </div>
              </CardHeader>
              <CardContent className="relative">
                <div className="text-4xl font-bold bg-gradient-to-br from-slate-900 to-slate-700 bg-clip-text text-transparent mb-1">
                  {stat.value}
                </div>
                <p className="text-sm font-medium text-slate-600">{stat.label}</p>
                <p className="text-xs mt-1 text-slate-500">{stat.sub}</p>
              </CardContent>
            </Card>
          </motion.div>
        );
      })}
    </motion.div>
  );
}
