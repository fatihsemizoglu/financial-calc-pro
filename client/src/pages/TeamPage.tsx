import { useState } from 'react';
import { motion } from 'framer-motion';
import { Users, ShieldCheck, Award, MessageSquare, ArrowRight } from 'lucide-react';
import { TeamSection } from '@/components/team/TeamSection';
import { useSEO } from '@/hooks/useSEO';
import { Button } from '@/components/ui/button';
import { Link } from 'wouter';

export default function TeamPage() {
  const [selectedSpecialty, setSelectedSpecialty] = useState<string | null>(null);

  useSEO({
    title: 'Ekibimiz | Uzman Finansal Analist ve Danışman Kadromuz - FinancialCalcPro',
    description:
      'FinancialCalcPro arkasındaki uzman ekip: Mali müşavirler, vergi uzmanları, finansal analistler ve yazılım mimarlarımızla tanışın. Doğrudan WhatsApp veya sosyal medya üzerinden iletişim kurun.',
    keywords: [
      'ekibimiz',
      'finans uzmanları',
      'vergi danışmanı',
      'mali müşavir',
      'finansal analist',
      'financialcalcpro ekibi',
      'finans danışmanlığı',
    ],
    type: 'website',
  });

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 via-white to-slate-50/50 pb-20">
      {/* Hero Header */}
      <div className="relative overflow-hidden bg-slate-900 text-white py-16 sm:py-24">
        {/* Background Gradients */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-blue-900/40 via-slate-900 to-slate-900" />
        <div className="absolute -top-24 -left-24 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -right-24 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-500/10 border border-blue-400/20 text-blue-300 text-xs font-semibold mb-6 backdrop-blur-sm"
          >
            <Users className="w-4 h-4 text-cyan-400" />
            <span>FinancialCalcPro Profesyonel Kadrosu</span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="text-3xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-white mb-6"
          >
            Finansal Geleceğinizi Şekillendiren{' '}
            <span className="bg-gradient-to-r from-blue-400 via-cyan-300 to-teal-300 bg-clip-text text-transparent">
              Uzman Ekibimiz
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="text-base sm:text-xl text-slate-300 max-w-3xl mx-auto leading-relaxed"
          >
            Vergi mevzuatından kredi hesaplamalarına, bordro simülasyonlarından makroekonomik
            endekslere kadar her alanda güvenilir ve şeffaf çözümler sunan uzmanlarımızla tanışın.
          </motion.p>

          {/* Quick Value Props */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-3xl mx-auto mt-10 text-left"
          >
            <div className="flex items-center gap-3 bg-white/5 border border-white/10 rounded-2xl p-4 backdrop-blur-sm">
              <div className="w-10 h-10 rounded-xl bg-blue-500/20 flex items-center justify-center shrink-0">
                <ShieldCheck className="w-5 h-5 text-cyan-400" />
              </div>
              <div>
                <p className="text-xs text-slate-400">Resmi Mevzuata Uygun</p>
                <p className="text-sm font-semibold text-white">%100 Doğrulanmış Formüller</p>
              </div>
            </div>

            <div className="flex items-center gap-3 bg-white/5 border border-white/10 rounded-2xl p-4 backdrop-blur-sm">
              <div className="w-10 h-10 rounded-xl bg-cyan-500/20 flex items-center justify-center shrink-0">
                <Award className="w-5 h-5 text-teal-400" />
              </div>
              <div>
                <p className="text-xs text-slate-400">Alanında Deneyimli</p>
                <p className="text-sm font-semibold text-white">SMMM & Finans Danışmanları</p>
              </div>
            </div>

            <div className="flex items-center gap-3 bg-white/5 border border-white/10 rounded-2xl p-4 backdrop-blur-sm">
              <div className="w-10 h-10 rounded-xl bg-teal-500/20 flex items-center justify-center shrink-0">
                <MessageSquare className="w-5 h-5 text-emerald-400" />
              </div>
              <div>
                <p className="text-xs text-slate-400">Doğrudan Erişim</p>
                <p className="text-sm font-semibold text-white">WhatsApp & E-posta Desteği</p>
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Main Team Section with Filter & Cards */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-6">
        <TeamSection
          title="Ekip Üyelerimiz & Uzmanlık Alanları"
          subtitle="Aşağıdaki kartlardan uzmanlık alanlarına göre ekibimizi inceleyebilir, WhatsApp veya sosyal medya üzerinden doğrudan iletişime geçebilirsiniz."
          showFilters={true}
          selectedSpecialty={selectedSpecialty}
          onSelectSpecialty={setSelectedSpecialty}
        />
      </main>

      {/* Collaboration / Contact CTA Banner */}
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 mt-12">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 p-8 sm:p-12 text-white shadow-xl">
          <div className="relative z-10 max-w-2xl">
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight mb-3">
              Özel Bir Finansal Çözüme mi İhtiyacınız Var?
            </h2>
            <p className="text-sm sm:text-base text-blue-100 leading-relaxed mb-6">
              Şirketinize özel vergi planlaması, toplu bordro hesaplamaları veya web sitenize
              gömülebilir finansal widget entegrasyonu için uzman ekibimizle hemen görüşün.
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <Link href="/iletisim">
                <Button
                  size="lg"
                  className="bg-white text-blue-600 hover:bg-blue-50 font-bold rounded-xl shadow-md h-12 px-6"
                >
                  <span>Bize Ulaşın</span>
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </Link>
              <Link href="/hesaplamalar">
                <Button
                  size="lg"
                  variant="outline"
                  className="border-white/30 text-white hover:bg-white/10 rounded-xl h-12 px-6"
                >
                  Tüm Hesaplama Araçları
                </Button>
              </Link>
            </div>
          </div>

          {/* Decorative background shapes */}
          <div className="absolute -right-12 -bottom-12 w-64 h-64 bg-white/10 rounded-full blur-2xl pointer-events-none" />
        </div>
      </div>
    </div>
  );
}
