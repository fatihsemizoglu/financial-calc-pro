import { motion } from 'framer-motion';
import { Sparkles, Calculator, ArrowDown } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { CategorySearch } from '@/components/Search/CategorySearch';
import React from 'react';

interface CategoryHeroProps {
  name: string;
  description?: string | null;
  color: string;
  icon: React.ElementType;
  slug: string;
}

export function CategoryHero({ name, description, color, icon: Icon, slug }: CategoryHeroProps) {
  return (
    <section className="relative py-24 lg:py-32 overflow-hidden">
      {/* Modern Gradient Background with Mesh */}
      <div className="absolute inset-0 bg-gradient-to-br from-slate-50 via-white to-slate-100" />
      <div
        className="absolute inset-0 opacity-[0.03]"
        style={{
          backgroundImage: 'radial-gradient(circle at 1px 1px, gray 1px, transparent 0)',
          backgroundSize: '40px 40px',
        }}
      />

      {/* Animated Gradient Orbs */}
      <div className="absolute inset-0 overflow-hidden">
        <motion.div
          initial={{ opacity: 0, scale: 0.5 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1.5, ease: 'easeOut' }}
          className={`absolute -top-40 -right-40 w-[600px] h-[600px] bg-gradient-to-br ${color} opacity-10 rounded-full blur-3xl`}
        />
        <motion.div
          initial={{ opacity: 0, scale: 0.5 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1.5, delay: 0.2, ease: 'easeOut' }}
          className={`absolute -bottom-40 -left-40 w-[500px] h-[500px] bg-gradient-to-tr ${color} opacity-10 rounded-full blur-3xl`}
        />
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 2, delay: 0.5 }}
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[300px] h-[300px] bg-blue-500/5 rounded-full blur-3xl"
        />
      </div>

      {/* Floating Elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {[...Array(6)].map((_, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0 }}
            animate={{
              opacity: [0.3, 0.6, 0.3],
              y: [0, -20, 0],
              x: [0, 10, 0],
            }}
            transition={{
              duration: 4 + i,
              repeat: Infinity,
              delay: i * 0.5,
            }}
            className={`absolute w-2 h-2 bg-gradient-to-r ${color} rounded-full`}
            style={{
              top: `${20 + Math.random() * 60}%`,
              left: `${10 + Math.random() * 80}%`,
            }}
          />
        ))}
      </div>

      <div className="relative container mx-auto px-4">
        <div className="flex flex-col items-center gap-12">
          {/* Left Content */}
          <motion.div
            initial={{ opacity: 0, y: -30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-center max-w-4xl"
          >
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="mb-6"
            >
              <Badge
                className={`px-5 py-2 bg-gradient-to-r ${color} text-white text-sm font-semibold rounded-full shadow-lg inline-flex items-center gap-2`}
              >
                <Sparkles className="h-4 w-4" />
                {name} Hesaplamaları
              </Badge>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.1 }}
              className="text-4xl md:text-6xl lg:text-7xl font-black mb-6 leading-tight"
            >
              <span className={`bg-gradient-to-r ${color} bg-clip-text text-transparent`}>
                {name}
              </span>
              <br />
              <span className="text-slate-900">Hesaplama Araçları</span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="text-lg md:text-xl text-slate-600 leading-relaxed mb-8 max-w-2xl mx-auto"
            >
              {description ||
                `${name} kategorisindeki profesyonel finansal hesaplama araçları ile doğru ve güvenilir sonuçlar alın.`}
            </motion.p>

            {/* Category Search */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.3 }}
              className="max-w-2xl mx-auto"
            >
              <CategorySearch
                category={slug}
                categoryName={name}
                placeholder={`${name} kategorisinde ara...`}
              />
            </motion.div>
          </motion.div>

          {/* Right Visual */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="flex justify-center"
          >
            <div className="relative">
              {/* Main Icon Container */}
              <motion.div
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.8, delay: 0.3 }}
                className="relative w-64 h-64 md:w-80 md:h-80"
              >
                <div
                  className={`absolute inset-0 bg-gradient-to-br ${color} opacity-10 rounded-[3rem] blur-2xl`}
                />
                <div className="relative w-full h-full bg-white/90 backdrop-blur-xl rounded-[3rem] shadow-2xl border border-white/50 flex items-center justify-center">
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
                    className={`p-8 bg-gradient-to-br ${color} rounded-3xl shadow-2xl`}
                  >
                    <Icon className="w-16 h-16 md:w-20 md:h-20 text-white" />
                  </motion.div>
                </div>
              </motion.div>
            </div>
          </motion.div>
        </div>

        {/* Scroll Indicator */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.5 }}
          className="absolute bottom-8 left-1/2 -translate-x-1/2 hidden md:block"
        >
          <motion.div
            animate={{ y: [0, 10, 0] }}
            transition={{ duration: 2, repeat: Infinity }}
            className="flex flex-col items-center gap-2"
          >
            <span className="text-xs text-slate-400">Aşağı Kaydır</span>
            <ArrowDown className="h-4 w-4 text-slate-400" />
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
