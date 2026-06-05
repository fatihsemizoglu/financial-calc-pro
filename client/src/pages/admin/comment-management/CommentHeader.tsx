import { motion } from "framer-motion";
import { MessageSquare, Clock, CheckCircle2 } from "lucide-react";

interface CommentHeaderProps {
  pendingCount: number;
  approvedCount: number;
}

export function CommentHeader({ pendingCount, approvedCount }: CommentHeaderProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: "easeOut" }}
      className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-orange-900 via-amber-900 to-yellow-900 p-8 text-white"
    >
      <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGNpcmNsZSBjeD0iMzAiIGN5PSIzMCIgcj0iMiIgZmlsbD0icmdiYSgyNTUsMjU1LDI1NSwwLjA1KSIvPjwvc3ZnPg==')] opacity-50"></div>
      <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-gradient-to-br from-orange-500/30 to-transparent rounded-full blur-3xl animate-pulse"></div>
      <div className="absolute bottom-0 left-0 w-[300px] h-[300px] bg-gradient-to-tr from-amber-500/20 to-transparent rounded-full blur-3xl"></div>

      <div className="relative">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-center gap-5">
            <motion.div
              whileHover={{ rotate: 360 }}
              transition={{ duration: 0.5 }}
              className="p-4 bg-white/10 backdrop-blur-xl rounded-2xl border border-white/20"
            >
              <MessageSquare className="h-10 w-10 text-white" />
            </motion.div>
            <div>
              <h1 className="text-4xl font-bold bg-gradient-to-r from-white via-orange-200 to-amber-200 bg-clip-text text-transparent">
                Yorum Yönetimi
              </h1>
              <p className="text-orange-200/80 mt-1 text-lg">
                Blog yorumlarını onaylayın ve yönetin
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 px-4 py-2 bg-white/10 backdrop-blur-xl rounded-xl border border-white/20">
              <Clock className="h-4 w-4 text-yellow-400" />
              <span className="text-sm font-medium text-white/90">
                {pendingCount} Bekliyor
              </span>
            </div>
            <div className="flex items-center gap-2 px-4 py-2 bg-green-500/20 backdrop-blur-xl rounded-xl border border-green-500/30">
              <CheckCircle2 className="h-4 w-4 text-green-400" />
              <span className="text-sm font-medium text-white/90">
                {approvedCount} Onaylandı
              </span>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
