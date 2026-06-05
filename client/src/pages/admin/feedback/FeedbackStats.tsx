import { motion } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { Mail, Circle, AlertCircle, CheckCircle2 } from "lucide-react";

interface FeedbackStatsProps {
  totalCount: number;
  unreadCount: number;
  bugCount: number;
  suggestionCount: number;
}

export function FeedbackStats({
  totalCount,
  unreadCount,
  bugCount,
  suggestionCount,
}: FeedbackStatsProps) {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.1 }}
      className="grid gap-6 sm:grid-cols-1 md:grid-cols-4"
    >
      <motion.div whileHover={{ y: -5 }} transition={{ type: "spring", stiffness: 300 }}>
        <Card className="relative overflow-hidden border-0 bg-gradient-to-br from-cyan-500 to-blue-600 text-white shadow-lg shadow-cyan-500/20">
          <div className="absolute -top-8 -right-8 w-32 h-32 bg-white/10 rounded-full blur-2xl"></div>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-cyan-100 text-sm font-medium">Toplam Mesaj</p>
                <p className="text-4xl font-bold mt-2">{totalCount}</p>
                <p className="text-cyan-200 text-xs mt-1">Tüm geri bildirimler</p>
              </div>
              <div className="p-4 bg-white/20 rounded-2xl">
                <Mail className="h-8 w-8" />
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      <motion.div whileHover={{ y: -5 }} transition={{ type: "spring", stiffness: 300 }}>
        <Card className="relative overflow-hidden border-0 bg-gradient-to-br from-yellow-500 to-orange-600 text-white shadow-lg shadow-yellow-500/20">
          <div className="absolute -top-8 -right-8 w-32 h-32 bg-white/10 rounded-full blur-2xl"></div>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-yellow-100 text-sm font-medium">Okunmamış</p>
                <p className="text-4xl font-bold mt-2">{unreadCount}</p>
                <p className="text-yellow-200 text-xs mt-1">Yanıt bekleyen</p>
              </div>
              <div className="p-4 bg-white/20 rounded-2xl">
                <Circle className="h-8 w-8" />
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      <motion.div whileHover={{ y: -5 }} transition={{ type: "spring", stiffness: 300 }}>
        <Card className="relative overflow-hidden border-0 bg-gradient-to-br from-red-500 to-rose-600 text-white shadow-lg shadow-red-500/20">
          <div className="absolute -top-8 -right-8 w-32 h-32 bg-white/10 rounded-full blur-2xl"></div>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-red-100 text-sm font-medium">Hata Raporları</p>
                <p className="text-4xl font-bold mt-2">{bugCount}</p>
                <p className="text-red-200 text-xs mt-1">Çözülmesi gereken</p>
              </div>
              <div className="p-4 bg-white/20 rounded-2xl">
                <AlertCircle className="h-8 w-8" />
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      <motion.div whileHover={{ y: -5 }} transition={{ type: "spring", stiffness: 300 }}>
        <Card className="relative overflow-hidden border-0 bg-gradient-to-br from-purple-500 to-violet-600 text-white shadow-lg shadow-purple-500/20">
          <div className="absolute -top-8 -right-8 w-32 h-32 bg-white/10 rounded-full blur-2xl"></div>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-purple-100 text-sm font-medium">Öneriler</p>
                <p className="text-4xl font-bold mt-2">{suggestionCount}</p>
                <p className="text-purple-200 text-xs mt-1">Değerlendirilecek</p>
              </div>
              <div className="p-4 bg-white/20 rounded-2xl">
                <CheckCircle2 className="h-8 w-8" />
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </motion.div>
  );
}
