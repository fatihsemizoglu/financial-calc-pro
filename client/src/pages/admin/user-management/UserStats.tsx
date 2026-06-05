import { motion } from "framer-motion";
import { Users, UserCheck, UserX, Crown } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

interface UserStatsProps {
  stats: {
    total: number;
    active: number;
    inactive: number;
    admins: number;
  };
}

export function UserStats({ stats }: UserStatsProps) {
  const statItems = [
    {
      label: "Toplam Kullanıcı",
      value: stats.total,
      icon: Users,
      color: "from-purple-500 to-indigo-500",
      bgColor: "bg-purple-500",
      lightColor: "text-purple-600",
    },
    {
      label: "Aktif Kullanıcı",
      value: stats.active,
      icon: UserCheck,
      color: "from-green-500 to-emerald-500",
      bgColor: "bg-green-500",
      lightColor: "text-green-600",
    },
    {
      label: "Pasif Kullanıcı",
      value: stats.inactive,
      icon: UserX,
      color: "from-red-500 to-orange-500",
      bgColor: "bg-red-500",
      lightColor: "text-red-600",
    },
    {
      label: "Admin",
      value: stats.admins,
      icon: Crown,
      color: "from-amber-500 to-yellow-500",
      bgColor: "bg-amber-500",
      lightColor: "text-amber-600",
    },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.1 }}
      className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4"
    >
      {statItems.map((item, index) => {
        const Icon = item.icon;
        return (
          <motion.div
            key={item.label}
            whileHover={{ y: -4, scale: 1.02 }}
            transition={{ type: "spring", stiffness: 300, damping: 20 }}
          >
            <Card className="relative overflow-hidden border-0 bg-white/80 backdrop-blur-xl shadow-xl">
              <div className={`absolute inset-0 bg-gradient-to-br ${item.color} opacity-5`}></div>
              <div className={`absolute -top-8 -right-8 w-24 h-24 bg-gradient-to-br ${item.color} opacity-10 rounded-full blur-xl`}></div>
              <CardContent className="p-6 relative">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">
                      {item.label}
                    </p>
                    <p className="text-3xl font-bold mt-1 bg-gradient-to-br from-slate-900 to-slate-700 bg-clip-text text-transparent">
                      {item.value}
                    </p>
                  </div>
                  <div className={`p-3 rounded-xl bg-gradient-to-br ${item.color} shadow-lg`}>
                    <Icon className="h-6 w-6 text-white" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        );
      })}
    </motion.div>
  );
}
