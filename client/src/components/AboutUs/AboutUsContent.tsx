import { motion } from 'framer-motion';
import { Target, Award, Heart, Users, Calculator, TrendingUp, Shield, Zap } from 'lucide-react';

export function AboutUsContent() {
  const values = [
    {
      icon: Target,
      title: 'Misyonumuz',
      description:
        'Kullanicilarimizin finansal hesaplamalarini kolaylastirmak ve dogru sonuclar sunmak. Herkesin erisebilecegi profesyonel hesaplama araclari saglamak.',
      color: 'from-blue-500 to-cyan-500',
    },
    {
      icon: Award,
      title: 'Vizyonumuz',
      description:
        "Turkiye'nin en guvenilir ve kapsamli finansal hesaplama platformu olmak. Teknoloji ve yenilik ile sektöre öncülük tmek.",
      color: 'from-purple-500 to-pink-500',
    },
    {
      icon: Heart,
      title: 'Değerlerimiz',
      description:
        'Doğruluk, şeffaflık ve kullanıcı odaklılık. Her hesaplama işleminde en yüksek kalite standartlarını sağlamak.',
      color: 'from-rose-500 to-orange-500',
    },
    {
      icon: Users,
      title: 'Ekibimiz',
      description:
        'Finans, teknoloji ve kullanıcı deneyimi alanlarında uzman profesyonellerden oluşan tutkulu bir ekip.',
      color: 'from-emerald-500 to-teal-500',
    },
  ];

  const stats = [
    { value: '50+', label: 'Hesaplama Aracı', icon: Calculator },
    { value: '100K+', label: 'Mutlu Kullanıcı', icon: Users },
    { value: '99%', label: 'Doğruluk Oranı', icon: Shield },
    { value: '7/24', label: 'Destek', icon: Zap },
  ];

  const features = [
    {
      title: 'Kolay Kullanım',
      description: 'Intuitif arayuzümüz ile herkes kolayca hesaplama yapabilir.',
      icon: Target,
    },
    {
      title: 'Anlik Sonuclar',
      description: 'Gercek zamanlı hesaplamalar ile zaman kaybetmeyin.',
      icon: TrendingUp,
    },
    {
      title: 'Guvenilir Veriler',
      description: 'Güncel ve doğru veriler ile güvenilir sonuçlar.',
      icon: Shield,
    },
    {
      title: 'Ücretsiz Erişim',
      description: 'üm hesaplama araçları tamamen ücretsiz.',
      icon: Heart,
    },
  ];

  return (
    <section className="py-16">
      {/* Stats Section */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
        viewport={{ once: true }}
        className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-16"
      >
        {stats.map((stat, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0, scale: 0.8 }}
            whileInView={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, delay: index * 0.1 }}
            viewport={{ once: true }}
            className="bg-white rounded-2xl p-6 shadow-lg border border-slate-100 text-center hover:shadow-xl transition-shadow"
          >
            <div className="w-12 h-12 mx-auto mb-4 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-xl flex items-center justify-center">
              <stat.icon className="h-6 w-6 text-white" />
            </div>
            <div className="text-3xl font-bold text-slate-900 mb-1">{stat.value}</div>
            <div className="text-sm text-slate-500">{stat.label}</div>
          </motion.div>
        ))}
      </motion.div>

      {/* Values Section */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
        viewport={{ once: true }}
        className="mb-16"
      >
        <h2 className="text-3xl font-bold text-center text-slate-900 mb-12">
          Bizim Icin Onemli Olan Degerler
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {values.map((value, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, x: index % 2 === 0 ? -30 : 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, delay: index * 0.1 }}
              viewport={{ once: true }}
              className="group bg-white rounded-2xl p-6 shadow-lg border border-slate-100 hover:shadow-xl transition-all duration-300"
            >
              <div className="flex items-start gap-4">
                <div
                  className={`w-14 h-14 rounded-xl bg-gradient-to-br ${value.color} flex items-center justify-center shadow-lg shrink-0`}
                >
                  <value.icon className="h-7 w-7 text-white" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-slate-900 mb-2">{value.title}</h3>
                  <p className="text-slate-600 leading-relaxed">{value.description}</p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </motion.div>

      {/* Features Section */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
        viewport={{ once: true }}
        className="bg-gradient-to-br from-slate-50 to-blue-50 rounded-3xl p-8 md:p-12"
      >
        <h2 className="text-3xl font-bold text-center text-slate-900 mb-12">
          Neden Bizi Tercih Etmelisiniz?
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((feature, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              viewport={{ once: true }}
              className="bg-white rounded-2xl p-6 shadow-lg border border-slate-100 text-center hover:shadow-xl transition-all duration-300 hover:-translate-y-1"
            >
              <div className="w-12 h-12 mx-auto mb-4 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-xl flex items-center justify-center">
                <feature.icon className="h-6 w-6 text-white" />
              </div>
              <h3 className="text-lg font-bold text-slate-900 mb-2">{feature.title}</h3>
              <p className="text-sm text-slate-600">{feature.description}</p>
            </motion.div>
          ))}
        </div>
      </motion.div>

      {/* Story Section */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
        viewport={{ once: true }}
        className="mt-16 bg-white rounded-3xl p-8 md:p-12 shadow-lg border border-slate-100"
      >
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="text-3xl font-bold text-slate-900 mb-6">Hikayemiz</h2>
          <p className="text-lg text-slate-600 leading-relaxed mb-6">
            FinancialCalcPro, 2024 yılında finansal hesaplamaları herkes için erişilebilir kılmak
            amacıyla kuruldu. Karmaşık finansal formülleri ve hesaplamaları basitleştirerek,
            kullanıcılarımızın zaman kazanmasını ve doğru sonuçlar almasını sağlıyoruz.
          </p>
          <p className="text-lg text-slate-600 leading-relaxed">
            Bugün 50'den fazla hesaplama aracı ve 100.000'den fazla mutlu kullanıcıyla hizmet
            vermeye devam ediyoruz. Amacımız, finansal kararlarınızı daha bilinçli bir şekilde
            almanıza yardımcı olmak.
          </p>
        </div>
      </motion.div>

      {/* Team Section */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
        viewport={{ once: true }}
        className="mt-16"
      >
        <h2 className="text-3xl font-bold text-center text-slate-900 mb-12">Ekibimiz</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {[
            {
              name: 'Fatih Semizoğlu',
              role: 'Kurucu & CEO',
              initials: 'FS',
              gradient: 'from-blue-500 to-cyan-500',
            },
            {
              name: 'Ahmet Yılmaz',
              role: 'Teknik Direktör',
              initials: 'AY',
              gradient: 'from-purple-500 to-pink-500',
            },
            {
              name: 'Zeynep Kaya',
              role: 'Finans Direktörü',
              initials: 'ZK',
              gradient: 'from-emerald-500 to-teal-500',
            },
          ].map((member, index) => (
            <motion.div
              key={member.initials}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              viewport={{ once: true }}
              className="bg-white rounded-2xl p-6 shadow-lg border border-slate-100 text-center hover:shadow-xl transition-all duration-300 hover:-translate-y-1"
            >
              <div
                className={`w-20 h-20 mx-auto mb-4 bg-gradient-to-br ${member.gradient} rounded-full flex items-center justify-center text-white text-xl font-bold shadow-lg`}
              >
                {member.initials}
              </div>
              <h3 className="text-lg font-bold text-slate-900 mb-1">{member.name}</h3>
              <p className="text-sm text-slate-500">{member.role}</p>
            </motion.div>
          ))}
        </div>
      </motion.div>

      {/* Contact CTA */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
        viewport={{ once: true }}
        className="mt-16 text-center"
      >
        <div className="bg-gradient-to-r from-blue-500 via-cyan-500 to-purple-500 rounded-3xl p-8 md:p-12 text-white">
          <h2 className="text-3xl font-bold mb-4">Bizimle İletişime Geçin</h2>
          <p className="text-lg opacity-90 mb-6 max-w-2xl mx-auto">
            Sorularınız, önerileriniz veya işbirliği teklifleriniz için bizimle iletişime geçmekten
            çekinmeyin.
          </p>
          <motion.a
            href="/iletisim"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="inline-flex items-center gap-2 px-8 py-4 bg-white text-blue-600 font-bold rounded-2xl shadow-lg hover:shadow-xl transition-all"
          >
            İletişim Sayfasına Git
            <TrendingUp className="h-5 w-5" />
          </motion.a>
        </div>
      </motion.div>
    </section>
  );
}
