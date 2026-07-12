import { motion } from 'framer-motion';
import { Building2, FileCheck, Shield, Zap, Clock, ArrowRight } from 'lucide-react';
import { ConsultancyRequestDialog } from '@/components/Contact';

export function HomeConsultancyBanner() {
  return (
    <section className="py-8">
      <div className="container mx-auto px-4">
        <ConsultancyRequestDialog
          trigger={
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              whileHover={{ y: -6, scale: 1.01 }}
              className="group relative max-w-5xl mx-auto cursor-pointer overflow-hidden rounded-3xl bg-gradient-to-br from-emerald-600 via-teal-600 to-cyan-700 p-8 md:p-10 shadow-2xl shadow-emerald-500/20"
            >
              <div className="absolute inset-0 opacity-10">
                <div className="absolute -top-20 -right-20 w-72 h-72 bg-white rounded-full blur-3xl" />
                <div className="absolute -bottom-20 -left-20 w-72 h-72 bg-yellow-300 rounded-full blur-3xl" />
              </div>

              <div className="relative z-10 flex flex-col md:flex-row md:items-center gap-6">
                <div className="flex-shrink-0">
                  <div className="w-20 h-20 bg-white/15 backdrop-blur-sm rounded-2xl flex items-center justify-center border border-white/20 shadow-xl">
                    <Building2 className="h-10 w-10 text-white" />
                  </div>
                </div>

                <div className="flex-1 text-white">
                  <div className="inline-flex items-center gap-2 px-3 py-1 bg-white/15 backdrop-blur-sm rounded-full text-xs font-semibold mb-3 border border-white/20">
                    <FileCheck className="h-3.5 w-3.5" />
                    KURUMSAL HİZMET
                  </div>
                  <h3 className="text-2xl md:text-3xl font-black mb-2 leading-tight">
                    Kurumsal Danışmanlık ve Hizmet Talep Formu
                  </h3>
                  <p className="text-white/90 text-sm md:text-base leading-relaxed max-w-2xl">
                    İhtiyacınız olan hizmeti seçin, uzman ekibimiz en kısa sürede kurumsal yol
                    haritanızla birlikte size dönüş yapsın.
                  </p>

                  <div className="mt-4 flex flex-wrap items-center gap-2 text-xs text-white/85">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-white/10 rounded-full border border-white/15">
                      <Shield className="h-3 w-3" />
                      KVKK Uyumlu
                    </span>
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-white/10 rounded-full border border-white/15">
                      <Zap className="h-3 w-3" />
                      Hızlı Dönüş
                    </span>
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-white/10 rounded-full border border-white/15">
                      <Clock className="h-3 w-3" />
                      Öncelikli Yanıt
                    </span>
                  </div>
                </div>

                <div className="flex-shrink-0 flex items-center gap-3">
                  <span className="hidden sm:inline-flex items-center gap-2 px-5 py-3 bg-white text-emerald-700 font-bold rounded-2xl shadow-xl group-hover:shadow-2xl transition-all">
                    Formu Aç
                    <ArrowRight className="h-5 w-5 group-hover:translate-x-1 transition-transform" />
                  </span>
                  <span className="sm:hidden inline-flex items-center gap-2 px-5 py-3 bg-white text-emerald-700 font-bold rounded-2xl shadow-xl">
                    Formu Aç
                    <ArrowRight className="h-5 w-5" />
                  </span>
                </div>
              </div>
            </motion.div>
          }
        />
      </div>
    </section>
  );
}
