import { motion } from 'framer-motion';
import { MessageCircle, Headphones, MessageSquare } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

interface ContactHeroProps {
  title?: string;
  description?: string;
}

export function ContactHero({
  title = 'Bizimle İletişime Geçin',
  description = 'Sorularınız, önerileriniz veya şikayetleriniz için bizimle iletişime geçmekten çekinmeyin.',
}: ContactHeroProps) {
  return (
    <section className="relative py-24 lg:py-32 overflow-hidden">
      {/* Animated Background */}
      <div className="absolute inset-0">
        <motion.div
          initial={{ opacity: 0, scale: 0.5 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1.5, ease: 'easeOut' }}
          className="absolute -top-40 -right-40 w-[600px] h-[600px] bg-gradient-to-br from-emerald-400/10 via-teal-400/10 to-cyan-400/10 rounded-full blur-3xl"
        />
        <motion.div
          initial={{ opacity: 0, scale: 0.5 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1.5, delay: 0.2, ease: 'easeOut' }}
          className="absolute -bottom-40 -left-40 w-[500px] h-[500px] bg-gradient-to-tr from-blue-400/10 via-indigo-400/10 to-purple-400/10 rounded-full blur-3xl"
        />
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
              className="absolute w-2 h-2 bg-gradient-to-r from-emerald-500 to-teal-500 rounded-full"
              style={{
                top: `${20 + Math.random() * 60}%`,
                left: `${10 + Math.random() * 80}%`,
              }}
            />
          ))}
        </div>
      </div>

      <div className="relative container mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: -30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="text-center max-w-4xl mx-auto"
        >
          <motion.div whileHover={{ scale: 1.05 }} className="inline-block mb-6">
            <Badge className="px-6 py-2 bg-gradient-to-r from-emerald-100 to-teal-100 border-2 border-emerald-300 text-emerald-900 text-sm font-semibold rounded-full shadow-lg">
              <MessageSquare className="h-4 w-4 mr-2" />
              İletişim
            </Badge>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="text-5xl md:text-7xl font-black mb-6"
          >
            <span className="bg-gradient-to-r from-slate-900 via-emerald-600 to-slate-900 bg-clip-text text-transparent">
              {title}
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="text-lg md:text-xl text-slate-600 leading-relaxed max-w-2xl mx-auto"
          >
            {description}
            <span className="font-semibold text-emerald-600">
              {' '}
              Size en kısa sürede dönüş yapacağız!
            </span>
          </motion.p>
        </motion.div>
      </div>
    </section>
  );
}
