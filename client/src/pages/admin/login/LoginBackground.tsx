import { motion } from "framer-motion";
import { Calculator, TrendingUp, BarChart3, PieChart as PieChartIcon } from "lucide-react";

export function LoginBackground() {
  return (
    <div className="hidden lg:flex w-1/2 bg-gradient-to-br from-violet-900 via-purple-900 to-indigo-950 relative overflow-hidden items-center justify-center">
      {/* Arka Plan Gradyanları ve Animasyonlar */}
      <div className="absolute inset-0 overflow-hidden">
        {/* Büyük mor daire - üst sağ */}
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1 }}
          className="absolute -top-40 -right-40 w-[500px] h-[500px] bg-gradient-to-br from-violet-500/30 to-purple-400/20 rounded-full blur-3xl"
        >
          <motion.div
            animate={{ scale: [1, 1.2, 1] }}
            transition={{ duration: 4, repeat: Infinity }}
            className="absolute inset-0 bg-gradient-to-br from-violet-400/20 to-purple-300/10 rounded-full"
          />
        </motion.div>
        
        {/* Sol taraf mavi daire */}
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1, delay: 0.2 }}
          className="absolute top-1/3 -left-32 w-[400px] h-[400px] bg-gradient-to-tr from-indigo-500/30 to-blue-400/20 rounded-full blur-3xl"
        >
          <motion.div
            animate={{ scale: [1, 1.3, 1] }}
            transition={{ duration: 5, repeat: Infinity, delay: 1 }}
            className="absolute inset-0 bg-gradient-to-br from-indigo-400/20 to-blue-300/10 rounded-full"
          />
        </motion.div>

        {/* Alt gradient overlay */}
        <div className="absolute bottom-0 left-0 right-0 h-1/2 bg-gradient-to-t from-violet-950/80 via-purple-900/50 to-transparent"></div>
        
        {/* Floating Icons */}
        <motion.div
          initial={{ opacity: 0, y: 100 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.5 }}
          className="absolute top-20 right-20"
        >
          <motion.div
            animate={{ y: [0, -15, 0] }}
            transition={{ duration: 3, repeat: Infinity }}
            className="p-4 bg-white/10 backdrop-blur-sm rounded-2xl border border-white/20"
          >
            <TrendingUp className="h-8 w-8 text-violet-300" />
          </motion.div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 100 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.7 }}
          className="absolute bottom-40 left-20"
        >
          <motion.div
            animate={{ y: [0, -10, 0] }}
            transition={{ duration: 2.5, repeat: Infinity, delay: 0.5 }}
            className="p-4 bg-white/10 backdrop-blur-sm rounded-2xl border border-white/20"
          >
            <BarChart3 className="h-8 w-8 text-purple-300" />
          </motion.div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 100 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.9 }}
          className="absolute top-1/2 left-16"
        >
          <motion.div
            animate={{ y: [0, -12, 0] }}
            transition={{ duration: 3.5, repeat: Infinity }}
            className="p-4 bg-white/10 backdrop-blur-sm rounded-2xl border border-white/20"
          >
            <PieChartIcon className="h-8 w-8 text-indigo-300" />
          </motion.div>
        </motion.div>
      </div>

      {/* İçerik */}
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.8, delay: 0.3 }}
        className="relative z-10 text-center px-8"
      >
        {/* Ana hesaplama ikonu */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.5 }}
          whileHover={{ scale: 1.05, rotate: 5 }}
          className="w-32 h-32 mx-auto mb-8 rounded-3xl bg-gradient-to-br from-white/20 to-white/5 backdrop-blur-sm flex items-center justify-center border border-white/30 shadow-2xl"
        >
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
            className="absolute inset-0 rounded-3xl border border-white/10"
          />
          <Calculator className="h-16 w-16 text-white drop-shadow-lg" />
        </motion.div>
        
        {/* Başlık */}
        <motion.h2
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.7 }}
          className="text-4xl font-bold bg-gradient-to-r from-blue-400 via-cyan-400 to-purple-400 bg-clip-text text-transparent mb-4"
        >
          Finansal Hesaplamalar
        </motion.h2>
        
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.8 }}
          className="text-xl text-violet-200 mb-8 max-w-md mx-auto"
        >
          Tüm hesaplama araçlarınızı tek bir panelden yönetin
        </motion.p>
        
        {/* Dekoratif İstatistik Kartları */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 1 }}
          className="flex gap-4 justify-center flex-wrap"
        >
          {[
            { icon: "100+", label: "Hesaplama" },
            { icon: "50+", label: "Blog Yazısı" },
            { icon: "10+", label: "Kategori" },
          ].map((item, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.4, delay: 1 + index * 0.1 }}
              whileHover={{ scale: 1.05, y: -5 }}
              className="px-6 py-3 bg-white/10 backdrop-blur-sm rounded-xl border border-white/20 hover:bg-white/20 transition-all"
            >
              <div className="text-2xl font-bold text-white">{item.icon}</div>
              <div className="text-sm text-violet-200">{item.label}</div>
            </motion.div>
          ))}
        </motion.div>
      </motion.div>
      
      {/* Bottom branding */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.6, delay: 1.5 }}
        className="absolute bottom-8 left-1/2 -translate-x-1/2 text-center"
      >
        <p className="text-sm text-violet-300/60">© 2026 FinancialCalcPro. Tüm hakları saklıdır.</p>
      </motion.div>
    </div>
  );
}
