import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Shield, Lock, Eye, FileText, Mail, Phone } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import type { SiteSettings } from '@shared/schema';

export function PrivacyContent() {
  const { data: settings } = useQuery<SiteSettings>({
    queryKey: ['/api/settings'],
  });

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <Card className="bg-white/90 backdrop-blur-xl shadow-xl border-0 overflow-hidden">
        <div className="h-2 bg-gradient-to-r from-blue-500 via-cyan-500 to-indigo-500" />
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-xl text-slate-900">
            <FileText className="h-5 w-5 text-blue-500" />
            Giriş
          </CardTitle>
        </CardHeader>
        <CardContent className="prose max-w-none text-slate-600">
          <p>
            FinancialCalcPro olarak, gizliliğinize büyük önem veriyoruz. Bu Gizlilik Politikası, web
            sitemizi kullanırken kişisel verilerinizin nasıl toplandığı, kullanıldığı ve korunduğu
            hakkında sizi bilgilendirmek amacıyla hazırlanmıştır.
          </p>
          <p>Sitemizi kullanarak bu politikada belirtilen uygulamaları kabul etmiş sayılırsınız.</p>
        </CardContent>
      </Card>

      <Card className="bg-white/90 backdrop-blur-xl shadow-xl border-0 overflow-hidden">
        <div className="h-2 bg-gradient-to-r from-cyan-500 via-blue-500 to-indigo-500" />
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-xl text-slate-900">
            <Eye className="h-5 w-5 text-cyan-500" />
            Toplanan Bilgiler
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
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
        </CardContent>
      </Card>

      <Card className="bg-white/90 backdrop-blur-xl shadow-xl border-0 overflow-hidden">
        <div className="h-2 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500" />
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-xl text-slate-900">
            <Shield className="h-5 w-5 text-indigo-500" />
            Bilgilerin Kullanımı
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          <p className="text-slate-600">Toplanan bilgiler aşağıdaki amaçlarla kullanılmaktadır:</p>
          <ul className="list-disc list-inside space-y-2 text-slate-600">
            <li>Hizmetlerimizi sunmak ve iyileştirmek</li>
            <li>Kullanıcı hesaplarını yönetmek</li>
            <li>İletişim taleplerini yanıtlamak</li>
            <li>Yasal yükümlülükleri yerine getirmek</li>
            <li>Güvenliği sağlamak ve kötüye kullanımı önlemek</li>
          </ul>
        </CardContent>
      </Card>

      <Card className="bg-white/90 backdrop-blur-xl shadow-xl border-0 overflow-hidden">
        <div className="h-2 bg-gradient-to-r from-green-500 via-emerald-500 to-teal-500" />
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-xl text-slate-900">
            <Lock className="h-5 w-5 text-green-500" />
            Verilerin Korunması
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-slate-600">
            Kişisel verileriniz, endüstri standardı güvenlik önlemleri kullanılarak korunmaktadır.
            Verileriniz şifrelenmiş bağlantılar üzerinden iletilir ve güvenli sunucularda saklanır.
            Ancak, internet üzerinden hiçbir veri iletimi %100 güvenli olmadığından, mutlak güvenlik
            garanti edilemez.
          </p>
        </CardContent>
      </Card>

      <Card className="bg-white/90 backdrop-blur-xl shadow-xl border-0 overflow-hidden">
        <div className="h-2 bg-gradient-to-r from-amber-500 via-orange-500 to-red-500" />
        <CardHeader>
          <CardTitle className="text-xl text-slate-900">Üçüncü Taraf Paylaşımı</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-slate-600">
            Kişisel verileriniz, yasal zorunluluklar dışında üçüncü taraflarla paylaşılmamaktadır.
            Analiz hizmetleri için kullanılan sağlayıcılar anonim verilerle çalışmaktadır.
          </p>
        </CardContent>
      </Card>

      <Card className="bg-white/90 backdrop-blur-xl shadow-xl border-0 overflow-hidden">
        <div className="h-2 bg-gradient-to-r from-purple-500 via-violet-500 to-indigo-500" />
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-xl text-slate-900">
            <Mail className="h-5 w-5 text-purple-500" />
            İletişim
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-slate-600 mb-4">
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
        </CardContent>
      </Card>
    </div>
  );
}
