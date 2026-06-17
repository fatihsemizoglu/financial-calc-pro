import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Settings, Shield, Eye, Trash2, Mail, Phone } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import type { SiteSettings } from '@shared/schema';

export function CookieContent() {
  const { data: settings } = useQuery<SiteSettings>({
    queryKey: ['/api/settings'],
  });

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <Card className="bg-white/90 backdrop-blur-xl shadow-xl border-0 overflow-hidden">
        <div className="h-2 bg-gradient-to-r from-amber-500 via-orange-500 to-yellow-500" />
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-xl text-slate-900">
            <Eye className="h-5 w-5 text-amber-500" />
            Çerez Nedir?
          </CardTitle>
        </CardHeader>
        <CardContent className="prose max-w-none text-slate-600">
          <p>
            Çerezler (Cookies), web sitemizi ziyaret ettiğinizde tarayıcınız aracılığıyla cihazınıza
            kaydedilen küçük metin dosyalarıdır. Bu dosyalar, sitemizin doğru şekilde çalışmasını
            sağlar ve kullanıcı deneyimini iyileştirir.
          </p>
        </CardContent>
      </Card>

      <Card className="bg-white/90 backdrop-blur-xl shadow-xl border-0 overflow-hidden">
        <div className="h-2 bg-gradient-to-r from-blue-500 via-cyan-500 to-teal-500" />
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-xl text-slate-900">
            <Eye className="h-5 w-5 text-blue-500" />
            Kullandığımız Çerez Türleri
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="p-4 bg-slate-50 rounded-xl border-l-4 border-slate-600">
            <h3 className="font-semibold text-slate-900 mb-2">Zorunlu Çerezler</h3>
            <p className="text-sm text-slate-600">
              Sitemizin temel işlevleri için gerekli olan çerezlerdir. Bu çerezler olmadan site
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
        </CardContent>
      </Card>

      <Card className="bg-white/90 backdrop-blur-xl shadow-xl border-0 overflow-hidden">
        <div className="h-2 bg-gradient-to-r from-purple-500 via-violet-500 to-indigo-500" />
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-xl text-slate-900">
            <Settings className="h-5 w-5 text-purple-500" />
            Çerezleri Yönetme
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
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
        </CardContent>
      </Card>

      <Card className="bg-white/90 backdrop-blur-xl shadow-xl border-0 overflow-hidden">
        <div className="h-2 bg-gradient-to-r from-green-500 via-emerald-500 to-teal-500" />
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-xl text-slate-900">
            <Shield className="h-5 w-5 text-green-500" />
            Güvenlik ve Gizlilik
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-slate-600">
            Çerezler, bilgisayarınıza zarar vermez ve virüs taşımaz. Çerezler yalnızca sizin
            verdiğiniz bilgileri veya tarama aktivitelerinizi içerir. Çerezler aracılığıyla kişisel
            bilgilerinize erişemeyiz.
          </p>
        </CardContent>
      </Card>

      <Card className="bg-white/90 backdrop-blur-xl shadow-xl border-0 overflow-hidden">
        <div className="h-2 bg-gradient-to-r from-red-500 via-orange-500 to-amber-500" />
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-xl text-slate-900">
            <Trash2 className="h-5 w-5 text-red-500" />
            Çerezleri Silme
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-slate-600">
            Tarayıcınızın geçmiş ayarlarından çerezleri silebilirsiniz. Ayrıca tarayıcınızı "gizli
            mod" veya "incognito mod"unda kullanarak çerez kaydedilmesini engelleyebilirsiniz.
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
          <p className="text-slate-600 mb-4">Çerez politikamız hakkında sorularınız için:</p>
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
