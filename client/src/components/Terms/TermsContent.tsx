import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { FileText, AlertTriangle, CheckCircle, Mail, Phone } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import type { SiteSettings } from '@shared/schema';

export function TermsContent() {
  const { data: settings } = useQuery<SiteSettings>({
    queryKey: ['/api/settings'],
  });

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <Card className="bg-white/90 backdrop-blur-xl shadow-xl border-0 overflow-hidden">
        <div className="h-2 bg-gradient-to-r from-amber-500 via-orange-500 to-yellow-500" />
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-xl text-slate-900">
            <FileText className="h-5 w-5 text-amber-500" />
            Giriş ve Kabul
          </CardTitle>
        </CardHeader>
        <CardContent className="prose max-w-none text-slate-600">
          <p>
            FinancialCalcPro web sitesini ve hizmetlerini kullanarak, bu Kullanım Şartları'nı
            okuduğunuzu, anladığınızı ve kabul ettiğinizi beyan etmiş sayılırsınız.
          </p>
          <p>Bu şartları kabul etmiyorsanız, lütfen sitemizi kullanmayınız.</p>
        </CardContent>
      </Card>

      <Card className="bg-white/90 backdrop-blur-xl shadow-xl border-0 overflow-hidden">
        <div className="h-2 bg-gradient-to-r from-green-500 via-emerald-500 to-teal-500" />
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-xl text-slate-900">
            <CheckCircle className="h-5 w-5 text-green-500" />
            Hizmet Kullanımı
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-slate-600">
            FinancialCalcPro, finansal hesaplama araçları sunan bir platformdur. Sitemizi
            kullanırken aşağıdaki kurallara uymanız gerekmektedir:
          </p>
          <ul className="list-disc list-inside space-y-2 text-slate-600">
            <li>Hesaplama araçlarını yalnızca yasal amaçlarla kullanabilirsiniz</li>
            <li>Hesaplama sonuçlarını profesyonel finansal tavsiye yerine geçirmemelisiniz</li>
            <li>Sistemimize zarar verebilecek faaliyetlerde bulunamazsınız</li>
            <li>Başka kullanıcıların deneyimini olumsuz etkileyemezsiniz</li>
            <li>Otomatik erişim araçları kullanamazsınız</li>
          </ul>
        </CardContent>
      </Card>

      <Card className="bg-white/90 backdrop-blur-xl shadow-xl border-0 overflow-hidden">
        <div className="h-2 bg-gradient-to-r from-red-500 via-orange-500 to-amber-500" />
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-xl text-slate-900">
            <AlertTriangle className="h-5 w-5 text-red-500" />
            Sorumluluk Reddi
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-slate-600">
            FinancialCalcPro'da sunulan hesaplama araçları ve bilgiler, yalnızca genel bilgilendirme
            amaçlıdır. Bu araçların kullanımı sonucunda elde edilen sonuçlar doğruluğu garanti
            edilmez.
          </p>
          <div className="bg-amber-50 p-4 rounded-xl border border-amber-200">
            <p className="text-sm font-semibold text-amber-800">Önemli Uyarı:</p>
            <p className="text-sm text-amber-700 mt-1">
              Sitemizdeki hesaplama araçları, profesyonel finansal, hukuki veya vergi danışmanlığı
              hizmetlerinin yerine geçmez. Önemli kararlar almadan önce uzman bir profesyonele
              danışmanızı öneririz.
            </p>
          </div>
        </CardContent>
      </Card>

      <Card className="bg-white/90 backdrop-blur-xl shadow-xl border-0 overflow-hidden">
        <div className="h-2 bg-gradient-to-r from-purple-500 via-violet-500 to-indigo-500" />
        <CardHeader>
          <CardTitle className="text-xl text-slate-900">Fikri Mülkiyet Hakları</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-slate-600">
            Sitemizdeki tüm içerik, tasarımlar, logolar ve yazılımlar FinancialCalcPro'nun veya
            lisans verenlerinin mülkiyetindedir. İçeriklerimiz, kaynak gösterilmeden kopyalanamaz,
            dağıtılamaz veya ticari amaçlarla kullanılamaz.
          </p>
        </CardContent>
      </Card>

      <Card className="bg-white/90 backdrop-blur-xl shadow-xl border-0 overflow-hidden">
        <div className="h-2 bg-gradient-to-r from-blue-500 via-cyan-500 to-teal-500" />
        <CardHeader>
          <CardTitle className="text-xl text-slate-900">Bağlantılar</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-slate-600">
            Sitemiz, üçüncü taraf web sitelerine bağlantılar içerebilir. Bu bağlantılar yalnızca
            kolaylık sağlamak amacıyla sunulmaktadır. FinancialCalcPro, bu sitelerin içeriği veya
            gizlilik uygulamaları üzerinde kontrol sahibi değildir.
          </p>
        </CardContent>
      </Card>

      <Card className="bg-white/90 backdrop-blur-xl shadow-xl border-0 overflow-hidden">
        <div className="h-2 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500" />
        <CardHeader>
          <CardTitle className="text-xl text-slate-900">Şartların Değiştirilmesi</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-slate-600">
            FinancialCalcPro, bu Kullanım Şartları'nı herhangi bir zamanda değiştirme hakkını saklı
            tutar. Değişiklikler bu sayfada yayınlandığı andan itibaren geçerli olacaktır. Sitemizi
            kullanmaya devam etmeniz, güncellenmiş şartları kabul ettiğiniz anlamına gelir.
          </p>
        </CardContent>
      </Card>

      <Card className="bg-white/90 backdrop-blur-xl shadow-xl border-0 overflow-hidden">
        <div className="h-2 bg-gradient-to-r from-cyan-500 via-blue-500 to-indigo-500" />
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-xl text-slate-900">
            <Mail className="h-5 w-5 text-cyan-500" />
            İletişim
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-slate-600 mb-4">Kullanım şartları hakkında sorularınız için:</p>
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
