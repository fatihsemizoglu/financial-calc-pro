import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import {
  ContactHero,
  ContactMethods,
  ContactForm,
  ContactFAQ,
  ContactMap,
} from '@/components/Contact';
import { ContactSEO, Breadcrumb } from '@/components/EnhancedSEO';
import type { SiteSettings } from '@shared/schema';
import { Card, CardContent } from '@/components/ui/card';
import { ThumbsUp, Zap, Shield, Clock } from 'lucide-react';

export default function Contact() {
  const { data: settings } = useQuery<SiteSettings>({
    queryKey: ['/api/settings'],
  });

  // Helper to safely get string values
  const contactPhone = settings?.contactPhone || undefined;
  const contactEmail = settings?.contactEmail || undefined;
  const contactAddress = settings?.contactAddress || undefined;

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white">
      <ContactSEO
        title="İletişim"
        description="FinancialCalcPro ile iletişime geçin. Finansal hesaplama araçları, muhasebe soruları ve teknik destek için bize ulaşın. 7/24 müşteri hizmetleri."
        keywords={[
          'finansal destek',
          'muhasebe yardım',
          'hesaplama desteği',
          'müşteri hizmetleri',
          'teknik destek',
          'iletişim bilgileri',
          'finansal danışmanlık',
        ]}
        phone={contactPhone}
        email={contactEmail}
        address={contactAddress}
      />

      <Breadcrumb
        items={[
          { name: 'Anasayfa', url: '/' },
          { name: 'İletişim', url: '/iletisim' },
        ]}
        className="container mx-auto px-4 pt-6"
      />

      {/* Hero Section */}
      <ContactHero />

      {/* Why Contact Us Section */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
            className="text-center max-w-3xl mx-auto mb-12"
          >
            <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-4">
              Neden{' '}
              <span className="text-transparent bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text">
                Bize Ulaşmalısınız?
              </span>
            </h2>
            <p className="text-lg text-slate-600 leading-relaxed">
              Finansal hesaplamalarınızda uzman desteği ve hızlı çözüm için buradayız.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 max-w-5xl mx-auto">
            {[
              {
                icon: ThumbsUp,
                title: 'Uzman Kadro',
                desc: 'Finans ve muhasebe alanında deneyimli profesyoneller',
                color: 'from-blue-500 to-cyan-500',
              },
              {
                icon: Zap,
                title: 'Hızlı Dönüş',
                desc: 'Mesajlarınıza en kısa sürede yanıt alın',
                color: 'from-amber-500 to-orange-500',
              },
              {
                icon: Shield,
                title: 'Güvenilir',
                desc: 'Kişisel verileriniz güvende, şifreli iletişim',
                color: 'from-emerald-500 to-teal-500',
              },
              {
                icon: Clock,
                title: '7/24 Hizmet',
                desc: 'Kesintisiz müşteri destek hizmeti',
                color: 'from-purple-500 to-pink-500',
              },
            ].map((item, index) => (
              <motion.div
                key={item.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                viewport={{ once: true }}
                className="bg-white rounded-2xl p-6 shadow-lg border border-slate-100 text-center hover:shadow-xl transition-all duration-300 hover:-translate-y-1"
              >
                <div
                  className={`w-14 h-14 mx-auto mb-4 bg-gradient-to-br ${item.color} rounded-2xl flex items-center justify-center shadow-lg`}
                >
                  <item.icon className="h-7 w-7 text-white" />
                </div>
                <h3 className="text-lg font-bold text-slate-900 mb-2">{item.title}</h3>
                <p className="text-sm text-slate-600">{item.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Contact Methods */}
      <section className="py-8">
        <ContactMethods
          contactPhone={contactPhone}
          contactEmail={contactEmail}
          contactAddress={contactAddress}
        />
      </section>

      {/* Contact Form & FAQ */}
      <section className="relative py-16">
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <motion.div
            animate={{
              scale: [1, 1.1, 1],
              opacity: [0.3, 0.5, 0.3],
            }}
            transition={{ duration: 8, repeat: Infinity }}
            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] bg-gradient-to-r from-emerald-200/20 to-teal-200/20 rounded-full blur-3xl"
          />
        </div>
        <div className="container mx-auto px-4 relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
            className="grid grid-cols-1 lg:grid-cols-2 gap-8 max-w-6xl mx-auto"
          >
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              viewport={{ once: true }}
            >
              <ContactForm />
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, delay: 0.3 }}
              viewport={{ once: true }}
            >
              <ContactFAQ />
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Map Section */}
      <section className="pb-16">
        <ContactMap contactAddress={contactAddress} />
      </section>

      {/* CTA Section */}
      <section className="relative py-16">
        <div className="absolute inset-0">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 2 }}
            className="absolute top-1/4 left-1/4 w-[500px] h-[500px] bg-gradient-to-br from-blue-400/10 to-cyan-400/10 rounded-full blur-3xl"
          />
        </div>
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          viewport={{ once: true }}
          className="relative z-10 max-w-4xl mx-auto text-center"
        >
          <div className="bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500 rounded-3xl p-8 md:p-12 text-white">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Hemen İletişime Geçin</h2>
            <p className="text-lg opacity-90 mb-6 max-w-2xl mx-auto">
              Sorularınız, önerileriniz veya şikayetleriniz için bizimle iletişime geçmekten
              çekinmeyin.
            </p>
            <div className="flex flex-wrap gap-4 justify-center">
              {contactPhone && (
                <a href={`tel:${contactPhone.replace(/\s/g, '')}`}>
                  <motion.div
                    whileHover={{ scale: 1.05 }}
                    className="inline-flex items-center gap-2 px-6 py-3 bg-white text-emerald-600 font-bold rounded-2xl shadow-lg hover:shadow-xl transition-all"
                  >
                    <Clock className="h-5 w-5" />
                    Hemen Arayın
                  </motion.div>
                </a>
              )}
              {contactEmail && (
                <a href={`mailto:${contactEmail}`}>
                  <motion.div
                    whileHover={{ scale: 1.05 }}
                    className="inline-flex items-center gap-2 px-6 py-3 bg-white/20 backdrop-blur-sm text-white font-bold rounded-2xl border-2 border-white/30 hover:bg-white/30 transition-all"
                  >
                    <Zap className="h-5 w-5" />
                    E-posta Gönder
                  </motion.div>
                </a>
              )}
            </div>
          </div>
        </motion.div>
      </section>
    </div>
  );
}
