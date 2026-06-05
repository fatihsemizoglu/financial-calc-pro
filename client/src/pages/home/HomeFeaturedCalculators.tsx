import { Link } from "wouter";
import { motion, useScroll, useTransform } from "framer-motion";
import { TrendingUp, ArrowRight, Flame, Zap, Calculator, Percent, Wallet, CreditCard, BarChart3, Sparkles, CalculatorIcon, PercentCircle, Wallet2, PiggyBankIcon, TrendingUpIcon, LandmarkIcon, Hash, Coins, Trophy } from "lucide-react";
import { useRef } from "react";
import type { CalculationData } from "@/lib/api";
import { getCategoryColor } from "@/lib/categoryColors";

interface HomeFeaturedCalculatorsProps {
  popularCalculations?: CalculationData[];
  latestCalculations?: CalculationData[];
}

const iconMap: Record<string, React.ElementType> = {
  'faiz': Percent,
  'kredi': CreditCard,
  'yatırım': TrendingUp,
  'tasarruf': Wallet,
  'borsa': BarChart3,
  'default': Calculator,
};

function getIconForCalculation(calc: CalculationData): React.ElementType {
  const title = calc.title?.toLowerCase() || '';
  for (const [key, icon] of Object.entries(iconMap)) {
    if (title.includes(key)) return icon;
  }
  return Calculator;
}

// Animated card matching Latest Calculations style
function FeaturedCard({ calc, index }: { calc: CalculationData; index: number }) {
  const Icon = getIconForCalculation(calc);
  const categoryColor = getCategoryColor(calc.category || '');
  const displayNumber = (index + 1).toString().padStart(2, '0');

  return (
    <Link href={`/hesaplama/${calc.slug}`}>
      <motion.div
        initial={{ opacity: 0, x: -20 }}
        whileInView={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.5, delay: index * 0.08 }}
        viewport={{ once: true }}
        whileHover={{ 
          scale: 1.03,
          y: -6,
          transition: { duration: 0.3 }
        }}
        className="group relative cursor-pointer"
      >
        {/* Outer glow on hover */}
        <div className="absolute -inset-0.5 bg-gradient-to-r from-violet-500 via-purple-500 to-fuchsia-500 rounded-2xl opacity-0 group-hover:opacity-30 blur-lg transition-opacity duration-500" />

        {/* Main card */}
        <div className="relative bg-white/60 backdrop-blur-xl rounded-2xl border border-white/50 shadow-lg hover:shadow-2xl transition-all duration-500 overflow-hidden">
          {/* Left gradient bar */}
          <div className={`absolute left-0 top-0 bottom-0 w-1.5 bg-gradient-to-b ${categoryColor}`} />

          <div className="flex items-center gap-3 sm:gap-5 p-3 sm:p-5">
            {/* Number badge with 3D effect */}
            <motion.div
              whileHover={{ rotateY: 180 }}
              transition={{ duration: 0.6 }}
              className="relative flex-shrink-0"
              style={{ perspective: 1000 }}
            >
              <div className="relative w-10 h-10 sm:w-14 sm:h-14 flex items-center justify-center bg-gradient-to-br from-violet-600 via-purple-600 to-fuchsia-600 rounded-xl shadow-xl overflow-hidden">
                {/* Inner highlight */}
                <div className="absolute inset-0 bg-gradient-to-br from-white/30 to-transparent" />
                <span className="text-white font-black text-sm sm:text-xl relative z-10">{displayNumber}</span>
              </div>
              {/* Bottom shadow */}
              <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-8 sm:w-12 h-1.5 sm:h-2 bg-violet-600/40 rounded-full blur-md" />
            </motion.div>

            {/* Icon with pulse effect */}
            <div className="relative flex-shrink-0">
              <motion.div
                animate={{ scale: [1, 1.1, 1] }}
                transition={{ duration: 2, repeat: Infinity, delay: index * 0.2 }}
                className={`relative w-10 h-10 sm:w-12 sm:h-12 flex items-center justify-center rounded-xl bg-gradient-to-br ${categoryColor} shadow-lg overflow-hidden`}
              >
                <div className="absolute inset-0 bg-gradient-to-br from-white/20 to-transparent" />
                <Icon className="w-5 h-5 sm:w-6 sm:h-6 text-white relative z-10" />
              </motion.div>
              {/* Pulsing ring */}
              <motion.div
                animate={{ scale: [1, 1.3, 1], opacity: [0.5, 0, 0.5] }}
                transition={{ duration: 2, repeat: Infinity }}
                className={`absolute inset-0 rounded-xl bg-gradient-to-br ${categoryColor}`}
              />
            </div>

            {/* Content */}
            <div className="flex-grow min-w-0">
              <h3 className="text-sm sm:text-base font-bold text-slate-900 group-hover:text-violet-600 transition-colors mb-1 line-clamp-2 sm:line-clamp-1 leading-snug">
                {calc.title}
              </h3>
              <div className="flex items-center gap-2">
                <span className={`inline-block px-2 py-0.5 sm:px-3 sm:py-1 rounded-full text-[10px] sm:text-xs font-semibold bg-gradient-to-r ${categoryColor} text-white shadow-md`}>
                  {calc.category || 'Hesaplama'}
                </span>
              </div>
            </div>

            {/* Popular badge - hidden on mobile */}
            <div className="flex-shrink-0 hidden sm:block">
              <motion.div
                animate={{ y: [0, -3, 0] }}
                transition={{ duration: 2, repeat: Infinity }}
                className="flex items-center gap-1.5 px-3 py-2 bg-gradient-to-r from-violet-600 to-purple-600 rounded-xl shadow-lg shadow-violet-500/30"
              >
                <Flame className="h-3.5 w-3.5 text-white fill-white" />
                <span className="text-xs font-bold text-white">Popüler</span>
              </motion.div>
            </div>

            {/* Arrow with animation */}
            <motion.div
              className="flex-shrink-0 relative flex items-center justify-center w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-slate-100/50 group-hover:bg-gradient-to-r group-hover:from-violet-500 group-hover:to-purple-500 transition-all duration-500"
              whileHover={{ scale: 1.2 }}
            >
              <ArrowRight className="w-4 h-4 sm:w-5 sm:h-5 text-slate-400 group-hover:text-white transition-all group-hover:translate-x-1" />
            </motion.div>
          </div>
        </div>
      </motion.div>
    </Link>
  );
}

