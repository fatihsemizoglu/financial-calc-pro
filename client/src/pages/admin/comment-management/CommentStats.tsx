import { motion } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { MessageSquare, Clock, CheckCircle2 } from "lucide-react";

interface CommentStatsProps {
  totalComments: number;
  pendingCount: number;
  approvedCount: number;
}

export function CommentStats({ totalComments, pendingCount, approvedCount }: CommentStatsProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.1 }}
      className="grid gap-6 sm:grid-cols-1 md:grid-cols-3"
    >
      <motion.div whileHover={{ y: -5 }} transition={{ type: "spring", stiffness: 300 }}>
        <Card className="relative overflow-hidden border-0 bg-gradient-to-br from-orange-500 to-amber-600 text-white shadow-lg shadow-orange-500/20">
          <div className="absolute -top-8 -right-8 w-32 h-32 bg-white/10 rounded-full blur-2xl"></div>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-orange-100 text-sm font-medium">Toplam Yorum</p>
                <p className="text-4xl font-bold mt-2">{totalComments}</p>
                <p className="text-orange-200 text-xs mt-1">Tüm yorumlar</p>
              </div>
              <div className="p-4 bg-white/20 rounded-2xl">
                <MessageSquare className="h-8 w-8" />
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
                <p className="text-yellow-100 text-sm font-medium">Onay Bekleyen</p>
                <p className="text-4xl font-bold mt-2">{pendingCount}</p>
                <p className="text-yellow-200 text-xs mt-1">Moderasyon gerekli</p>
              </div>
              <div className="p-4 bg-white/20 rounded-2xl">
                <Clock className="h-8 w-8" />
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      <motion.div whileHover={{ y: -5 }} transition={{ type: "spring", stiffness: 300 }}>
        <Card className="relative overflow-hidden border-0 bg-gradient-to-br from-green-500 to-emerald-600 text-white shadow-lg shadow-green-500/20">
          <div className="absolute -top-8 -right-8 w-32 h-32 bg-white/10 rounded-full blur-2xl"></div>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-green-100 text-sm font-medium">Onaylanmış</p>
                <p className="text-4xl font-bold mt-2">{approvedCount}</p>
                <p className="text-green-200 text-xs mt-1">Yayınlanan yorumlar</p>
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
