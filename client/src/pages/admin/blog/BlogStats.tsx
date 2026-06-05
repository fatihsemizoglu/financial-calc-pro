import { motion } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { FileText, CheckCircle2, Clock } from "lucide-react";

interface BlogStatsProps {
  totalCount: number;
  publishedCount: number;
  draftCount: number;
}

export function BlogStats({ totalCount, publishedCount, draftCount }: BlogStatsProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.1 }}
      className="grid gap-6 sm:grid-cols-1 md:grid-cols-3"
    >
      <motion.div whileHover={{ y: -5 }} transition={{ type: "spring", stiffness: 300 }}>
        <Card className="relative overflow-hidden border-0 bg-gradient-to-br from-blue-500 to-indigo-600 text-white shadow-lg shadow-blue-500/20">
          <div className="absolute -top-8 -right-8 w-32 h-32 bg-white/10 rounded-full blur-2xl"></div>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-blue-100 text-sm font-medium">Toplam Blog</p>
                <p className="text-4xl font-bold mt-2">{totalCount}</p>
                <p className="text-blue-200 text-xs mt-1">Yayınlanan içerik</p>
              </div>
              <div className="p-4 bg-white/20 rounded-2xl">
                <FileText className="h-8 w-8" />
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
                <p className="text-green-100 text-sm font-medium">Yayınlanan</p>
                <p className="text-4xl font-bold mt-2">{publishedCount}</p>
                <p className="text-green-200 text-xs mt-1">Aktif yazılar</p>
              </div>
              <div className="p-4 bg-white/20 rounded-2xl">
                <CheckCircle2 className="h-8 w-8" />
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      <motion.div whileHover={{ y: -5 }} transition={{ type: "spring", stiffness: 300 }}>
        <Card className="relative overflow-hidden border-0 bg-gradient-to-br from-amber-500 to-orange-600 text-white shadow-lg shadow-amber-500/20">
          <div className="absolute -top-8 -right-8 w-32 h-32 bg-white/10 rounded-full blur-2xl"></div>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-amber-100 text-sm font-medium">Taslaklar</p>
                <p className="text-4xl font-bold mt-2">{draftCount}</p>
                <p className="text-amber-200 text-xs mt-1">Bekleyen içerik</p>
              </div>
              <div className="p-4 bg-white/20 rounded-2xl">
                <Clock className="h-8 w-8" />
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </motion.div>
  );
}
