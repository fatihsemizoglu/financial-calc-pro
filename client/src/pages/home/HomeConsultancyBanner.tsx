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
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
              whileHover={{ y: -2 }}
              className="group relative max-w-3xl mx-auto cursor-pointer overflow-hidden rounded-2xl bg-gradient-to-br from-emerald-600 via-teal-600 to-cyan-700 px-5 py-5 md:px-6 md:py-5 shadow-lg shadow-emerald-500/15 ring-1 ring-white/10"
            >
              <div className="absolute inset-0 opacity-[0.07]">
                <div className="absolute -top-16 -right-16 w-56 h-56 bg-white rounded-full blur-3xl" />
                <div className="absolute -bottom-16 -left-16 w-48 h-48 bg-yellow-200 rounded-full blur-3xl" />
              </div>

              <div className="relative z-10 flex items-center gap-4">
                <div className="flex-shrink-0">
                  <div className="w-12 h-12 bg-white/15 backdrop-blur-sm rounded-xl flex items-center justify-center border border-white/20 shadow-md">
                    <Building2 className="h-6 w-6 text-white" />
                  </div>
                </div>

                <div className="flex-1 min-w-0 text-white">
                  <div className="inline-flex items-center gap-1.5 px-2 py-0.5 bg-white/15 backdrop-blur-sm rounded-full text-[10px] font-semibold mb-1.5 border border-white/20 tracking-wide">
                    <FileCheck className="h-3 w-3" />
                    KURUMSAL HİZMET
                  </div>
                  <h3 className="text-base md:text-lg font-bold leading-snug">
                    Kurumsal Danışmanlık ve Hizmet Talep Formu
                  </h3>
                  <p className="text-white/80 text-xs md:text-sm leading-relaxed mt-0.5 line-clamp-2">
                    İhtiyacınız olan hizmeti seçin, uzman ekibimiz kurumsal yol haritanızla birlikte
                    size dönüş yapsın.
                  </p>

                  <div className="mt-2.5 hidden sm:flex flex-wrap items-center gap-1.5 text-[11px] text-white/85">
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-white/10 rounded-full border border-white/15">
                      <Shield className="h-3 w-3" />
                      KVKK Uyumlu
                    </span>
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-white/10 rounded-full border border-white/15">
                      <Zap className="h-3 w-3" />
                      Hızlı Dönüş
                    </span>
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-white/10 rounded-full border border-white/15">
                      <Clock className="h-3 w-3" />
                      Öncelikli Yanıt
                    </span>
                  </div>
                </div>

                <div className="flex-shrink-0 hidden sm:flex items-center gap-1.5 px-3.5 py-2 bg-white text-emerald-700 font-semibold rounded-xl shadow-md group-hover:shadow-lg transition-all text-sm">
                  Formu Aç
                  <ArrowRight className="h-4 w-4 group-hover:translate-x-0.5 transition-transform" />
                </div>
              </div>

              <div className="relative z-10 sm:hidden mt-3 pt-3 border-t border-white/15 flex items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-1.5 text-[10px] text-white/85">
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-white/10 rounded-full border border-white/15">
                    <Shield className="h-3 w-3" />
                    KVKK
                  </span>
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-white/10 rounded-full border border-white/15">
                    <Zap className="h-3 w-3" />
                    Hızlı
                  </span>
                </div>
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white text-emerald-700 font-semibold rounded-lg text-xs">
                  Formu Aç
                  <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </div>
            </motion.div>
          }
        />
      </div>
    </section>
  );
}
