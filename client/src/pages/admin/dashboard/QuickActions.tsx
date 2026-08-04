import { Link } from 'wouter';
import { motion } from 'framer-motion';
import { ChevronRight, Mail, MessageSquare, Users, Calculator, FileText } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

interface QuickAction {
  href: string;
  label: string;
  desc: string;
  icon: React.ComponentType<{ className?: string }>;
  color: string;
  badge: number | null;
  badgeColor?: string;
}

interface QuickActionsProps {
  quickActions: QuickAction[];
}

export function QuickActions({ quickActions }: QuickActionsProps) {
  const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
    Mail,
    MessageSquare,
    Users,
    Calculator,
    FileText,
  };

  const colorMap: Record<string, string> = {
    blue: 'from-blue-500 to-cyan-500',
    green: 'from-green-500 to-emerald-500',
    purple: 'from-violet-500 to-purple-500',
    indigo: 'from-indigo-500 to-blue-500',
    pink: 'from-pink-500 to-rose-500',
    emerald: 'from-emerald-500 to-teal-500',
    amber: 'from-amber-500 to-orange-500',
    rose: 'from-rose-500 to-pink-500',
    cyan: 'from-cyan-500 to-blue-500',
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.5, delay: 0.2 }}
      className="lg:col-span-7"
    >
      <Card className="h-full border-0 bg-white/80 backdrop-blur-xl shadow-xl shadow-purple-500/5 overflow-hidden">
        <CardContent className="p-3 sm:p-6">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3 xl:grid-cols-6">
            {quickActions.map((action) => {
              const Icon = iconMap[action.icon.name] || ChevronRight;
              return (
                <Link key={action.href} href={action.href}>
                  <motion.div
                    whileHover={{ x: 4, scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    className="group flex min-h-[72px] items-center gap-3 rounded-xl border border-slate-100 bg-slate-50/50 p-3 transition-all hover:border-purple-200 hover:bg-purple-50/30 sm:p-4"
                  >
                    <div
                      className={`p-2.5 rounded-lg bg-gradient-to-br ${colorMap[action.color] || 'from-gray-500 to-gray-600'} shadow-lg`}
                    >
                      <Icon className="h-5 w-5 text-white" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="font-semibold text-slate-900 text-sm">{action.label}</div>
                      <div className="text-xs text-slate-500">{action.desc}</div>
                    </div>
                    {action.badge !== null && action.badge > 0 && (
                      <Badge
                        variant={action.badgeColor === 'destructive' ? 'destructive' : 'secondary'}
                        className="animate-pulse text-xs"
                      >
                        {action.badge}
                      </Badge>
                    )}
                    <ChevronRight className="h-4 w-4 text-slate-400 group-hover:text-slate-600 group-hover:translate-x-1 transition-all" />
                  </motion.div>
                </Link>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
