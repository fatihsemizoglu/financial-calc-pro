import { motion } from "framer-motion";
import { Calculator } from "lucide-react";

export function LoginHeader() {
  return (
    <motion.div
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay: 0.1 }}
      className="mb-8"
    >
      <div className="flex items-center gap-3 mb-6">
        <motion.div 
          whileHover={{ rotate: 360 }}
          transition={{ duration: 0.5 }}
          className="p-3 bg-gradient-to-br from-violet-500 via-purple-500 to-indigo-600 rounded-2xl shadow-lg shadow-purple-500/30"
        >
          <Calculator className="h-8 w-8 text-white" />
        </motion.div>
        <div>
          <h1 className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-violet-600 via-purple-600 to-indigo-600 bg-clip-text text-transparent">
            FinancialCalcPro
          </h1>
          <p className="text-sm text-slate-500 mt-1">Yönetim Paneli</p>
        </div>
      </div>
      <h2 className="text-2xl font-semibold text-slate-900 mb-2">
        Hoş Geldiniz
      </h2>
      <p className="text-slate-600">
        Devam etmek için giriş yapın
      </p>
    </motion.div>
  );
}
