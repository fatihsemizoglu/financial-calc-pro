import { motion } from 'framer-motion';
import {
  TrendingUp,
  TrendingDown,
  Calculator,
  FileText,
  MessageSquare,
  Mail,
  Users,
} from 'lucide-react';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Link } from 'wouter';

interface StatColor {
  name: string;
  color: string;
  bgColor: string;
  lightColor: string;
  accentColor: string;
}

interface StatCardsProps {
  statsData: {
    label: string;
    value: number;
    icon: React.ComponentType<{ className?: string }>;
    sub: string;
    color: StatColor;
    trend: string;
    trendUp: boolean;
    href?: string;
  }[];
}

export function StatCards({ statsData }: StatCardsProps) {
  const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
    Calculator,
    FileText,
    MessageSquare,
    Mail,
    Users,
  };

  const getHref = (label: string): string => {
    const hrefMap: Record<string, string> = {
      'Toplam Hesaplama': '/admin/hesaplamalar',
      'Blog Yazıları': '/admin/blog',
      Kullanıcılar: '/admin/kullanicilar',
      Mesajlar: '/admin/mesajlar',
      Yorumlar: '/admin/yorumlar',
    };
    return hrefMap[label] || '#';
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.1 }}
      className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 md:grid-cols-3 lg:grid-cols-5 lg:gap-6"
    >
      {statsData.map((stat) => {
        const Icon = iconMap[stat.label] || Calculator;
        const href = getHref(stat.label);

        return (
          <motion.div
            key={stat.label}
            whileHover={{ y: -8, scale: 1.02 }}
            transition={{ type: 'spring', stiffness: 300, damping: 20 }}
          >
            <Link href={href}>
              <Card className="relative overflow-hidden border border-slate-200 bg-white shadow-lg shadow-purple-500/10 cursor-pointer hover:shadow-xl hover:border-purple-200 transition-all duration-300">
                <div
                  className={`absolute inset-0 bg-gradient-to-br ${stat.color.color} opacity-5`}
                ></div>
                <div
                  className={`absolute -top-12 -right-12 w-32 h-32 bg-gradient-to-br ${stat.color.color} opacity-10 rounded-full blur-2xl`}
                ></div>

                <CardHeader className="relative flex flex-row items-center justify-between space-y-0 pb-2 sm:pb-3">
                  <div
                    className={`rounded-xl bg-gradient-to-br ${stat.color.color} p-2.5 shadow-lg shadow-purple-500/20 sm:p-3`}
                  >
                    <Icon className="h-5 w-5 text-white sm:h-6 sm:w-6" />
                  </div>
                  <div className="flex items-center gap-1">
                    {stat.trendUp ? (
                      <TrendingUp className="h-4 w-4 text-green-500" />
                    ) : (
                      <TrendingDown className="h-4 w-4 text-red-500" />
                    )}
                    <span
                      className={`text-sm font-semibold ${stat.trendUp ? 'text-green-600' : 'text-red-600'}`}
                    >
                      {stat.trend}
                    </span>
                  </div>
                </CardHeader>
                <CardContent className="relative">
                  <div className="mb-1 bg-gradient-to-br from-slate-900 to-slate-700 bg-clip-text text-3xl font-bold text-transparent sm:text-4xl">
                    {stat.value}
                  </div>
                  <p className="text-sm font-medium text-slate-600">{stat.label}</p>
                  <p className="text-xs mt-1 text-slate-500">{stat.sub}</p>
                </CardContent>
              </Card>
            </Link>
          </motion.div>
        );
      })}
    </motion.div>
  );
}
