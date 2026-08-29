import { LegalPage, LegalSection } from '@/components/legal/LegalPage';
import { Cookie, Settings, Eye, Trash2, Shield, Mail, Phone } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import type { SiteSettings } from '@shared/schema';
import { useSEO } from '@/hooks/useSEO';

export default function CookiePolicy() {
  useSEO({
    title: 'Çerez Politikası - FinancialCalcPro',
    description:
      'FinancialCalcPro çerez politikası: sitemizde kullanılan zorunlu, performans ve pazarlama çerezleri, çerez türleri, kullanım amaçları ve çerezleri yönetme/silme yöntemleri.',
    keywords: ['çerez politikası', 'çerezler', 'cookie', 'çerez yönetimi', 'KVKK'],
    canonical: 'https://financialcalcpro.com/cerez',
  });

  const { data: settings } = useQuery<SiteSettings>({
    queryKey: ['/api/settings'],
  });

  const tocItems = [
    { id: 'cerez-nedir', title: 'Çerez Nedir?', icon: Cookie },
    { id: 'cerezi-turleri', title: 'Kullanılan Çerez Türleri', icon: Settings },
    { id: 'cerezi-yonetme', title: 'Çerezleri Yönetme', icon: Eye },
    { id: 'guvenlik', title: 'Güvenlik ve Gizlilik', icon: Shield },
    { id: 'cerezi-silme', title: 'Çerezleri Silme', icon: Trash2 },
    { id: 'iletisim', title: 'İletişim', icon: Mail },
  ];

  return (
    <LegalPage
      title="Çerez Politikası"
      description="FinancialCalcPro çerez politikası - çerezlerin nasıl kullanıldığı ve yönetildiği hakkında bilgi"
      gradientColors="from-amber-400 to-orange-500"
      icon={Cookie}
      lastUpdated="2026-04-27"
      tocItems={tocItems}
    >
      <LegalSection
        id="cerez-nedir"
        title="Çerez Nedir?"
        icon={Cookie}
        gradientColor="from-amber-500 to-orange-500"
      >
        <p>
          Çerezler (Cookies), web sitemizi ziyaret ettiğinizde tarayıcınız aracılığıyla cihazınıza
          kaydedilen küçük metin dosyalarıdır. Bu dosyalar, sitemizin doğru şekilde çalışmasını
          sağlar ve kullanıcı deneyimini iyileştirir.
        </p>
      </LegalSection>

      <LegalSection
        id="cerezi-turleri"
        title="Kullanılan Çerez Türleri"
        icon={Settings}
        gradientColor="from-blue-500 to-cyan-500"
      >
        <div className="space-y-4">
          <div className="p-4 bg-slate-50 rounded-xl border-l-4 border-slate-600">
            <h3 className="font-semibold text-slate-900 mb-2">Zorunlu Çerezler</h3>
            <p className="text-sm text-slate-600">
              Siteimizin temel işlevleri için gerekli olan çerezlerdir. Bu çerezler olmadan site
              düzgün çalışamaz. Bu çerezler devre dışı bırakılamaz.
            </p>
          </div>
          <div className="p-4 bg-blue-50 rounded-xl border-l-4 border-blue-500">
            <h3 className="font-semibold text-slate-900 mb-2">Performans Çerezleri</h3>
            <p className="text-sm text-slate-600">
              Ziyaretçilerin sitemizi nasıl kullandığını anlamamıza yardımcı olan anonim veriler
              toplar. Bu veriler, site performansını iyileştirmek için kullanılır.
            </p>
          </div>
          <div className="p-4 bg-green-50 rounded-xl border-l-4 border-green-500">
            <h3 className="font-semibold text-slate-900 mb-2">İşlevsellik Çerezleri</h3>
            <p className="text-sm text-slate-600">
              Tercihlerinizi (dil, tema, bir önceki sayfa vb.) hatırlamamızı sağlar. Bu çerezler,
              kişiselleştirilmiş bir deneyim sunar.
            </p>
          </div>
          <div className="p-4 bg-purple-50 rounded-xl border-l-4 border-purple-500">
            <h3 className="font-semibold text-slate-900 mb-2">Hedefleme Çerezleri</h3>
            <p className="text-sm text-slate-600">
              İlgi alanlarınıza uygun reklamlar göstermek için kullanılabilir. Bu çerezler, reklam
              verenler tarafından tarama geçmişinize göre kişiselleştirilmiş içerik sunmak için
              kullanılır.
            </p>
          </div>
        </div>
      </LegalSection>

      <LegalSection
        id="cerezi-yonetme"
        title="Çerezleri Yönetme"
        icon={Eye}
        gradientColor="from-purple-500 to-violet-500"
      >
        <div className="space-y-4">
          <p className="text-slate-600">
            Çerez tercihlerinizi tarayıcınızın ayarlarından yönetebilirsiniz. Aşağıdaki adımlar
            yaygın tarayıcılar için çerez yönetimini göstermektedir:
          </p>
          <div className="bg-slate-50 p-4 rounded-xl space-y-3">
            <div className="p-3 bg-white rounded-lg">
              <p className="font-medium text-sm text-slate-900">Google Chrome</p>
              <p className="text-xs text-slate-500">
                Ayarlar → Gizlilik ve Güvenlik → Çerezler ve diğer site verileri
              </p>
            </div>
            <div className="p-3 bg-white rounded-lg">
              <p className="font-medium text-sm text-slate-900">Mozilla Firefox</p>
              <p className="text-xs text-slate-500">
                Ayarlar → Gizlilik ve Güvenlik → Çerezler ve Site Verileri
              </p>
            </div>
            <div className="p-3 bg-white rounded-lg">
              <p className="font-medium text-sm text-slate-900">Safari</p>
              <p className="text-xs text-slate-500">
                Tercihler → Gizlilik → Çerezler ve Web Sitesi Verileri
              </p>
            </div>
            <div className="p-3 bg-white rounded-lg">
              <p className="font-medium text-sm text-slate-900">Microsoft Edge</p>
              <p className="text-xs text-slate-500">Ayarlar → Çerezler ve Site İzinleri</p>
            </div>
          </div>
          <p className="text-slate-600">
            Tüm çerezleri engellemeyi seçerseniz, sitemizin bazı bölümleri düzgün çalışmayabilir.
          </p>
        </div>
      </LegalSection>

      <LegalSection
        id="guvenlik"
        title="Güvenlik ve Gizlilik"
        icon={Shield}
        gradientColor="from-green-500 to-emerald-500"
      >
        <p className="text-slate-600">
          Çerezler, bilgisayarınıza zarar vermez ve virüs taşımaz. Çerezler yalnızca sizin
          verdiğiniz bilgileri veya tarama aktivitelerinizi içerir. Çerezler aracılığıyla kişisel
          bilgilerinize erişemeyiz.
        </p>
      </LegalSection>

      <LegalSection
        id="cerezi-silme"
        title="Çerezleri Silme"
        icon={Trash2}
        gradientColor="from-red-500 to-orange-500"
      >
        <p className="text-slate-600">
          Tarayıcınızın geçmiş ayarlarından çerezleri silebilirsiniz. Ayrıca tarayıcınızı "gizli
          mod" veya "incognito mod"unda kullanarak çerez kaydedilmesini engelleyebilirsiniz.
        </p>
      </LegalSection>

      <LegalSection
        id="iletisim"
        title="İletişim"
        icon={Mail}
        gradientColor="from-cyan-500 to-blue-500"
      >
        <div className="space-y-4">
          <p className="text-slate-600">Çerez politikamız hakkında sorularınız için:</p>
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