// Animated mesh background
function MeshBackground() {
  return (
    <div className="absolute inset-0 overflow-hidden">
      <motion.div
        animate={{
          scale: [1, 1.2, 1],
          rotate: [0, 90, 0],
        }}
        transition={{ duration: 30, repeat: Infinity, ease: "linear" }}
        className="absolute top-0 left-1/4 w-[600px] h-[600px] bg-gradient-to-r from-violet-400/20 to-fuchsia-400/20 rounded-full blur-[120px]"
      />
      <motion.div
        animate={{
          scale: [1.2, 1, 1.2],
          rotate: [90, 0, 90],
        }}
        transition={{ duration: 25, repeat: Infinity, ease: "linear" }}
        className="absolute bottom-0 right-1/4 w-[500px] h-[500px] bg-gradient-to-r from-purple-400/20 to-pink-400/20 rounded-full blur-[100px]"
      />
    </div>
  );
}

export function HomeFeaturedCalculators({ popularCalculations, latestCalculations }: HomeFeaturedCalculatorsProps) {
  const displayCalculations = (popularCalculations && popularCalculations.length > 0)
    ? popularCalculations
    : (latestCalculations ? latestCalculations.slice(0, 6) : []);

  const containerRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: containerRef, offset: ["start end", "end start"] });
  const opacity = useTransform(scrollYProgress, [0, 0.5], [1, 0.8]);

  if (displayCalculations.length === 0) return null;

  return (
    <section ref={containerRef} className="relative py-24 overflow-hidden bg-gradient-to-br from-slate-50 via-violet-50/30 to-fuchsia-50/50">
      {/* Animated background */}
      <motion.div style={{ opacity }} className="absolute inset-0">
        <MeshBackground />
        
        {/* Grid pattern */}
        <div className="absolute inset-0 bg-[linear-gradient(rgba(139,130,246,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(139,130,246,0.03)_1px,transparent_1px)] bg-[size:60px_60px]" />

        {/* Floating particles */}
        {Array.from({ length: 20 }).map((_, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 0 }}
            animate={{
              opacity: [0, 0.5, 0],
              y: [0, -80],
              x: [0, Math.random() * 40 - 20],
            }}
            transition={{
              duration: Math.random() * 15 + 10,
              repeat: Infinity,
              delay: Math.random() * 5,
              ease: "easeInOut",
            }}
            className="absolute rounded-full bg-gradient-to-r from-violet-400 to-fuchsia-400"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              width: Math.random() * 3 + 2,
              height: Math.random() * 3 + 2,
            }}
          />
        ))}
      </motion.div>

      <div className="relative container mx-auto px-6">
        <div className="max-w-7xl mx-auto">
          {/* Header with advanced design */}
          <motion.div
            className="text-center mb-16"
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
          >
            {/* Badge with glow */}
            <div className="relative inline-block mb-6">
              <motion.div
                animate={{ scale: [1, 1.4, 1], opacity: [0.6, 0, 0.6] }}
                transition={{ duration: 2, repeat: Infinity }}
                className="absolute inset-0 bg-gradient-to-r from-violet-500 to-fuchsia-500 rounded-full blur-xl"
              />
              <motion.div
                initial={{ opacity: 0, scale: 0.5 }}
                whileInView={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.6, delay: 0.2 }}
                viewport={{ once: true }}
                className="relative inline-flex items-center gap-3 px-6 py-3 bg-white/80 backdrop-blur-xl border border-violet-200/50 rounded-2xl shadow-2xl"
              >
                <motion.div
                  animate={{ rotate: 360, scale: [1, 1.2, 1] }}
                  transition={{ 
                    rotate: { duration: 4, repeat: Infinity, ease: "linear" },
                    scale: { duration: 1.5, repeat: Infinity }
                  }}
                >
                  <Trophy className="w-5 h-5 text-violet-600" />
                </motion.div>
                <span className="text-violet-700 font-bold text-sm tracking-wide">
                  🔥 En Çok Kullanılanlar
                </span>
              </motion.div>
            </div>

            {/* Title with animated gradient */}
            <motion.h2
              className="text-5xl md:text-6xl lg:text-7xl font-black mb-6"
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              transition={{ duration: 0.8, delay: 0.3 }}
              viewport={{ once: true }}
            >
              <motion.span
                className="bg-gradient-to-r from-violet-600 via-purple-600 to-fuchsia-600 bg-clip-text text-transparent"
                animate={{ backgroundPosition: ['0% 50%', '100% 50%', '0% 50%'] }}
                transition={{ duration: 5, repeat: Infinity, ease: "linear" }}
                style={{ backgroundSize: '200% 200%' }}
              >
                Popüler Hesaplamalar
              </motion.span>
            </motion.h2>

            <motion.p
              className="text-xl text-slate-600 max-w-2xl mx-auto leading-relaxed"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.4 }}
              viewport={{ once: true }}
            >
              Kullanıcıların en çok tercih ettiği finansal hesaplama araçları
            </motion.p>
          </motion.div>

          {/* Cards in 2-column grid matching Latest style */}
          <motion.div
            className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-12"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={{
              hidden: {},
              visible: {
                transition: { staggerChildren: 0.08, delayChildren: 0.2 }
              }
            }}
          >
            {displayCalculations.slice(0, 6).map((calc, index) => (
              <motion.div
                key={calc.id}
                variants={{
                  hidden: { opacity: 0, x: -30 },
                  visible: { opacity: 1, x: 0 }
                }}
                transition={{ duration: 0.5, ease: "easeOut" }}
              >
                <FeaturedCard calc={calc} index={index} />
              </motion.div>
            ))}
          </motion.div>

          {/* CTA Button with advanced effects */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.5 }}
            viewport={{ once: true }}
            className="text-center"
          >
            <Link href="/hesaplamalar">
              <motion.button
                whileHover={{ scale: 1.05, y: -4 }}
                whileTap={{ scale: 0.95 }}
                className="group relative inline-flex items-center gap-4 px-10 py-5 bg-gradient-to-r from-violet-600 via-purple-600 to-fuchsia-600 text-white font-bold rounded-2xl shadow-2xl shadow-violet-500/30 hover:shadow-violet-500/50 transition-all duration-300 overflow-hidden"
              >
                {/* Animated shine effect */}
                <motion.div
                  className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent"
                  animate={{ x: ['-100%', '200%'] }}
                  transition={{ duration: 2, repeat: Infinity, repeatDelay: 3, ease: "easeInOut" }}
                />

                <div className="relative flex items-center justify-center w-12 h-12 bg-white/20 rounded-xl backdrop-blur-sm">
                  <Zap className="w-5 h-5" />
                </div>
                <span className="relative text-lg">Tüm Hesaplamaları Görüntüle</span>
                <motion.div
                  className="relative flex items-center justify-center w-12 h-12 bg-white/20 rounded-xl backdrop-blur-sm"
                  whileHover={{ x: 5 }}
                >
                  <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </motion.div>
              </motion.button>
            </Link>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
