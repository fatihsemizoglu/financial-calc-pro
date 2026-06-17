import { useSettings, type FooterSettings } from '@/contexts/SettingsContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';
import {
  Copyright,
  Mail,
  Phone,
  MapPin,
  Facebook,
  Twitter,
  Linkedin,
  Instagram,
  Youtube,
  Link,
  RotateCcw,
  Sparkles,
  Globe,
  MessageCircle,
  Eye,
  ExternalLink,
} from 'lucide-react';

export function SettingsFooterEnhanced() {
  const {
    siteSettings,
    setSiteSettings,
    social,
    contact,
    saveSettings,
    resetAllSettings,
    hasChanges,
    isSaving,
  } = useSettings();

  // Get footerSettings with proper typing - only footer text and about text
  const footerSettings: FooterSettings = {
    footerText: siteSettings?.footerSettings?.footerText || '',
    aboutText: siteSettings?.footerSettings?.aboutText || '',
    // Contact info comes from central contact settings
    contactEmail: contact.email || '',
    contactPhone: contact.phone || '',
    contactAddress: contact.address || '',
  };

  const updateFooter = (updates: Partial<FooterSettings>) => {
    setSiteSettings({
      footerSettings: { ...footerSettings, ...updates },
    });
  };

  return (
    <div className="space-y-6">
      {/* Modern Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 bg-gradient-to-r from-emerald-600/10 via-teal-600/10 to-cyan-600/10 rounded-3xl border border-emerald-200/50">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-gradient-to-br from-emerald-500 to-cyan-500 rounded-2xl shadow-lg">
            <Globe className="h-6 w-6 text-white" />
          </div>
          <div>
            <h2 className="text-2xl font-bold bg-gradient-to-r from-emerald-600 to-cyan-600 bg-clip-text text-transparent">
              Footer Ayarları
            </h2>
            <p className="text-muted-foreground">Footer bölümünü özelleştirin</p>
          </div>
        </div>
        <div className="flex gap-3">
          <Button
            variant="outline"
            onClick={resetAllSettings}
            className="hover:bg-emerald-50 border-emerald-200"
          >
            <RotateCcw className="mr-2 h-4 w-4" />
            Varsayılana Dön
          </Button>
          <Button
            onClick={saveSettings}
            disabled={!hasChanges || isSaving}
            className="bg-gradient-to-r from-emerald-600 to-cyan-600 hover:from-emerald-700 hover:to-cyan-700 shadow-lg"
          >
            <Sparkles className="mr-2 h-4 w-4" />
            {isSaving ? 'Kaydediliyor...' : 'Kaydet'}
          </Button>
        </div>
      </div>

      {/* Footer Text Settings */}
      <Card className="border-0 shadow-lg bg-gradient-to-br from-white to-emerald-50/50">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Copyright className="h-5 w-5 text-emerald-500" />
            Footer Metni
          </CardTitle>
          <CardDescription>Alt bölümdeki telif hakkı metni</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="relative">
            <Textarea
              value={footerSettings.footerText || ''}
              onChange={(e) => updateFooter({ footerText: e.target.value })}
              placeholder="© 2026 FinancialCalcPro. Tüm hakları saklıdır."
              rows={3}
              className="pl-12 rounded-xl border-emerald-200 focus:ring-2 focus:ring-emerald-400 resize-none"
            />
            <Copyright className="absolute left-4 top-4 h-5 w-5 text-emerald-400" />
          </div>
          {/* Footer Preview */}
          <div className="mt-4 p-4 rounded-xl bg-gradient-to-r from-slate-900 to-slate-800 text-white text-center">
            <p className="text-sm">
              {footerSettings.footerText || '© 2026 FinancialCalcPro. Tüm hakları saklıdır.'}
            </p>
          </div>
        </CardContent>
      </Card>

      {/* About Text Settings */}
      <Card className="border-0 shadow-lg">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MessageCircle className="h-5 w-5 text-teal-500" />
            Hakkımızda Metni
          </CardTitle>
          <CardDescription>Footer bölümündeki hakkımızda metni</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="relative">
            <Textarea
              value={footerSettings.aboutText || ''}
              onChange={(e) => updateFooter({ aboutText: e.target.value })}
              placeholder="FinancialCalcPro, tüm hesaplama ihtiyaçlarınız için kapsamlı bir platform sunar."
              rows={4}
              className="pl-12 rounded-xl border-teal-200 focus:ring-2 focus:ring-teal-400 resize-none"
            />
            <MessageCircle className="absolute left-4 top-4 h-5 w-5 text-teal-400" />
          </div>
        </CardContent>
      </Card>

      {/* Contact Info - Read Only (Managed in Site Settings) */}
      <Card className="border-0 shadow-lg bg-gradient-to-br from-cyan-50/50 to-blue-50/50 border-cyan-200">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Mail className="h-5 w-5 text-cyan-500" />
            İletişim Bilgileri
          </CardTitle>
          <CardDescription>
            Bu bilgiler "Site Ayarları → İletişim" sekmesinden yönetilmektedir
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid md:grid-cols-3 gap-4">
            <div className="p-4 bg-white rounded-xl border border-cyan-100">
              <div className="flex items-center gap-2 text-cyan-600 mb-2">
                <Mail className="h-4 w-4" />
                <span className="text-sm font-medium">E-posta</span>
              </div>
              <p className="text-slate-700 text-sm truncate">{contact.email || 'Belirlenmedi'}</p>
            </div>
            <div className="p-4 bg-white rounded-xl border border-cyan-100">
              <div className="flex items-center gap-2 text-cyan-600 mb-2">
                <Phone className="h-4 w-4" />
                <span className="text-sm font-medium">Telefon</span>
              </div>
              <p className="text-slate-700 text-sm">{contact.phone || 'Belirlenmedi'}</p>
            </div>
            <div className="p-4 bg-white rounded-xl border border-cyan-100">
              <div className="flex items-center gap-2 text-cyan-600 mb-2">
                <MapPin className="h-4 w-4" />
                <span className="text-sm font-medium">Adres</span>
              </div>
              <p className="text-slate-700 text-sm truncate">{contact.address || 'Belirlenmedi'}</p>
            </div>
          </div>
          <div className="flex items-center justify-center pt-2">
            <a
              href="#site-settings-contact"
              className="text-sm text-cyan-600 hover:text-cyan-700 flex items-center gap-1 transition-colors"
              onClick={() => {
                // Switch to site settings tab - this will be handled by parent
                const siteTab = document.querySelector('[data-value="site"]') as HTMLElement;
                if (siteTab) siteTab.click();
              }}
            >
              <ExternalLink className="h-4 w-4" />
              Site Ayarları'nda Düzenle
            </a>
          </div>
        </CardContent>
      </Card>

      {/* Social Media - Read Only (Managed in Site Settings) */}
      <Card className="border-0 shadow-lg bg-gradient-to-br from-pink-50/50 to-purple-50/50 border-pink-200">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Link className="h-5 w-5 text-pink-500" />
            Sosyal Medya
          </CardTitle>
          <CardDescription>
            Bu bilgiler "Site Ayarları → Sosyal" sekmesinden yönetilmektedir
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-3">
            {[
              { key: 'facebook', icon: Facebook, color: 'bg-blue-500' },
              { key: 'twitter', icon: Twitter, color: 'bg-slate-800' },
              { key: 'linkedin', icon: Linkedin, color: 'bg-blue-600' },
              {
                key: 'instagram',
                icon: Instagram,
                color: 'bg-gradient-to-r from-purple-500 via-pink-500 to-orange-500',
              },
              { key: 'youtube', icon: Youtube, color: 'bg-red-500' },
            ].map(({ key, icon: Icon, color }) => {
              const hasLink = !!(social as any)[key];
              return (
                <div
                  key={key}
                  className={cn(
                    'flex items-center gap-2 px-3 py-2 rounded-xl border',
                    hasLink
                      ? 'bg-white border-pink-100'
                      : 'bg-slate-50 border-slate-200 opacity-50',
                  )}
                >
                  <span
                    className={cn('w-6 h-6 rounded-md flex items-center justify-center', color)}
                  >
                    <Icon className="h-3 w-3 text-white" />
                  </span>
                  <span className="text-sm text-slate-600 capitalize">{key}</span>
                  {hasLink && <span className="w-2 h-2 bg-green-500 rounded-full" />}
                </div>
              );
            })}
          </div>
          <div className="flex items-center justify-center pt-4">
            <a
              href="#site-settings-social"
              className="text-sm text-pink-600 hover:text-pink-700 flex items-center gap-1 transition-colors"
              onClick={() => {
                const siteTab = document.querySelector('[data-value="site"]') as HTMLElement;
                if (siteTab) siteTab.click();
              }}
            >
              <ExternalLink className="h-4 w-4" />
              Site Ayarları'nda Düzenle
            </a>
          </div>
        </CardContent>
      </Card>

      {/* Complete Footer Preview */}
      <Card className="border-0 shadow-2xl overflow-hidden">
        <CardHeader className="bg-gradient-to-r from-emerald-600 to-cyan-600 text-white">
          <CardTitle className="flex items-center gap-2">
            <Eye className="h-5 w-5" />
            Tam Footer Önizleme
          </CardTitle>
          <CardDescription className="text-emerald-100">
            Footer bölümünün tamamının nasıl görüneceği
          </CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          <div className="relative bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-8">
            {/* Background decoration */}
            <div className="absolute inset-0 overflow-hidden">
              <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-px bg-gradient-to-r from-transparent via-emerald-500/50 to-transparent" />
              <div className="absolute -bottom-24 -right-24 w-64 h-64 bg-gradient-to-br from-emerald-500/10 to-cyan-500/10 rounded-full blur-3xl" />
            </div>

            <div className="relative z-10 grid md:grid-cols-3 gap-8">
              {/* About Section */}
              <div>
                <h3 className="font-bold text-white mb-4 flex items-center gap-2">
                  <span className="w-8 h-8 rounded-lg bg-gradient-to-br from-emerald-500 to-cyan-500 flex items-center justify-center text-white font-bold">
                    F
                  </span>
                  FinancialCalcPro
                </h3>
                <p className="text-slate-400 text-sm leading-relaxed mb-4">
                  {footerSettings.aboutText ||
                    'FinancialCalcPro, tüm hesaplama ihtiyaçlarınız için kapsamlı bir platform sunar.'}
                </p>
              </div>

              {/* Contact Section */}
              <div>
                <h4 className="font-semibold text-white mb-4">İletişim</h4>
                <div className="space-y-3 text-sm text-slate-400">
                  {footerSettings.contactEmail && (
                    <div className="flex items-center gap-2">
                      <Mail className="h-4 w-4 text-emerald-400" />
                      <span>{footerSettings.contactEmail}</span>
                    </div>
                  )}
                  {footerSettings.contactPhone && (
                    <div className="flex items-center gap-2">
                      <Phone className="h-4 w-4 text-emerald-400" />
                      <span>{footerSettings.contactPhone}</span>
                    </div>
                  )}
                  {footerSettings.contactAddress && (
                    <div className="flex items-center gap-2">
                      <MapPin className="h-4 w-4 text-emerald-400" />
                      <span>{footerSettings.contactAddress}</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Social Section */}
              <div>
                <h4 className="font-semibold text-white mb-4">Sosyal Medya</h4>
                <div className="flex flex-wrap gap-2">
                  {['facebook', 'twitter', 'linkedin', 'instagram', 'youtube'].map(
                    (key) =>
                      social[key as keyof typeof social] && (
                        <a
                          key={key}
                          href={social[key as keyof typeof social] || '#'}
                          className="w-10 h-10 rounded-xl bg-slate-800 hover:bg-slate-700 flex items-center justify-center transition-colors"
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          {/* Social icons would be rendered here */}
                          <span className="text-xs font-medium text-slate-400 uppercase">
                            {key[0]}
                          </span>
                        </a>
                      ),
                  )}
                </div>
              </div>
            </div>

            {/* Copyright */}
            <div className="relative z-10 mt-8 pt-4 border-t border-slate-700 text-center">
              <p className="text-slate-500 text-sm">
                {footerSettings.footerText || '© 2026 FinancialCalcPro. Tüm hakları saklıdır.'}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
