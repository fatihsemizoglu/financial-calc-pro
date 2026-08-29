import { LegalPage, LegalSection } from '@/components/legal/LegalPage';
import { FileText, Eye, Shield, Lock, Mail, Phone } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import type { SiteSettings } from '@shared/schema';
import { useSEO } from '@/hooks/useSEO';

export default function PrivacyPolicy() {
  useSEO({
    title: 'Gizlilik Politikası - FinancialCalcPro',
    description:
      'FinancialCalcPro gizlilik politikası: web sitemizi kullanırken kişisel verilerinizin nasıl toplandığı, kullanıldığı, korunduğu ve üçüncü taraflarla paylaşıldığı hakkında bilgi.',
    keywords: ['gizlilik politikası', 'kişisel veri', 'çerez', 'KVKK', 'veri koruma'],
    canonical: 'https://financialcalcpro.com/gizlilik',
  });

  const { data: settings } = useQuery<SiteSettings>({
    queryKey: ['/api/settings'],
  });

  const tocItems = [
    { id: 'giris', title: 'Giriş', icon: FileText },
    { id: 'toplanan-bilgiler', title: 'Toplanan Bilgiler', icon: Eye },
    { id: 'kullanim', title: 'Bilgilerin Kullanımı', icon: Lock },
    { id: 'korumma', title: 'Verilerin Korunması', icon: Shield },
    { id: 'ucuncu-taraf', title: 'Üçüncü Taraf Paylaşımı', icon: FileText },
    { id: 'iletisim', title: 'İletişim', icon: Mail },
  ];

  return (
    <LegalPage
      title="Gizlilik Politikası"
      description="FinancialCalcPro olarak, gizliliğinize büyük önem veriyoruz. Bu Gizlilik Politikası, web sitemizi kullanırken kişisel verilerinizin nasıl toplandığı, kullanıldığı ve korunduğu hakkında sizi bilgilendirmek amacıyla hazırlanmıştır."
      gradientColors="from-blue-500 via-cyan-500 to-indigo-500"
      icon={FileText}
      lastUpdated="2026-04-27"
      tocItems={tocItems}
    >
      <LegalSection
        id="giris"
        title="Giriş"
        icon={FileText}
        gradientColor="from-blue-500 via-cyan-500 to-indigo-500"
      >
        <p>
          FinancialCalcPro olarak, gizliliğinize büyük önem veriyoruz. Bu Gizlilik Politikası, web
          sitemizi kullanırken kişisel verilerinizin nasıl toplandığı, kullanıldığı ve korunduğu
          hakkında sizi bilgilendirmek amacıyla hazırlanmıştır.
        </p>
        <p>Sitemizi kullanarak bu politikada belirtilen uygulamaları kabul etmiş sayılırsınız.</p>
      </LegalSection>

      <LegalSection
        id="toplanan-bilgiler"
        title="Toplanan Bilgiler"
        icon={Eye}
        gradientColor="from-cyan-500 via-blue-500 to-indigo-500"
      >
        <div className="space-y-4">
          <div className="p-4 bg-slate-50 rounded-xl">
            <h3 className="font-semibold text-slate-900 mb-2">Kişisel Bilgiler</h3>
            <p className="text-sm text-slate-600">
              Ad, soyad, e-posta adresi, telefon numarası gibi kimlik bilgileriniz
            </p>
          </div>
          <div className="p-4 bg-slate-50 rounded-xl">
            <h3 className="font-semibold text-slate-900 mb-2">Kullanım Verileri</h3>
            <p className="text-sm text-slate-600">
              IP adresi, tarayıcı türü, işletim sistemi, ziyaret edilen sayfalar
            </p>
          </div>
          <div className="p-4 bg-slate-50 rounded-xl">
            <h3 className="font-semibold text-slate-900 mb-2">Çerezler</h3>
            <p className="text-sm text-slate-600">
              Oturum yönetimi ve kullanıcı deneyimi için çerezler kullanılmaktadır
            </p>
          </div>
        </div>
      </LegalSection>

      <LegalSection
        id="kullanim"
        title="Bilgilerin Kullanımı"
        icon={Lock}
        gradientColor="from-indigo-500 via-purple-500 to-pink-500"
      >
        <p className="text-slate-600">Toplanan bilgiler aşağıdaki amaçlarla kullanılmaktadır:</p>
        <ul className="list-disc list-inside space-y-2 text-slate-600">
          <li>Hizmetlerimizi sunmak ve iyileştirmek</li>
          <li>Kullanıcı hesaplarını yönetmek</li>
          <li>İletişim taleplerini yanıtlamak</li>
          <li>Yasal yükümlülükleri yerine getirmek</li>
          <li>Güvenliği sağlamak ve kötüye kullanımı önlemek</li>
        </ul>
      </LegalSection>

      <LegalSection
        id="korumma"
        title="Verilerin Korunması"
        icon={Shield}
        gradientColor="from-green-500 via-emerald-500 to-teal-500"
      >
        <p className="text-slate-600">
          Kişisel verileriniz, endüstri standardı güvenlik önlemleri kullanılarak korunmaktadır.
          Verileriniz şifrelenmiş bağlantılar üzerinden iletilir ve güvenli sunucularda saklanır.
          Ancak, internet üzerinden hiçbir veri iletimi %100 güvenli olmadığından, mutlak güvenlik
          garanti edilemez.
        </p>
      </LegalSection>

      <LegalSection
        id="ucuncu-taraf"
        title="Üçüncü Taraf Paylaşımı"
        icon={FileText}
        gradientColor="from-amber-500 via-orange-500 to-yellow-500"
      >
        <p className="text-slate-600">
          Kişisel verileriniz, yasal zorunluluklar dışında üçüncü taraflarla paylaşılmamaktadır.
          Analiz hizmetleri için kullanılan sağlayıcılar anonim verilerle çalışmaktadır.
        </p>
      </LegalSection>

      <LegalSection
        id="iletisim"
        title="İletişim"
        icon={Mail}
        gradientColor="from-cyan-500 via-blue-500 to-indigo-500"
      >
        <div className="space-y-4">
          <p className="text-slate-600">
            Gizlilik politikamız hakkında sorularınız için bizimle iletişime geçebilirsiniz:
          </p>
          <div className="space-y-3 text-slate-600">
            {settings?.contactEmail && (
              <a
                href={`mailto:${settings.contactEmail}`}
                className="flex items-center gap-2 hover:text-green-600 transition-colors p-3 bg-slate-50 rounded-xl"
              >
                <Mail className="h-4 w-4 text-green-500" />
                <span>
                  <strong>E-posta:</strong> {settings.contactEmail}
                </span>
              </a>
            )}
            {settings?.contactPhone && (
              <a
                href={`tel:${settings.contactPhone.replace(/\s/g, '')}`}
                className="flex items-center gap-2 hover:text-green-600 transition-colors p-3 bg-slate-50 rounded-xl"
              >
                <Phone className="h-4 w-4 text-green-500" />
                <span>
                  <strong>Telefon:</strong> {settings.contactPhone}
                </span>
              </a>
            )}
          </div>
        </div>
      </LegalSection>
    </LegalPage>
  );
}
