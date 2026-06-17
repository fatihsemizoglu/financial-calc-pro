import { LucideIcon } from 'lucide-react';
import { motion } from 'framer-motion';

interface StatCardProps {
  title: string;
  value: string | number;
  icon?: LucideIcon;
  trend?: {
    value: string;
    direction: 'up' | 'down' | 'neutral';
  };
  subtitle?: string;
  color?: 'violet' | 'blue' | 'green' | 'orange' | 'pink';
  className?: string;
}

/**
 * StatCard component for displaying statistics in admin dashboard
 *
 * @example
 * ```tsx
 * <StatCard
 *   title="Toplam Hesaplama"
 *   value={150}
 *   icon={Calculator}
 *   trend={{ value: "+12%", direction: "up" }}
 *   subtitle="Aktif hesaplama"
 *   color="violet"
 * />
 * ```
 */
export function StatCard({
  title,
  value,
  icon: Icon,
  trend,
  subtitle,
  color = 'violet',
  className = '',
}: StatCardProps) {
  const colorVariants = {
    violet: {
      gradient: 'from-violet-500 via-purple-500 to-indigo-600',
      bgLight: 'bg-violet-50',
      textLight: 'text-violet-100',
      border: 'border-violet-200',
    },
    blue: {
      gradient: 'from-blue-500 via-cyan-500 to-sky-600',
      bgLight: 'bg-blue-50',
      textLight: 'text-blue-100',
      border: 'border-blue-200',
    },
    green: {
      gradient: 'from-green-500 via-emerald-500 to-teal-600',
      bgLight: 'bg-green-50',
      textLight: 'text-green-100',
      border: 'border-green-200',
    },
    orange: {
      gradient: 'from-orange-500 via-amber-500 to-yellow-600',
      bgLight: 'bg-orange-50',
      textLight: 'text-orange-100',
      border: 'border-orange-200',
    },
    pink: {
      gradient: 'from-pink-500 via-rose-500 to-red-600',
      bgLight: 'bg-pink-50',
      textLight: 'text-pink-100',
      border: 'border-pink-200',
    },
  };

  const colors = colorVariants[color];

  return (
    <motion.div
      whileHover={{ y: -4, scale: 1.01 }}
      transition={{ type: 'spring', stiffness: 300, damping: 20 }}
      className={`relative overflow-hidden rounded-2xl bg-white/80 backdrop-blur-xl shadow-lg shadow-purple-500/5 border border-slate-100 ${className}`}
    >
      {/* Background gradient */}
      <div className={`absolute inset-0 bg-gradient-to-br ${colors.gradient} opacity-[0.03]`} />
      <div
        className={`absolute -top-12 -right-12 w-32 h-32 bg-gradient-to-br ${colors.gradient} opacity-10 rounded-full blur-2xl`}
      />

      <div className="relative p-6">
        <div className="flex items-center justify-between mb-4">
          {Icon && (
            <div className={`p-3 rounded-xl bg-gradient-to-br ${colors.gradient} shadow-lg`}>
              <Icon className="h-6 w-6 text-white" />
            </div>
          )}
          {trend && (
            <div
              className={`flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${
                trend.direction === 'up'
                  ? 'bg-green-100 text-green-700'
                  : trend.direction === 'down'
                    ? 'bg-red-100 text-red-700'
                    : 'bg-slate-100 text-slate-700'
              }`}
            >
              {trend.direction === 'up' && (
                <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M5 10l7-7m0 0l7 7m-7-7v18"
                  />
                </svg>
              )}
              {trend.direction === 'down' && (
                <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M19 14l-7 7m0 0l-7-7m7 7V3"
                  />
                </svg>
              )}
              {trend.value}
            </div>
          )}
        </div>

        <div>
          <p className="text-sm font-medium text-slate-500 mb-1">{title}</p>
          <p className="text-4xl font-bold bg-gradient-to-br from-slate-900 to-slate-700 bg-clip-text text-transparent">
            {value}
          </p>
          {subtitle && <p className={`text-xs mt-2 ${colors.textLight}`}>{subtitle}</p>}
        </div>
      </div>
    </motion.div>
  );
}
