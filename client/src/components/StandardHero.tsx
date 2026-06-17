import { motion } from 'framer-motion';
import { Calculator, TrendingUp, Shield, Users, CheckCircle2, Zap, Eye } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Link } from 'wouter';

interface StandardHeroProps {
  title: string;
  subtitle: string;
  description?: string;
  showValueProps?: boolean;
  showSearch?: boolean;
  primaryButton?: {
    text: string;
    href: string;
    icon?: React.ComponentType<any>;
  };
  secondaryButton?: {
    text: string;
    href: string;
    icon?: React.ComponentType<any>;
  };
  backgroundVariant?: 'light' | 'dark';
  className?: string;
}

const StandardHero = ({
  title,
  subtitle,
  description,
  showValueProps = true,
  primaryButton,
  secondaryButton,
  backgroundVariant = 'light',
}: StandardHeroProps) => {
  const isDark = backgroundVariant === 'dark';

  const valueProps = [
    {
      icon: Shield,
      title: 'Güvenilir',
      description: 'Doğrulanmış formüller',
      metric: '%99.9 Doğruluk',
      color: 'blue',
    },
    {
      icon: Zap,
      title: 'Hızlı',
      description: 'Anında sonuç alın',
      metric: '< 1 Saniye',
      color: 'purple',
    },
    {
      icon: Eye,
      title: 'Şeffaf',
      description: 'Tüm adımları görün',
      metric: 'Detaylı Açıklama',
      color: 'green',
    },
    {
      icon: Users,
      title: 'Ücretsiz',
      description: 'Kayıt gerektirmez',
      metric: 'Sınırsız Kullanım',
      color: 'orange',
    },
  ];

  const getColorClasses = (color: string) => {
    const colorMap = {
      blue: {
        icon: 'text-blue-600',
        hover: 'hover:border-blue-300/50',
        bg: 'from-blue-400/20 to-blue-600/20',
        text: 'group-hover:text-blue-600',
      },
      purple: {
        icon: 'text-purple-600',
        hover: 'hover:border-purple-300/50',
        bg: 'from-purple-400/20 to-purple-600/20',
        text: 'group-hover:text-purple-600',
      },
      green: {
        icon: 'text-green-600',
        hover: 'hover:border-green-300/50',
        bg: 'from-green-400/20 to-green-600/20',
        text: 'group-hover:text-green-600',
      },
      orange: {
        icon: 'text-orange-600',
        hover: 'hover:border-orange-300/50',
        bg: 'from-orange-400/20 to-orange-600/20',
        text: 'group-hover:text-orange-600',
      },
    };
    return colorMap[color as keyof typeof colorMap] || colorMap.blue;
  };

  return (
    <section
      className={`relative pt-20 pb-20 overflow-hidden bg-gradient-to-b from-slate-50 to-white`}
    >
      {/* Enhanced Animated Gradient Background */}
      <div className="absolute inset-0">
        {/* Animated Gradient Background */}
        <div className="absolute inset-0 bg-gradient-to-br from-green-50/50 via-emerald-50/30 to-teal-50/50"></div>

        {/* Floating Geometric Shapes */}
        <div className="absolute top-1/4 left-1/4 w-72 h-72 rounded-full bg-gradient-to-r from-green-400/10 to-emerald-400/10 blur-3xl animate-bounce"></div>
        <div
          className="absolute bottom-1/4 right-1/4 w-96 h-96 rounded-full bg-gradient-to-r from-teal-400/10 to-cyan-400/10 blur-3xl animate-bounce"
          style={{ animationDelay: '1s' }}
        ></div>
        <div className="absolute top-1/3 right-1/3 w-48 h-48 rounded-full bg-gradient-to-r from-emerald-400/10 to-green-400/10 blur-2xl animate-pulse"></div>

        {/* Concentric Rings */}
        <div
          className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] rounded-full border border-blue-300/30 animate-spin"
          style={{ animationDuration: '20s' }}
        ></div>
        <div
          className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full border border-purple-300/20 animate-spin"
          style={{ animationDuration: '30s', animationDirection: 'reverse' }}
        ></div>
        <div
          className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] rounded-full border border-indigo-300/10 animate-spin"
          style={{ animationDuration: '40s' }}
        ></div>

        {/* Floating Financial Icons */}
        <div className="absolute top-20 left-10 w-16 h-16 bg-blue-100/50 rounded-full flex items-center justify-center animate-float">
          <Calculator className={`h-8 w-8 ${isDark ? 'text-white' : 'text-blue-600'}`} />
        </div>
        <div
          className="absolute top-40 right-20 w-12 h-12 bg-purple-100/50 rounded-full flex items-center justify-center animate-float"
          style={{ animationDelay: '2s' }}
        >
          <TrendingUp className={`h-6 w-6 ${isDark ? 'text-white' : 'text-purple-600'}`} />
        </div>
        <div
          className="absolute bottom-40 left-20 w-14 h-14 bg-indigo-100/50 rounded-full flex items-center justify-center animate-float"
          style={{ animationDelay: '4s' }}
        >
          <Shield className={`h-7 w-7 ${isDark ? 'text-white' : 'text-indigo-600'}`} />
        </div>

        {/* Particle Effects */}
        <div className="absolute inset-0">
          {[...Array(6)].map((_, i) => (
            <div
              key={i}
              className={`absolute w-2 h-2 ${isDark ? 'bg-white/30' : 'bg-blue-400/30'} rounded-full animate-twinkle`}
              style={{
                top: `${Math.random() * 100}%`,
                left: `${Math.random() * 100}%`,
                animationDelay: `${i * 0.5}s`,
                animationDuration: `${2 + Math.random() * 2}s`,
              }}
            />
          ))}
        </div>
      </div>

      <div className="relative container mx-auto px-4">
        <div className="max-w-6xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-center mb-16"
          >
            <motion.h2
              className="text-4xl md:text-6xl lg:text-7xl font-black mb-6"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.8, delay: 0.2 }}
            >
              <span className="bg-gradient-to-r from-slate-900 via-green-600 to-slate-900 bg-clip-text text-transparent">
                {title}
              </span>
            </motion.h2>

            <motion.p
              className="text-xl md:text-2xl mb-6 max-w-4xl mx-auto leading-relaxed font-medium text-slate-600"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.4 }}
            >
              {subtitle}
            </motion.p>

            {description && (
              <motion.p
                className="text-lg mb-8 max-w-3xl mx-auto leading-relaxed text-slate-500"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.5 }}
              >
                {description}
              </motion.p>
            )}

            {showValueProps && (
              <motion.div
                className="flex items-center justify-center gap-8 mb-12"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.5 }}
              >
                <div className="flex items-center gap-2 text-slate-600">
                  <CheckCircle2 className="h-5 w-5 text-green-600" />
                  <span className="font-medium">Ücretsiz</span>
                </div>
                <div className="flex items-center gap-2 text-slate-600">
                  <CheckCircle2 className="h-5 w-5 text-green-600" />
                  <span className="font-medium">Kayıt Gerekmez</span>
                </div>
                <div className="flex items-center gap-2 text-slate-600">
                  <CheckCircle2 className="h-5 w-5 text-green-600" />
                  <span className="font-medium">Anında Sonuç</span>
                </div>
              </motion.div>
            )}

            {/* Value Props Grid */}
            {showValueProps && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
                {valueProps.map((prop, index) => {
                  const colors = getColorClasses(prop.color);
                  const Icon = prop.icon;

                  return (
                    <motion.div
                      key={index}
                      initial={{ opacity: 0, y: 30 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.6, delay: 0.1 + index * 0.1 }}
                      whileHover={{ y: -5, scale: 1.02 }}
                      className={`bg-white/80 backdrop-blur-xl rounded-2xl p-6 border-2 border-transparent ${colors.hover} shadow-lg hover:shadow-xl transition-all cursor-pointer h-full`}
                    >
                      <div
                        className={`w-14 h-14 ${prop.color === 'blue' ? 'bg-blue-100' : prop.color === 'purple' ? 'bg-purple-100' : prop.color === 'green' ? 'bg-green-100' : 'bg-orange-100'} rounded-2xl flex items-center justify-center mb-4`}
                      >
                        <div className={`bg-gradient-to-br ${colors.bg} p-3 rounded-xl shadow-lg`}>
                          <Icon className="h-6 w-6 text-white" />
                        </div>
                      </div>
                      <h3 className="text-xl font-bold text-slate-900 mb-2">{prop.title}</h3>
                      <p className="text-slate-500 text-sm mb-3">{prop.description}</p>
                      <p className={`text-sm font-semibold ${colors.icon}`}>{prop.metric}</p>
                    </motion.div>
                  );
                })}
              </div>
            )}

            {/* Action Buttons */}
            {(primaryButton || secondaryButton) && (
              <motion.div
                className="flex flex-col sm:flex-row gap-6 justify-center items-center mb-16"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.6 }}
              >
                {primaryButton && (
                  <Link href={primaryButton.href}>
                    <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                      <Button
                        size="lg"
                        className="relative bg-gradient-to-r from-green-500 via-emerald-500 to-teal-500 hover:from-green-600 hover:via-emerald-600 hover:to-teal-600 text-white px-10 py-5 text-lg font-semibold shadow-lg shadow-green-500/25 h-12"
                      >
                        {primaryButton.icon && <primaryButton.icon className="mr-2 h-5 w-5" />}
                        {primaryButton.text}
                      </Button>
                    </motion.div>
                  </Link>
                )}

                {secondaryButton && (
                  <Link href={secondaryButton.href}>
                    <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                      <Button
                        variant="outline"
                        size="lg"
                        className="relative border-2 border-slate-200 bg-white hover:bg-slate-50 text-slate-700 hover:text-slate-900 px-10 py-5 text-lg font-semibold shadow-lg hover:shadow-xl transition-all duration-300 h-12"
                      >
                        {secondaryButton.icon && <secondaryButton.icon className="mr-2 h-5 w-5" />}
                        {secondaryButton.text}
                      </Button>
                    </motion.div>
                  </Link>
                )}
              </motion.div>
            )}
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default StandardHero;
