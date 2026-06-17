import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Shield, Lock, Eye, FileText, Cookie, Mail, Phone, MapPin } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import type { SiteSettings } from '@shared/schema';

export function KVKKContent() {
  const { data: settings } = useQuery<SiteSettings>({
    queryKey: ['/api/settings'],
  });

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <Card className="bg-white/90 backdrop-blur-xl shadow-xl border-0 overflow-hidden">
        <div className="h-2 bg-gradient-to-r from-green-500 via-emerald-500 to-teal-500" />
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-xl text-slate-900">
            <FileText className="h-5 w-5 text-green-500" />
            Giriş
          </CardTitle>
        </CardHeader>
        <CardContent className="prose max-w-none text-slate-600">
          <p>
            Bu Gizlilik Politikası, 6698 sayılı Kişisel Verilerin Korunması Kanunu ("KVKK")
            kapsamında, platformumuz üzerinden toplanan kişisel verilerin işlenmesi, korunması ve
            saklanması hakkında bilgi vermek amacıyla hazırlanmıştır.
          </p>
        </CardContent>
      </Card>

      <Card className="bg-white/90 backdrop-blur-xl shadow-xl border-0 overflow-hidden">
        <div className="h-2 bg-gradient-to-r from-blue-500 via-cyan-500 to-teal-500" />
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-xl text-slate-900">
            <Lock className="h-5 w-5 text-blue-500" />
            Toplanan Kişisel Veriler
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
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
        </CardContent>
      </Card>

      <Card className="bg-white/90 backdrop-blur-xl shadow-xl border-0 overflow-hidden">
        <div className="h-2 bg-gradient-to-r from-purple-500 via-violet-500 to-indigo-500" />
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-xl text-slate-900">
            <Eye className="h-5 w-5 text-purple-500" />
            Kişisel Verilerin İşlenme Amaçları
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          <p className="text-slate-600">Kişisel verileriniz aşağıdaki amaçlarla işlenmektedir:</p>
          <ul className="list-disc list-inside space-y-2 text-slate-600">
            <li>Hesaplama hizmetlerinin sunulması</li>
            <li>Kullanıcı deneyiminin iyileştirilmesi</li>
            <li>İletişim taleplerinin cevaplanması</li>
            <li>Yasal yükümlülüklerin yerine getirilmesi</li>
            <li>Güvenlik önlemlerinin alınması</li>
            <li>İstatistiksel analiz ve raporlama</li>
          </ul>
        </CardContent>
      </Card>

      <Card className="bg-white/90 backdrop-blur-xl shadow-xl border-0 overflow-hidden">
        <div className="h-2 bg-gradient-to-r from-amber-500 via-orange-500 to-yellow-500" />
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-xl text-slate-900">
            <Cookie className="h-5 w-5 text-amber-500" />
            Çerez Politikası
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-slate-600">
            Web sitemiz, kullanıcı deneyimini geliştirmek için çerezler kullanmaktadır.
          </p>
          <div className="p-4 bg-slate-50 rounded-xl">
            <h3 className="font-semibold text-slate-900 mb-2">Zorunlu Çerezler</h3>
            <p className="text-sm text-slate-600">
              Site işlevselliği için gerekli olan çerezlerdir.
            </p>
          </div>
          <div className="p-4 bg-blue-50 rounded-xl">
            <h3 className="font-semibold text-slate-900 mb-2">Performans Çerezleri</h3>
            <p className="text-sm text-slate-600">Site kullanımını analiz etmek için kullanılır.</p>
          </div>
          <div className="p-4 bg-green-50 rounded-xl">
            <h3 className="font-semibold text-slate-900 mb-2">İşlevsellik Çerezleri</h3>
            <p className="text-sm text-slate-600">
              Tercihlerinizi hatırlamak için kullanılır (tema, dil vb.)
            </p>
          </div>
        </CardContent>
      </Card>

      <Card className="bg-white/90 backdrop-blur-xl shadow-xl border-0 overflow-hidden">
        <div className="h-2 bg-gradient-to-r from-red-500 via-orange-500 to-amber-500" />
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-xl text-slate-900">
            <Shield className="h-5 w-5 text-red-500" />
            Kişisel Veri Sahiplerinin Hakları
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          <p className="text-slate-600">KVKK kapsamında aşağıdaki haklara sahipsiniz:</p>
          <ul className="list-disc list-inside space-y-2 text-slate-600">
            <li>Kişisel verilerinizin işlenip işlenmediğini öğrenme</li>
            <li>Kişisel verileriniz işlenmişse buna ilişkin bilgi talep etme</li>
            <li>Kişisel verilerin işlenme amacını öğrenme</li>
            <li>Yurt içinde veya yurt dışında aktarıldığı 3. kişileri bilme</li>
            <li>
              Kişisel verilerin eksik veya yanlış işlenmiş olması hâlinde düzeltilmesini isteme
            </li>
            <li>
              KVKK'da öngörülen şartlar çerçevesinde kişisel verilerin silinmesini veya yok
              edilmesini isteme
            </li>
            <li>
              Yapılan işlemlerin, kişisel verilerin aktarıldığı üçüncü kişilere bildirilmesini
              isteme
            </li>
            <li>
              İşlenen verilerin münhasıran otomatik sistemler vasıtasıyla analiz edilmesi sonucu
              aleyhinize bir sonuç doğmasına itiraz etme
            </li>
            <li>
              Kişisel verilerin kanuna aykırı olarak işlenmesi sebebiyle zarara uğramanız hâlinde
              zararın giderilmesini talep etme
            </li>
          </ul>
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
          <p className="text-slate-600 mb-4">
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
        </CardContent>
      </Card>

      <Card className="bg-white/90 backdrop-blur-xl shadow-xl border-0 overflow-hidden">
        <div className="h-2 bg-gradient-to-r from-slate-500 via-gray-500 to-slate-400" />
        <CardHeader>
          <CardTitle className="text-xl text-slate-900">Politika Değişiklikleri</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-slate-600">
            Bu Gizlilik Politikası, yasal düzenlemelerdeki değişiklikler veya iş süreçlerimizin
            gelişmesi nedeniyle güncellenebilir. Güncellemeler bu sayfada yayınlanacaktır.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
