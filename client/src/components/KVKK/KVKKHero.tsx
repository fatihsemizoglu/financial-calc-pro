import { Shield } from 'lucide-react';
import { motion } from 'framer-motion';
import { Badge } from '@/components/ui/badge';
import { SEO } from '@/components/EnhancedSEO';

export function KVKKHero() {
  return (
    <>
      <SEO
        title="KVKK ve Gizlilik Politikası"
        description="Kişisel Verilerin Korunması Kanunu (KVKK) kapsamında gizlilik politikamız ve kişisel veri işleme süreçlerimiz hakkında bilgi"
        keywords={['KVKK', 'gizlilik politikası', 'kişisel veri', 'veri güvenliği']}
        canonical={`${typeof window !== 'undefined' ? window.location.origin : ''}/kvkk`}
      />

      <section className="relative py-20 lg:py-28 overflow-hidden">
        {/* Animated Background */}
        <div className="absolute inset-0">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1 }}
            className="absolute top-1/4 left-1/4 w-[500px] h-[500px] bg-gradient-to-br from-green-400/20 to-emerald-500/20 rounded-full blur-3xl"
          />
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1, delay: 0.3 }}
            className="absolute bottom-1/4 right-1/4 w-[400px] h-[400px] bg-gradient-to-tl from-teal-400/20 to-cyan-500/20 rounded-full blur-3xl"
          />
          {/* Floating Icons */}
          <motion.div
            initial={{ opacity: 0, y: 100 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 0.5 }}
            className="absolute top-1/3 right-10 w-16 h-16 bg-white/50 backdrop-blur-xl rounded-2xl flex items-center justify-center shadow-xl"
          >
            <Shield className="h-8 w-8 text-green-500" />
          </motion.div>
        </div>

        <div className="relative container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-center max-w-4xl mx-auto"
          >
            <motion.div whileHover={{ scale: 1.05 }} className="inline-block mb-6">
              <Badge className="px-6 py-2 bg-gradient-to-r from-green-500 to-emerald-500 text-white text-sm font-semibold rounded-full shadow-lg shadow-green-500/25">
                <Shield className="h-4 w-4 mr-2" />
                KVKK
              </Badge>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="text-5xl md:text-7xl font-black mb-6"
            >
              <span className="bg-gradient-to-r from-slate-900 via-green-600 to-slate-900 bg-clip-text text-transparent">
                KVKK ve Gizlilik Politikası
              </span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.4 }}
              className="text-xl md:text-2xl text-slate-600 leading-relaxed max-w-2xl mx-auto"
            >
              Kişisel Verilerin Korunması Kanunu kapsamında veri işleme süreçlerimiz.
            </motion.p>
          </motion.div>
        </div>
      </section>
    </>
  );
}
