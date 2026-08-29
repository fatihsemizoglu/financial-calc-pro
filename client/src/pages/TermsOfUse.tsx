import { LegalPage, LegalSection } from '@/components/legal/LegalPage';
import { FileText, Scale, AlertTriangle, CheckCircle, Mail, Phone } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import type { SiteSettings } from '@shared/schema';
import { useSEO } from '@/hooks/useSEO';

export default function TermsOfUse() {
  useSEO({
    title: 'Kullanım Şartları - FinancialCalcPro',
    description:
      'FinancialCalcPro web sitesi ve hizmetlerinin kullanım şartları: hizmet kapsamı, sorumluluk reddi, fikri mülkiyet hakları, bağlantı politikası ve değişiklikler.',
    keywords: ['kullanım şartları', 'hizmet şartları', 'sorumluluk reddi', 'fikri mülkiyet'],
    canonical: 'https://financialcalcpro.com/kullanim',
  });

  const { data: settings } = useQuery<SiteSettings>({
    queryKey: ['/api/settings'],
  });

  const tocItems = [
    { id: 'giris', title: 'Giriş ve Kabul', icon: FileText },
    { id: 'hizmet', title: 'Hizmet Kullanımı', icon: CheckCircle },
    { id: 'sorumluluk', title: 'Sorumluluk Reddi', icon: AlertTriangle },
    { id: 'fikri', title: 'Fikri Mulkiyet Hakları', icon: Scale },
    { id: 'baglantilar', title: 'Bağlantılar', icon: FileText },
    { id: 'degisiklikler', title: 'Şartların Değiştirilmesi', icon: FileText },
    { id: 'iletisim', title: 'İletişim', icon: Mail },
  ];

  return (
    <LegalPage
      title="Kullanım Şartları"
      description="FinancialCalcPro web sitesi ve hizmetlerini kullanarak, bu Kullanım Şartları'nı okuduğunuzu, anladığınızı ve kabul ettiğinizi beyan etmiş sayılırsınız."
      gradientColors="from-amber-500 via-orange-500 to-yellow-500"
      icon={FileText}
      lastUpdated="2026-04-27"
      tocItems={tocItems}
    >
      <LegalSection
        id="giris"
        title="Giriş ve Kabul"
        icon={FileText}
        gradientColor="from-amber-500 via-orange-500 to-yellow-500"
      >
        <p>
          FinancialCalcPro web sitesini ve hizmetlerini kullanarak, bu Kullanım Şartları'nı
          okuduğunuzu, anladığınızı ve kabul ettiğinizi beyan etmiş sayılırsınız.
        </p>
        <p>Bu şartları kabul etmiyorsanız, lütfen sitemizi kullanmayınız.</p>
      </LegalSection>

      <LegalSection
        id="hizmet"
        title="Hizmet Kullanımı"
        icon={CheckCircle}
        gradientColor="from-green-500 via-emerald-500 to-teal-500"
      >
        <p className="text-slate-600">
          FinancialCalcPro, finansal hesaplama araçları sunan bir platformdur. Sitemizi kullanırken
          aşağıdaki kurallara uymanız gerekmektedir:
        </p>
        <ul className="list-disc list-inside space-y-2 text-slate-600">
          <li>Hesaplama araçlarını yalnızca yasal amaçlarla kullanabilirsiniz</li>
          <li>Hesaplama sonuçlarını profesyonel finansal tavsiye yerine geçirmeyiniz</li>
          <li>Sistemize zarar verebilecek faaliyetlerde bulunamazsınız</li>
          <li>Başka kullanıcıların deneyimini olumsuz etkileyemezsiniz</li>
          <li>Otomatik erişim araçları kullanamazsınız</li>
        </ul>
      </LegalSection>

      <LegalSection
        id="sorumluluk"
        title="Sorumluluk Reddi"
        icon={AlertTriangle}
        gradientColor="from-red-500 via-orange-500 to-amber-500"
      >
        <p className="text-slate-600">
          FinancialCalcPro'da sunulan hesaplama araçları ve bilgiler, yalnızca genel bilgilendirme
          amaçlıdır. Bu araçların kullanımı sonucunda elde edilen sonuçlar doğruluğu garanti
          edilmez.
        </p>
        <div className="bg-amber-50 p-4 rounded-xl border border-amber-200 mt-4">
          <p className="text-sm font-medium text-amber-800">Önemli Uyarı:</p>
          <p className="text-sm text-amber-700 mt-1">
            Sitemizdeki hesaplama araçları, profesyonel finansal, hukuki veya vergi danışmanlığı
            hizmetlerinin yerine geçmez. Önemli kararlar almadan önce uzman bir profesyonele
            danışmanızı öneririz.
          </p>
        </div>
      </LegalSection>

      <LegalSection
        id="fikri"
        title="Fikri Mulkiyet Hakları"
        icon={Scale}
        gradientColor="from-purple-500 via-violet-500 to-indigo-500"
      >
        <p className="text-slate-600">
          Sitemizdeki tüm içerik, tasarımlar, logolar ve yazılımlar FinancialCalcPro'nun veya lisans
          verenlerinin mülkiyetindedir. İçeriklerimiz, kaynak gösterilmeden kopyalanamaz,
          dağıtılamaz veya ticari amaçlarla kullanılamaz.
        </p>
      </LegalSection>

      <LegalSection
        id="baglantilar"
        title="Bağlantılar"
        icon={FileText}
        gradientColor="from-blue-500 via-cyan-500 to-teal-500"
      >
        <p className="text-slate-600">
          Sitemiz, üçüncü taraf web sitelerine bağlantılar içerebilir. Bu bağlantılar yalnızca
          kolaylık sağlamak amacıyla sunulmaktadır. FinancialCalcPro, bu sitelerin içeriği veya
          gizlilik uygulamaları üzerinde kontrol sahibi değildir.
        </p>
      </LegalSection>

      <LegalSection
        id="degisiklikler"
        title="Şartların Değiştirilmesi"
        icon={FileText}
        gradientColor="from-slate-500 via-gray-500 to-slate-400"
      >
        <p className="text-slate-600">
          FinancialCalcPro, bu Kullanım Şartları'nı herhangi bir zamanda değiştirme hakkını saklı
          tutar. Değişiklikler bu sayfada yayınlandığı andan itibaren geçerli olacaktır. Sitemizi
          kullanmaya devam etmeniz, güncellenmiş şartları kabul ettiğiniz anlamına gelir.
        </p>
      </LegalSection>

      <LegalSection
        id="iletisim"
        title="İletişim"
        icon={Mail}
        gradientColor="from-cyan-500 via-blue-500 to-indigo-500"
      >
        <div className="space-y-4">
          <p className="text-slate-600">Kullanım şartları hakkında sorularınız için:</p>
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
