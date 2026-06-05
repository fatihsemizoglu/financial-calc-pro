import { motion, useScroll, useTransform } from 'framer-motion';
import { HeroBackground } from '@/components/Hero/HeroBackground';
import { AdvancedSearch } from '@/components/Search';
import {
  ArrowRight,
  Sparkles,
  Zap,
  Calculator,
  TrendingUp,
  Shield,
  Clock,
  ChevronDown,
  Star,
  Globe,
  Target,
} from 'lucide-react';
import { Link } from 'wouter';
import { useRef } from 'react';
import { useQuery } from '@tanstack/react-query';

// Advanced animated background with multiple layers
function AnimatedBackground() {
  return (
    <div className="absolute inset-0 overflow-hidden">
      {/* Large gradient orbs with slow rotation */}
      <motion.div
        animate={{
          scale: [1, 1.3, 1],
          rotate: [0, 180, 0],
        }}
        transition={{
          duration: 30,
          repeat: Infinity,
          ease: 'linear',
        }}
        className="absolute -top-40 -left-40 w-[800px] h-[800px] rounded-full bg-gradient-to-r from-blue-600/20 via-cyan-500/15 to-purple-600/20 blur-3xl"
      />
      <motion.div
        animate={{
          scale: [1.3, 1, 1.3],
          rotate: [180, 0, 180],
        }}
        transition={{
          duration: 25,
          repeat: Infinity,
          ease: 'linear',
        }}
        className="absolute -bottom-40 -right-40 w-[900px] h-[900px] rounded-full bg-gradient-to-l from-purple-600/15 via-pink-500/10 to-transparent blur-3xl"
      />
      <motion.div
        animate={{
          scale: [1, 1.2, 1],
          x: [0, 100, 0],
          y: [0, -50, 0],
        }}
        transition={{
          duration: 20,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
        className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[700px] h-[700px] rounded-full bg-gradient-to-r from-cyan-500/10 via-blue-500/10 to-transparent blur-3xl"
      />

      {/* Grid pattern overlay */}
      <div
        className="absolute inset-0"
        style={{
          backgroundImage: `
            linear-gradient(rgba(255,255,255,0.03) 1px, transparent 1px),
            linear-gradient(90deg, rgba(255,255,255,0.03) 1px, transparent 1px)
          `,
          backgroundSize: '60px 60px',
        }}
      />

      {/* Floating particles */}
      {Array.from({ length: 50 }).map((_, i) => (
        <motion.div
          key={i}
          initial={{ opacity: 0, y: 0 }}
          animate={{
            opacity: [0, 0.6, 0],
            y: [0, -150],
            x: [0, Math.random() * 80 - 40],
          }}
          transition={{
            duration: Math.random() * 20 + 15,
            repeat: Infinity,
            delay: Math.random() * 5,
            ease: 'easeInOut',
          }}
          className="absolute rounded-full bg-gradient-to-r from-blue-400 to-purple-400"
          style={{
            left: `${Math.random() * 100}%`,
            top: `${Math.random() * 100}%`,
            width: Math.random() * 4 + 2,
            height: Math.random() * 4 + 2,
          }}
        />
      ))}
    </div>
  );
}

// Floating 3D icons
function FloatingElements() {
  const elements = [
    { icon: Calculator, delay: 0, x: '8%', y: '25%', size: 'w-10 h-10' },
    { icon: TrendingUp, delay: 1, x: '88%', y: '20%', size: 'w-12 h-12' },
    { icon: Shield, delay: 2, x: '80%', y: '75%', size: 'w-9 h-9' },
    { icon: Zap, delay: 3, x: '12%', y: '80%', size: 'w-11 h-11' },
    { icon: Star, delay: 4, x: '45%', y: '15%', size: 'w-8 h-8' },
    { icon: Globe, delay: 5, x: '25%', y: '30%', size: 'w-10 h-10' },
    { icon: Target, delay: 6, x: '70%', y: '60%', size: 'w-9 h-9' },
  ];

  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden">
      {elements.map((el, index) => (
        <motion.div
          key={index}
          initial={{ opacity: 0, scale: 0, rotateY: 0 }}
          animate={{
            opacity: [0.15, 0.35, 0.15],
            scale: [1, 1.3, 1],
            y: [0, -40, 0],
            rotateY: [0, 180, 360],
          }}
          transition={{
            duration: 8,
            delay: el.delay,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
          className="absolute"
          style={{ left: el.x, top: el.y, perspective: '1000px' }}
        >
          <el.icon className={`${el.size} text-blue-400/40`} />
        </motion.div>
      ))}
    </div>
  );
}

// Glow effect behind search
function SearchGlow() {
  return (
    <div className="absolute inset-0 -z-10">
      <motion.div
        animate={{
          scale: [1, 1.2, 1],
          opacity: [0.3, 0.5, 0.3],
        }}
        transition={{
          duration: 3,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[200px] bg-gradient-to-r from-blue-500/40 via-cyan-500/30 to-purple-500/40 rounded-full blur-3xl"
      />
    </div>
  );
}

export function HomeHero() {
  const containerRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end start'],
  });

  const y = useTransform(scrollYProgress, [0, 1], [0, 200]);
  const opacity = useTransform(scrollYProgress, [0, 0.8], [1, 0.5]);

  // Fetch hero settings from server
  const { data: settings } = useQuery<any>({
    queryKey: ['/api/settings'],
    staleTime: 5 * 60 * 1000,
  });

  // Use settings if available, fallback to defaults
  const badgeText = settings?.heroBadgeText || "Türkiye'nin Finansal Hesaplama Platformu";
  const title1 = settings?.heroTitle1 || 'Finansal Hesaplamalar';
  const title2 = settings?.heroTitle2 || 'Artık Çok Kolay!';
  const description =
    settings?.heroDescription ||
    'Profesyonel finansal hesaplama araçları ile doğru ve hızlı sonuçlar alın';

  return (
    <section
      ref={containerRef}
      className="relative min-h-[95vh] flex items-center justify-center overflow-hidden bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950"
    >
      {/* Animated Background */}
      <AnimatedBackground />

      {/* Floating Elements */}
      <FloatingElements />

      {/* Original Hero Background */}
      <div className="absolute inset-0">
        <HeroBackground />
      </div>

      {/* Main Content */}
      <motion.div style={{ y, opacity }} className="relative container mx-auto px-6 py-24">
        <div className="max-w-6xl mx-auto">
          {/* Badge with enhanced effects */}
          <motion.div
            initial={{ opacity: 0, y: 30, scale: 0.8 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.8, ease: 'easeOut' }}
            className="flex justify-center mb-10 -mt-8"
          >
            <div className="relative inline-flex items-center gap-3 px-8 py-4 bg-gradient-to-r from-blue-500/15 via-cyan-500/15 to-purple-500/15 border border-blue-400/30 rounded-2xl backdrop-blur-2xl overflow-hidden group shadow-2xl shadow-blue-500/20">
              {/* Animated shine */}
              <motion.div
                className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent"
                animate={{ x: ['-100%', '200%'] }}
                transition={{ duration: 3, repeat: Infinity, repeatDelay: 2, ease: 'easeInOut' }}
              />
              {/* Rotating icon */}
              <motion.div
                animate={{ rotate: 360, scale: [1, 1.3, 1] }}
                transition={{
                  rotate: { duration: 4, repeat: Infinity, ease: 'linear' },
                  scale: { duration: 2, repeat: Infinity },
                }}
              >
                <Sparkles className="h-5 w-5 text-cyan-400" />
              </motion.div>
              <span className="text-sm font-bold text-transparent bg-gradient-to-r from-blue-300 via-cyan-300 to-purple-300 bg-clip-text">
                {badgeText}
              </span>
            </div>
          </motion.div>

          {/* Main Title with enhanced animation */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1, delay: 0.3 }}
            className="text-center mb-10"
          >
            <h1 className="text-3xl md:text-5xl lg:text-6xl font-black leading-tight mb-8">
              <motion.span
                initial={{ opacity: 0, x: -100 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 1, delay: 0.5 }}
                className="block bg-gradient-to-r from-blue-400 via-cyan-400 to-purple-400 bg-clip-text text-transparent drop-shadow-2xl"
              >
                {title1}
              </motion.span>
              <motion.span
                initial={{ opacity: 0, x: 100 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 1, delay: 0.8 }}
                className="block bg-gradient-to-r from-purple-400 via-pink-400 to-cyan-400 bg-clip-text text-transparent drop-shadow-2xl"
              >
                {title2}
              </motion.span>
            </h1>
          </motion.div>

          {/* Description - Moved before search */}
          <motion.p
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 1 }}
            className="text-xl md:text-2xl text-slate-300 max-w-3xl mx-auto text-center mb-12 leading-relaxed"
          >
            {description}
          </motion.p>

          {/* Advanced Search with glow effect */}
          <motion.div
            initial={{ opacity: 0, y: 40, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 1, delay: 1.2 }}
            className="max-w-3xl mx-auto mb-12 relative"
          >
            <SearchGlow />
            <AdvancedSearch
              placeholder="Hesaplama veya blog yazısı ara..."
              showVoiceSearch={true}
            />
          </motion.div>

          {/* CTA Buttons with enhanced effects */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 1.8 }}
            className="flex flex-wrap items-center justify-center gap-5 mb-12"
          >
            {/* Primary CTA */}
            <Link href="/hesaplamalar">
              <motion.button
                whileHover={{ scale: 1.08, y: -6 }}
                whileTap={{ scale: 0.95 }}
                className="group relative inline-flex items-center gap-4 px-10 py-5 bg-gradient-to-r from-blue-500 via-cyan-500 to-purple-500 text-white font-black text-lg rounded-2xl shadow-2xl shadow-blue-500/40 hover:shadow-blue-500/60 transition-all duration-300 overflow-hidden"
              >
                {/* Animated shine */}
                <motion.div
                  className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent"
                  animate={{ x: ['-100%', '200%'] }}
                  transition={{
                    duration: 2.5,
                    repeat: Infinity,
                    repeatDelay: 2,
                    ease: 'easeInOut',
                  }}
                />
                <motion.div
                  animate={{ rotate: [0, 15, -15, 0] }}
                  transition={{ duration: 2, repeat: Infinity }}
                >
                  <Calculator className="h-6 w-6" />
                </motion.div>
                <span>Hesaplamalara Başla</span>
                <ArrowRight className="h-6 w-6 group-hover:translate-x-2 transition-transform duration-300" />
              </motion.button>
            </Link>

            {/* Secondary CTA */}
            <Link href="/blog">
              <motion.button
                whileHover={{ scale: 1.08, y: -6 }}
                whileTap={{ scale: 0.95 }}
                className="group inline-flex items-center gap-4 px-10 py-5 bg-white/10 backdrop-blur-xl border-2 border-white/20 text-white font-bold text-lg rounded-2xl hover:bg-white/15 hover:border-white/30 transition-all duration-300 shadow-xl"
              >
                <Zap className="h-6 w-6 text-cyan-400 group-hover:rotate-12 transition-transform" />
                <span>Finansal Rehberler</span>
              </motion.button>
            </Link>
          </motion.div>
        </div>
      </motion.div>

      {/* Scroll Indicator with enhanced animation */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 3 }}
        className="absolute bottom-10 left-1/2 -translate-x-1/2"
      >
        <motion.div
          animate={{ y: [0, 15, 0] }}
          transition={{ duration: 2.5, repeat: Infinity }}
          className="flex flex-col items-center gap-3 text-slate-400"
        >
          <span className="text-sm font-medium">Keşfetmek için kaydırın</span>
          <motion.div
            animate={{ scale: [1, 1.2, 1] }}
            transition={{ duration: 2.5, repeat: Infinity }}
          >
            <ChevronDown className="w-6 h-6" />
          </motion.div>
        </motion.div>
      </motion.div>
    </section>
  );
}
