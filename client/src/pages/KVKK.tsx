import { LegalPage, LegalSection } from '@/components/legal/LegalPage';
import { FileText, Lock, Eye, Cookie, Shield, Mail, Phone, MapPin } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import type { SiteSettings } from '@shared/schema';
import { useSEO } from '@/hooks/useSEO';

export default function KVKK() {
  useSEO({
    title: 'KVKK Aydınlatma Metni - FinancialCalcPro',
    description:
      '6698 sayılı Kişisel Verilerin Korunması Kanunu kapsamında FinancialCalcPro üzerinden toplanan kişisel verilerin işlenmesi, korunması ve haklarınız.',
    keywords: ['KVKK', 'kişisel veri', '6698', 'aydınlatma metni', 'gizlilik'],
    canonical: 'https://financialcalcpro.com/kvkk',
  });

  const { data: settings } = useQuery<SiteSettings>({
    queryKey: ['/api/settings'],
  });

  const tocItems = [
    { id: 'giris', title: 'Giriş', icon: FileText },
    { id: 'kisisel-veriler', title: 'Toplanan Kişisel Veriler', icon: Lock },
    { id: 'isleme-amaclari', title: 'Kişisel Verilerin İşlenme Amaçları', icon: Eye },
    { id: 'cerez-politikasi', title: 'Çerez Politikası', icon: Cookie },
    { id: 'haklar', title: 'Kişisel Veri Sahiplerinin Hakları', icon: Shield },
    { id: 'iletisim', title: 'İletişim', icon: Mail },
    { id: 'degisiklikler', title: 'Politika Değişiklikleri', icon: FileText },
  ];

  return (
    <LegalPage
      title="KVKK - Kişisel Verilerin Korunması"
      description="6698 sayılı Kişisel Verilerin Korunması Kanunu (KVKK) kapsamında, platformumuz üzerinden toplanan kişisel verilerin işlenmesi, korunması ve saklanması hakkında bilgi."
      gradientColors="from-green-500 via-emerald-500 to-teal-500"
      icon={FileText}
      lastUpdated="2026-04-27"
      tocItems={tocItems}
    >
      <LegalSection
        id="giris"
        title="Giriş"
        icon={FileText}
        gradientColor="from-green-500 via-emerald-500 to-teal-500"
      >
        <p>
          Bu Gizlilik Politikası, 6698 sayılı Kişisel Verilerin Korunması Kanunu ("KVKK")
          kapsamında, platformumuz üzerinden toplanan kişisel verilerin işlenmesi, korunması ve
          saklanması hakkında bilgi vermek amacıyla hazırlanmıştır.
        </p>
      </LegalSection>

      <LegalSection
        id="kisisel-veriler"
        title="Toplanan Kişisel Veriler"
        icon={Lock}
        gradientColor="from-blue-500 via-cyan-500 to-teal-500"
      >
        <div className="space-y-4">
          <div className="p-4 bg-slate-50 rounded-xl">
            <h3 className="font-semibold text-slate-900 mb-2">Kimlik Bilgileri</h3>
            <p className="text-sm text-slate-600">
              Ad, soyad, T.C. kimlik numarası (gerekli durumlarda)
            </p>
          </div>
          <div className="p-4 bg-blue-50 rounded-xl">
            <h3 className="font-semibold text-slate-900 mb-2">İletişim Bilgileri</h3>
            <p className="text-sm text-slate-600">
              E-posta adresi, telefon numarası, adres bilgileri
            </p>
          </div>
          <div className="p-4 bg-green-50 rounded-xl">
            <h3 className="font-semibold text-slate-900 mb-2">İşlem Güvenliği Bilgileri</h3>
            <p className="text-sm text-slate-600">IP adresi, çerez kayıtları, tarayıcı bilgileri</p>
          </div>
        </div>
      </LegalSection>

      <LegalSection
        id="isleme-amaclari"
        title="Kişisel Verilerin İşlenme Amaçları"
        icon={Eye}
        gradientColor="from-purple-500 via-violet-500 to-indigo-500"
      >
        <p className="text-slate-600">Kişisel verileriniz aşağıdaki amaçlarla işlenmektedir:</p>
        <ul className="list-disc list-inside space-y-2 text-slate-600">
          <li>Hesaplama hizmetlerinin sunulması</li>
          <li>Kullanıcı deneyiminin iyileştirilmesi</li>
          <li>İletişim taleplerinin cevaplanması</li>
          <li>Yasal yükümlülüklerin yerine getirilmesi</li>
          <li>Güvenlik önlemlerinin alınması</li>
          <li>İstatistiksel analiz ve raporlama</li>
        </ul>
      </LegalSection>

      <LegalSection
        id="cerez-politikasi"
        title="Çerez Politikası"
        icon={Cookie}
        gradientColor="from-amber-500 via-orange-500 to-yellow-500"
      >
        <p className="text-slate-600">
          Web sitemiz, kullanıcı deneyimini geliştirmek için çerezler kullanmaktadır.
        </p>
        <div className="p-4 bg-slate-50 rounded-xl mt-4">
          <h3 className="font-semibold text-slate-900 mb-2">Zorunlu Çerezler</h3>
          <p className="text-sm text-slate-600">
            Site işlevselliği için gerekli olan çerezlerdir. Bu çerezler olmadan site düzgün
            çalışamaz.
          </p>
        </div>
        <div className="p-4 bg-blue-50 rounded-xl mt-2">
          <h3 className="font-semibold text-slate-900 mb-2">Performans Çerezleri</h3>
          <p className="text-sm text-slate-600">
            Ziyaretçilerin sitemizi nasıl kullandığını anlamamıza yardımcı olan anonim veriler
            toplar. Bu veriler, site performansını iyileştirmek için kullanılır.
          </p>
        </div>
      </LegalSection>

      <LegalSection
        id="haklar"
        title="Kişisel Veri Sahiplerinin Hakları"
        icon={Shield}
        gradientColor="from-red-500 via-orange-500 to-amber-500"
      >
        <p className="text-slate-600">KVKK kapsamında aşağıdaki haklara sahipsiniz:</p>
        <ul className="list-disc list-inside space-y-2 text-slate-600">
          <li>Kişisel verilerinizin işlenip işlenmediğini öğrenme</li>
          <li>Kişisel verileriniz işlenmişse buna ilişkin bilgi talep etme</li>
          <li>Kişisel verilerin işlenme amacını öğrenme</li>
          <li>Yurt içinde veya yurt dışında aktarıldığı 3. kişileri bilme</li>
          <li>Kişisel verilerin eksik veya yanlış işlenmiş olması hâlinde düzeltilmesini isteme</li>
          <li>
            KVKK'da öngörülen şartlar çerçevesinde kişisel verilerin silinmesini veya yok edilmesini
            isteme
          </li>
          <li>
            İşlenen verilerin münhasıran otomatik sistemler vasıtasıyla analiz edilmesi sonucu
            aleyhinize bir sonucun doğmasına itiraz etme
          </li>
          <li>
            Kişisel verilerin kanuna aykırı olarak işlenmesi sebebiyle zarara uğramanız hâlinde
            zararın giderilmesini talep etme
          </li>
        </ul>
      </LegalSection>

      <LegalSection
        id="iletisim"
        title="İletişim"
        icon={Mail}
        gradientColor="from-cyan-500 via-blue-500 to-indigo-500"
      >
        <div className="space-y-4">
          <p className="text-slate-600">
            KVKK kapsamındaki haklarınızı kullanmak veya sorularınız için bizimle iletişime
            geçebilirsiniz:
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
            {settings?.contactAddress && (
              <div className="flex items-center gap-2 p-3 bg-slate-50 rounded-xl">
                <MapPin className="h-4 w-4 text-green-500" />
                <span>
                  <strong>Adres:</strong> {settings.contactAddress}
                </span>
              </div>
            )}
          </div>
        </div>
      </LegalSection>

      <LegalSection
        id="degisiklikler"
        title="Politika Değişiklikleri"
        icon={FileText}
        gradientColor="from-slate-500 via-gray-500 to-slate-400"
      >
        <p className="text-slate-600">
          Bu Gizlilik Politikası, yasal düzenlemelerdeki değişiklikler veya iş süreçlerimizin
          gelişmesi nedeniyle güncellenebilir. Güncellemeler bu sayfada yayınlanacaktır.
        </p>
      </LegalSection>
    </LegalPage>
  );
}
