import { useState } from 'react';
import {
  Building2,
  CheckCircle2,
  ArrowRight,
  Database,
  Shield,
  Zap,
  Users,
  BarChart3,
  Send,
  Mail,
  Phone,
  ExternalLink,
  ChevronRight,
  BookOpen,
  Repeat,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';

const INTEGRATIONS = [
  {
    name: 'Logo',
    description:
      'Logo GO, Logo Tiger, Logo İşletme ve diğer Logo ürünleri ile tam uyumlu entegrasyon.',
    status: 'available',
    icon: Building2,
    color: 'from-blue-500 to-blue-700',
  },
  {
    name: 'Mikro',
    description: 'Mikro ERP, Mikro Muhasebe ve Mikro Mağazacılık sistemleriyle entegre çalışma.',
    status: 'available',
    icon: Database,
    color: 'from-emerald-500 to-emerald-700',
  },
  {
    name: 'ETA',
    description: 'ETA® Muhasebe, ETA® Ticari ve ETA® Endüstriyel yazılımları ile veri paylaşımı.',
    status: 'available',
    icon: Zap,
    color: 'from-purple-500 to-purple-700',
  },
  {
    name: 'Luca',
    description: 'Luca Muhasebe ve Luca POS sistemleriyle otomatik fiş ve fatura aktarımı.',
    status: 'available',
    icon: Repeat,
    color: 'from-orange-500 to-orange-700',
  },
  {
    name: 'Paraşüt',
    description: 'Paraşüt e-fatura, e-arşiv ve e-defter entegrasyonu ile bulut tabanlı muhasebe.',
    status: 'coming-soon',
    icon: Users,
    color: 'from-cyan-500 to-cyan-700',
  },
  {
    name: 'Nebim',
    description: 'Nebim ERP, Nebim Perakende ve Nebim E-Ticaret yazılımları ile entegrasyon.',
    status: 'coming-soon',
    icon: BarChart3,
    color: 'from-rose-500 to-rose-700',
  },
];

const FEATURES = [
  {
    icon: Zap,
    title: 'Otomatik Veri Aktarımı',
    description:
      'Hesaplama sonuçlarını tek tıkla muhasebe yazılımınıza aktarın. Manuel veri girişine son verin.',
  },
  {
    icon: Shield,
    title: 'Güvenli Entegrasyon',
    description:
      'SSL şifreleme ve API anahtarları ile verileriniz güvende. Hiçbir finansal veriniz üçüncü taraflarla paylaşılmaz.',
  },
  {
    icon: Database,
    title: 'Çift Taraflı Senkronizasyon',
    description:
      'Hesaplamalarınız ile muhasebe kayıtlarınız arasında çift yönlü veri senkronizasyonu.',
  },
  {
    icon: BookOpen,
    title: 'e-Defter & e-Fatura Uyumu',
    description: 'GİB standartlarına tam uyumlu e-defter, e-fatura ve e-arşiv entegrasyonu.',
  },
  {
    icon: Users,
    title: 'Çoklu Kullanıcı Desteği',
    description:
      'Şirketinizdeki tüm kullanıcıların entegre sistem üzerinden çalışmasına olanak tanır.',
  },
  {
    icon: BarChart3,
    title: 'Gerçek Zamanlı Raporlama',
    description:
      'Anlık mali tablolar, gelir-gider raporları ve KDV bildirimleri için otomatik raporlama.',
  },
];

const FAQ = [
  {
    q: 'Entegrasyon nasıl çalışır?',
    a: 'API tabanlı entegrasyonumuz sayesinde hesaplama sonuçlarınız doğrudan muhasebe yazılımınıza aktarılır. Tek yapmanız gereken muhasebe yazılımınızın API anahtarını sisteme tanımlamak.',
  },
  {
    q: 'Hangi muhasebe programları destekleniyor?',
    a: "Logo, Mikro, ETA, Luca gibi Türkiye'nin önde gelen muhasebe yazılımları tam desteklenmektedir. Paraşüt ve Nebim entegrasyonu ise geliştirme aşamasındadır.",
  },
  {
    q: 'Verilerim güvende mi?',
    a: 'Tüm veri aktarımları uçtan uca SSL şifreleme ile korunur. API anahtarlarınız hashlenerek saklanır ve hiçbir finansal veriniz üçüncü taraflarla paylaşılmaz.',
  },
  {
    q: 'Kurulum ne kadar sürer?',
    a: 'Ortalama kurulum süresi 15-30 dakikadır. Entegrasyon ekibimiz kurulum boyunca size eşlik eder ve tüm adımlarda destek sağlar.',
  },
  {
    q: 'Ücretsiz deneme imkanı var mı?',
    a: 'Evet, 14 günlük ücretsiz deneme süresi boyunca tüm entegrasyon özelliklerini test edebilirsiniz. Herhangi bir kredi kartı bilgisi gerekmez.',
  },
];

export default function AccountingIntegration() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    company: '',
    message: '',
  });
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white">
      <div className="bg-gradient-to-r from-rose-600 via-pink-600 to-purple-600 text-white">
        <div className="container mx-auto px-4 py-16">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 bg-white/20 rounded-xl">
              <Building2 className="h-8 w-8" />
            </div>
            <div>
              <h1 className="text-3xl font-bold">Muhasebe Entegrasyonu</h1>
              <p className="text-white/80 mt-1">
                Finansal hesaplamalarınızı muhasebe yazılımınızla otomatik olarak senkronize edin
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        {/* Hero Section */}
        <div className="bg-gradient-to-r from-rose-50 to-purple-50 rounded-2xl border border-rose-100 p-8 mb-12">
          <div className="max-w-3xl">
            <h2 className="text-2xl font-bold text-slate-900 mb-4">
              Hesaplamalarınız Artık Muhasebenizle Otomatik Senkronize
            </h2>
            <p className="text-slate-600 mb-6 leading-relaxed">
              FinancialCalcPro üzerinde yaptığınız tüm finansal hesaplamalar, seçtiğiniz muhasebe
              yazılımına otomatik olarak aktarılır. Vergi, KDV, maaş ve diğer tüm hesaplama
              sonuçlarınız manuel veri girişine gerek kalmadan muhasebe kayıtlarınıza eklenir.
            </p>
            <div className="flex flex-wrap gap-4">
              <Button className="bg-rose-600 hover:bg-rose-700 gap-2">
                Hemen Başlayın <ArrowRight className="h-4 w-4" />
              </Button>
              <Button variant="outline" className="border-rose-200 bg-white gap-2">
                <Phone className="h-4 w-4" /> Bizi Arayın
              </Button>
            </div>
          </div>
        </div>

        {/* Integration Grid */}
        <h2 className="text-xl font-bold text-slate-900 mb-6 flex items-center gap-2">
          <Building2 className="h-5 w-5 text-rose-500" />
          Desteklenen Muhasebe Yazılımları
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 mb-12">
          {INTEGRATIONS.map((integration) => {
            const Icon = integration.icon;
            return (
              <Card
                key={integration.name}
                className="relative hover:shadow-lg transition-shadow overflow-hidden"
              >
                {integration.status === 'coming-soon' && (
                  <div className="absolute top-3 right-3">
                    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-amber-100 text-amber-700">
                      Çok Yakında
                    </span>
                  </div>
                )}
                <CardHeader>
                  <div className="flex items-center gap-3">
                    <div
                      className={`p-2.5 rounded-lg bg-gradient-to-br ${integration.color} shadow-lg`}
                    >
                      <Icon className="h-5 w-5 text-white" />
                    </div>
                    <CardTitle className="text-lg">{integration.name}</CardTitle>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-slate-500">{integration.description}</p>
                  {integration.status === 'available' && (
                    <div className="flex items-center gap-1.5 mt-3 text-emerald-600 text-sm font-medium">
                      <CheckCircle2 className="h-4 w-4" />
                      Aktif
                    </div>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Features */}
        <h2 className="text-xl font-bold text-slate-900 mb-6 flex items-center gap-2">
          <Zap className="h-5 w-5 text-rose-500" />
          Entegrasyon Özellikleri
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 mb-12">
          {FEATURES.map((feature) => {
            const Icon = feature.icon;
            return (
              <Card key={feature.title} className="hover:shadow-md transition-shadow">
                <CardContent className="pt-6">
                  <div className="p-2.5 bg-gradient-to-br from-rose-500 to-pink-500 rounded-lg w-fit mb-4 shadow-md">
                    <Icon className="h-5 w-5 text-white" />
                  </div>
                  <h3 className="font-semibold text-slate-900 mb-2">{feature.title}</h3>
                  <p className="text-sm text-slate-500 leading-relaxed">{feature.description}</p>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* How It Works */}
        <h2 className="text-xl font-bold text-slate-900 mb-6 flex items-center gap-2">
          <Repeat className="h-5 w-5 text-rose-500" />
          Nasıl Çalışır?
        </h2>
        <div className="grid gap-6 sm:grid-cols-3 mb-12">
          {[
            {
              step: '1',
              title: 'Muhasebe Yazılımınızı Seçin',
              desc: 'Desteklenen yazılımlar listesinden muhasebe programınızı seçin ve API anahtarınızı tanımlayın.',
            },
            {
              step: '2',
              title: 'Hesaplamalarınızı Yapın',
              desc: "FinancialCalcPro'da ihtiyacınız olan finansal hesaplamaları her zamanki gibi yapmaya devam edin.",
            },
            {
              step: '3',
              title: 'Otomatik Senkronizasyon',
              desc: 'Tüm hesaplama sonuçlarınız seçtiğiniz muhasebe yazılımına otomatik olarak aktarılır.',
            },
          ].map((item) => (
            <div key={item.step} className="relative">
              <div className="bg-white rounded-xl border border-slate-200 p-6 text-center hover:shadow-lg transition-shadow">
                <div className="w-12 h-12 bg-gradient-to-br from-rose-500 to-pink-500 rounded-xl flex items-center justify-center mx-auto mb-4 shadow-lg">
                  <span className="text-white font-bold text-lg">{item.step}</span>
                </div>
                <h3 className="font-semibold text-slate-900 mb-2">{item.title}</h3>
                <p className="text-sm text-slate-500">{item.desc}</p>
              </div>
              {item.step !== '3' && (
                <ChevronRight className="hidden sm:block absolute -right-3 top-1/2 -translate-y-1/2 h-6 w-6 text-slate-300" />
              )}
            </div>
          ))}
        </div>

        {/* FAQ */}
        <h2 className="text-xl font-bold text-slate-900 mb-6 flex items-center gap-2">
          <BookOpen className="h-5 w-5 text-rose-500" />
          Sık Sorulan Sorular
        </h2>
        <div className="space-y-3 mb-12">
          {FAQ.map((item) => (
            <details
              key={item.q}
              className="bg-white rounded-xl border border-slate-200 group open:border-rose-200 open:shadow-sm transition-all"
            >
              <summary className="flex items-center justify-between p-4 cursor-pointer list-none">
                <span className="font-medium text-slate-900 group-open:text-rose-600">
                  {item.q}
                </span>
                <ChevronRight className="h-5 w-5 text-slate-400 group-open:rotate-90 transition-transform shrink-0" />
              </summary>
              <div className="px-4 pb-4">
                <p className="text-sm text-slate-600 leading-relaxed">{item.a}</p>
              </div>
            </details>
          ))}
        </div>

        {/* Contact Form */}
        <h2 className="text-xl font-bold text-slate-900 mb-6 flex items-center gap-2">
          <Send className="h-5 w-5 text-rose-500" />
          Entegrasyon Talebi Oluşturun
        </h2>
        <Card className="max-w-2xl mx-auto mb-12">
          <CardContent className="p-6">
            {submitted ? (
              <div className="text-center py-8">
                <div className="p-3 bg-green-100 rounded-full w-fit mx-auto mb-4">
                  <CheckCircle2 className="h-8 w-8 text-green-600" />
                </div>
                <h3 className="text-lg font-semibold text-slate-900 mb-2">Talebiniz Alındı!</h3>
                <p className="text-sm text-slate-500">
                  Entegrasyon ekibimiz en kısa sürede sizinle iletişime geçecektir.
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">
                      Adınız Soyadınız
                    </label>
                    <Input
                      required
                      value={formData.name}
                      onChange={(e) => setFormData((p) => ({ ...p, name: e.target.value }))}
                      placeholder="Ad Soyad"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">E-posta</label>
                    <Input
                      required
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData((p) => ({ ...p, email: e.target.value }))}
                      placeholder="ornek@firma.com"
                    />
                  </div>
                </div>
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Telefon</label>
                    <Input
                      value={formData.phone}
                      onChange={(e) => setFormData((p) => ({ ...p, phone: e.target.value }))}
                      placeholder="0555 555 55 55"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">
                      Firma Adı
                    </label>
                    <Input
                      value={formData.company}
                      onChange={(e) => setFormData((p) => ({ ...p, company: e.target.value }))}
                      placeholder="Firma Adı"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Mesajınız</label>
                  <Textarea
                    value={formData.message}
                    onChange={(e) => setFormData((p) => ({ ...p, message: e.target.value }))}
                    placeholder="Hangi muhasebe yazılımını kullanıyorsunuz? Hangi özelliklere ihtiyacınız var?"
                    rows={4}
                  />
                </div>
                <Button type="submit" className="w-full bg-rose-600 hover:bg-rose-700 gap-2">
                  <Send className="h-4 w-4" /> Gönder
                </Button>
              </form>
            )}
          </CardContent>
        </Card>

        {/* Contact Info */}
        <div className="bg-gradient-to-r from-slate-50 to-white rounded-xl border border-slate-200 p-6 mb-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-rose-100 rounded-lg">
                <Mail className="h-5 w-5 text-rose-600" />
              </div>
              <div>
                <p className="text-sm text-slate-500">E-posta</p>
                <p className="font-medium text-slate-900">entegrasyon@financialcalcpro.com</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-rose-100 rounded-lg">
                <Phone className="h-5 w-5 text-rose-600" />
              </div>
              <div>
                <p className="text-sm text-slate-500">Telefon</p>
                <p className="font-medium text-slate-900">0850 555 55 55</p>
              </div>
            </div>
            <Button variant="outline" className="border-rose-200 gap-2">
              <ExternalLink className="h-4 w-4" /> API Dokümantasyonu
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
