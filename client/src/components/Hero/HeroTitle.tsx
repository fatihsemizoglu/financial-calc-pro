import { motion } from 'framer-motion';
import { Calculator, Percent, BarChart3, DollarSign, Coins } from 'lucide-react';

export function HeroTitle() {
  const title = 'Finansal Hesaplamalar Artık Çok Kolay!';
  const subtitle = 'Profesyonel finansal hesaplama araçları ile doğru ve hızlı sonuçlar alın';

  const words = title.split(' ');

  return (
    <div className="relative z-10 text-center mb-8">
      {/* Floating Calculator Icons */}
      <div className="absolute -top-8 left-1/2 -translate-x-1/2 flex items-center justify-center gap-4 mb-4">
        <motion.div
          initial={{ opacity: 0, scale: 0, rotate: -180 }}
          animate={{ opacity: 1, scale: 1, rotate: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="relative"
        >
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-blue-400 to-indigo-500 flex items-center justify-center shadow-lg shadow-blue-500/30">
            <Calculator className="h-7 w-7 text-white" />
          </div>
          <motion.div
            className="absolute -top-1 -right-1 w-4 h-4 bg-gradient-to-br from-cyan-400 to-sky-500 rounded-full flex items-center justify-center"
            animate={{ scale: [1, 1.2, 1] }}
            transition={{ duration: 2, repeat: Infinity }}
          >
            <Percent className="h-2.5 w-2.5 text-white" />
          </motion.div>
        </motion.div>
      </div>

      {/* Main Title */}
      <motion.h1
        className="text-4xl md:text-6xl lg:text-7xl font-black mb-4 leading-tight px-4"
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
      >
        {words.map((word, i) => (
          <motion.span
            key={i}
            className="inline-block mr-3 lg:mr-4 bg-gradient-to-r from-blue-500 via-cyan-400 to-purple-500 bg-clip-text text-transparent drop-shadow-lg"
            initial={{ opacity: 0, filter: 'blur(10px)' }}
            animate={{ opacity: 1, filter: 'blur(0px)' }}
            transition={{ duration: 0.5, delay: i * 0.08 }}
            style={{ willChange: 'opacity, filter' }}
          >
            {word}
          </motion.span>
        ))}
      </motion.h1>

      {/* Subtitle */}
      <motion.p
        className="text-lg md:text-xl text-slate-300 max-w-3xl mx-auto leading-relaxed px-4 mt-4"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.6 }}
      >
        {subtitle}
      </motion.p>

      {/* Animated Stats Bar */}
      <motion.div
        className="flex items-center justify-center gap-6 mt-5"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.9 }}
      >
        {[
          { icon: DollarSign, label: 'Kredi', color: 'from-blue-400 to-indigo-500' },
          { icon: Percent, label: 'Faiz', color: 'from-violet-400 to-purple-500' },
          { icon: BarChart3, label: 'Yatırım', color: 'from-cyan-400 to-sky-500' },
          { icon: Coins, label: 'Döviz', color: 'from-sky-400 to-blue-500' },
        ].map((item, index) => (
          <motion.div
            key={index}
            className="flex flex-col items-center gap-1"
            initial={{ opacity: 0, scale: 0 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.4, delay: 1 + index * 0.1 }}
            whileHover={{ scale: 1.1, y: -3 }}
          >
            <div
              className={`w-10 h-10 rounded-lg bg-gradient-to-br ${item.color} flex items-center justify-center shadow-md`}
            >
              <item.icon className="h-5 w-5 text-white" />
            </div>
            <span className="text-xs text-slate-400 font-medium">{item.label}</span>
          </motion.div>
        ))}
      </motion.div>

      {/* Gradient Line */}
      <motion.div
        className="w-24 h-1 mx-auto mt-5 rounded-full bg-gradient-to-r from-blue-500 via-cyan-500 to-sky-500 shadow-lg shadow-blue-500/30"
        initial={{ width: 0, opacity: 0 }}
        animate={{ width: 96, opacity: 1 }}
        transition={{ duration: 0.8, delay: 1.2 }}
      />
    </div>
  );
}
