import { motion } from 'framer-motion';
import { ArrowRight, Calculator, TrendingUp, Percent, FileText } from 'lucide-react';
import { HeroSearch } from '@/components/Search/HeroSearch';
import { useQuery } from '@tanstack/react-query';

export function Hero2026() {
  // Fetch settings from server
  const { data: settings } = useQuery<any>({
    queryKey: ['/api/settings'],
  });

  // Settings values with fallbacks
  const heroBadgeText = settings?.heroBadgeText || 'Ücretsiz Hesaplama Platformu';
  const heroTitle1 = settings?.heroTitle1 || 'Tüm Hesaplamalariniz';
  const heroTitle2 = settings?.heroTitle2 || 'Tek Bir Platformda';
  const heroDescription =
    settings?.heroDescription ||
    'Profesyonel finansal hesaplama araçlari ile dogru ve hizli sonuçlar alin';

  const features = [
    {
      icon: Calculator,
      title: '50+ Hesaplama',
      description: 'Kredi, faiz, KDV ve daha fazlasi',
      color: 'coral',
    },
    {
      icon: TrendingUp,
      title: 'Anlik Sonuç',
      description: 'Saniyeler içinde hesapla',
      color: 'emerald',
    },
    {
      icon: FileText,
      title: 'Detayli Rapor',
      description: 'Yevmiye kayitlari ve açiklamalar',
      color: 'blue',
    },
  ];

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.5,
      },
    },
  };

  return (
    <section className="relative bg-gradient-to-br from-slate-50 via-white to-blue-50 overflow-hidden">
      {/* Background Elements */}
      <div className="absolute inset-0 overflow-hidden">
        {/* Animated gradient orbs */}
        <motion.div
          animate={{
            scale: [1, 1.2, 1],
            opacity: [0.3, 0.5, 0.3],
          }}
          transition={{
            duration: 8,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
          className="absolute top-20 right-10 w-96 h-96 bg-gradient-to-br from-coral-400/20 to-orange-300/20 rounded-full blur-3xl"
        />
        <motion.div
          animate={{
            scale: [1, 1.3, 1],
            opacity: [0.2, 0.4, 0.2],
          }}
          transition={{
            duration: 10,
            repeat: Infinity,
            ease: 'easeInOut',
            delay: 2,
          }}
          className="absolute bottom-20 left-10 w-80 h-80 bg-gradient-to-br from-blue-400/20 to-cyan-300/20 rounded-full blur-3xl"
        />
        <motion.div
          animate={{
            scale: [1, 1.1, 1],
            opacity: [0.15, 0.3, 0.15],
          }}
          transition={{
            duration: 12,
            repeat: Infinity,
            ease: 'easeInOut',
            delay: 4,
          }}
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-gradient-to-br from-emerald-400/10 to-teal-300/10 rounded-full blur-3xl"
        />
      </div>

      {/* Floating Icons */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {[...Array(6)].map((_, i) => (
          <motion.div
            key={i}
            animate={{
              y: [0, -20, 0],
              x: [0, 10, 0],
              rotate: [0, 5, -5, 0],
            }}
            transition={{
              duration: 6 + i * 0.5,
              repeat: Infinity,
              ease: 'easeInOut',
              delay: i * 0.3,
            }}
            className={`absolute opacity-20 ${
              i === 0
                ? 'top-20 left-10'
                : i === 1
                  ? 'top-32 right-20'
                  : i === 2
                    ? 'bottom-40 left-20'
                    : i === 3
                      ? 'bottom-20 right-10'
                      : i === 4
                        ? 'top-1/2 left-5'
                        : 'top-1/3 right-5'
            }`}
          >
            {i % 3 === 0 ? (
              <Calculator className="w-8 h-8 text-coral" />
            ) : i % 3 === 1 ? (
              <Percent className="w-8 h-8 text-blue-500" />
            ) : (
              <TrendingUp className="w-8 h-8 text-emerald-500" />
            )}
          </motion.div>
        ))}
      </div>

      <div className="relative max-w-7xl mx-auto px-6 py-20 md:py-28">
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="text-center"
        >
          {/* Badge with animation */}
          <motion.div variants={itemVariants} className="mb-8">
            <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-coral-500/10 to-orange-500/10 text-coral-600 border border-coral-200 text-sm font-medium">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-coral-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-coral-500"></span>
              </span>
              {heroBadgeText}
            </span>
          </motion.div>

          {/* Main Heading with gradient */}
          <motion.h1
            variants={itemVariants}
            className="text-4xl md:text-5xl lg:text-6xl font-bold mb-6 leading-tight"
          >
            <span className="text-slate-900">{heroTitle1}</span>
            <br />
            <span className="bg-gradient-to-r from-coral-500 via-orange-500 to-amber-500 bg-clip-text text-transparent">
              {heroTitle2}
            </span>
          </motion.h1>

          {/* Hero Search with enhanced design */}
          <motion.div variants={itemVariants} className="mb-10">
            <div className="relative max-w-2xl mx-auto">
              <div className="absolute -inset-1 bg-gradient-to-r from-coral-500 to-orange-500 rounded-2xl blur opacity-20" />
              <HeroSearch
                placeholder="Hangi hesaplamayi aramak istiyorsunuz?"
                className="relative"
              />
            </div>
          </motion.div>

          {/* Description */}
          <motion.p
            variants={itemVariants}
            className="text-lg md:text-xl text-slate-600 max-w-3xl mx-auto mb-12 leading-relaxed"
          >
            {heroDescription}
          </motion.p>

          {/* CTA Buttons */}
          <motion.div
            variants={itemVariants}
            className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-16"
          >
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="group px-8 py-4 bg-gradient-to-r from-coral-500 to-orange-500 text-white rounded-xl font-semibold shadow-lg shadow-coral-500/25 hover:shadow-xl hover:shadow-coral-500/30 transition-all duration-300 flex items-center gap-2"
            >
              Hesaplamaya Basla
              <motion.span
                animate={{ x: [0, 4, 0] }}
                transition={{ duration: 1.5, repeat: Infinity }}
              >
                <ArrowRight className="w-5 h-5" />
              </motion.span>
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="px-8 py-4 bg-slate-50 text-slate-700 rounded-xl font-semibold border-2 border-slate-200 hover:bg-slate-100 hover:border-slate-300 transition-all duration-300 flex items-center gap-2"
            >
              Tüm Hesaplayicilar
              <TrendingUp className="w-5 h-5 text-emerald-500" />
            </motion.button>
          </motion.div>

          {/* Stats */}
          <motion.div
            variants={itemVariants}
            className="flex items-center justify-center gap-8 md:gap-16 mb-16"
          >
            {[
              { value: '50+', label: 'Hesaplama Araci' },
              { value: '100K+', label: 'Aylik Kullanici' },
              { value: 'Free', label: 'Ücretsiz Kullanim' },
            ].map((stat, index) => (
              <div key={index} className="text-center">
                <div className="text-2xl md:text-3xl font-bold bg-gradient-to-r from-slate-900 to-slate-600 bg-clip-text text-transparent">
                  {stat.value}
                </div>
                <div className="text-sm text-slate-500">{stat.label}</div>
              </div>
            ))}
          </motion.div>

          {/* Feature Cards with enhanced design */}
          <motion.div
            variants={containerVariants}
            className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto"
          >
            {features.map((feature) => (
              <motion.div
                key={feature.title}
                variants={itemVariants}
                whileHover={{ y: -5, scale: 1.02 }}
                className="group relative bg-white rounded-2xl p-6 shadow-lg shadow-slate-200/50 border border-slate-100 hover:shadow-xl hover:shadow-slate-200/60 transition-all duration-300 overflow-hidden"
              >
                {/* Gradient accent */}
                <div
                  className={`absolute top-0 left-0 right-0 h-1 bg-gradient-to-r ${
                    feature.color === 'coral'
                      ? 'from-coral-500 to-orange-500'
                      : feature.color === 'emerald'
                        ? 'from-emerald-500 to-teal-500'
                        : 'from-blue-500 to-cyan-500'
                  }`}
                />

                {/* Icon */}
                <div
                  className={`inline-flex p-3 rounded-xl mb-4 ${
                    feature.color === 'coral'
                      ? 'bg-gradient-to-br from-coral-500/10 to-orange-500/10'
                      : feature.color === 'emerald'
                        ? 'bg-gradient-to-br from-emerald-500/10 to-teal-500/10'
                        : 'bg-gradient-to-br from-blue-500/10 to-cyan-500/10'
                  }`}
                >
                  <feature.icon
                    className={`w-6 h-6 ${
                      feature.color === 'coral'
                        ? 'text-coral-500'
                        : feature.color === 'emerald'
                          ? 'text-emerald-500'
                          : 'text-blue-500'
                    }`}
                  />
                </div>

                <h3 className="text-lg font-bold text-slate-900 mb-2">{feature.title}</h3>
                <p className="text-slate-600">{feature.description}</p>

                {/* Hover arrow */}
                <motion.div
                  className="absolute bottom-6 right-6 opacity-0 group-hover:opacity-100 transition-opacity"
                  initial={{ x: -10 }}
                  whileHover={{ x: 0 }}
                >
                  <ArrowRight className="w-5 h-5 text-coral-500" />
                </motion.div>
              </motion.div>
            ))}
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
