import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { cn } from '@/lib/utils';
import { OptimizedImage } from '@/components/OptimizedImage';
import { useSettings, type SocialLinks } from '@/contexts';
import { useToast } from '@/hooks/use-toast';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import {
  Globe,
  Search,
  Share2,
  Mail,
  Phone,
  MapPin,
  Clock,
  RotateCcw,
  Image,
  Twitter,
  Facebook,
  Linkedin,
  Instagram,
  Youtube,
  Github,
  MessageCircle,
  Globe2,
  Database,
  Sparkles,
} from 'lucide-react';

export function SettingsSiteEnhanced() {
  const {
    siteSettings,
    setSiteSettings,
    seo,
    setSeo,
    social,
    setSocial,
    contact,
    setContact,
    saveSettings,
    resetAllSettings,
    hasChanges,
    isSaving,
  } = useSettings();

  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState('general');
  const [keywordsInput, setKeywordsInput] = useState(seo.keywords.join(', '));
  const [showResetDialog, setShowResetDialog] = useState(false);

  const handleSave = async () => {
    try {
      await saveSettings();
      toast({
        title: 'Site ayarları kaydedildi',
        description: 'Tüm değişiklikler başarıyla kaydedildi.',
      });
    } catch {
      toast({
        title: 'Kaydetme hatası',
        description: 'Ayarlar kaydedilirken bir hata oluştu.',
        variant: 'destructive',
      });
    }
  };

  const handleReset = () => {
    resetAllSettings();
    setShowResetDialog(false);
    toast({
      title: 'Ayarlar sıfırlandı',
      description: 'Tüm site ayarları varsayılan değerlere döndürüldü.',
    });
  };

  return (
    <div className="space-y-6">
      {/* Modern Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 bg-gradient-to-r from-blue-600/10 via-indigo-600/10 to-violet-600/10 rounded-3xl border border-blue-200/50">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-gradient-to-br from-blue-500 to-violet-500 rounded-2xl shadow-lg">
            <Globe className="h-6 w-6 text-white" />
          </div>
          <div>
            <h2 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-violet-600 bg-clip-text text-transparent">
              Site Ayarları
            </h2>
            <p className="text-muted-foreground">Genel site yapılandırması</p>
          </div>
        </div>
        <div className="flex gap-3">
          <Button
            variant="outline"
            onClick={() => setShowResetDialog(true)}
            className="hover:bg-blue-50 border-blue-200"
          >
            <RotateCcw className="mr-2 h-4 w-4" />
            Varsayılana Dön
          </Button>
          <Button
            onClick={handleSave}
            disabled={!hasChanges || isSaving}
            className="bg-gradient-to-r from-blue-600 to-violet-600 hover:from-blue-700 hover:to-violet-700 shadow-lg"
          >
            <Sparkles className="mr-2 h-4 w-4" />
            {isSaving ? 'Kaydediliyor...' : 'Kaydet'}
          </Button>
        </div>
      </div>

      {/* Modern Tab List */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="bg-gradient-to-r from-blue-100 to-violet-100 p-1 rounded-2xl">
          {[
            { value: 'general', label: 'Genel', icon: Globe2 },
            { value: 'seo', label: 'SEO', icon: Search },
            { value: 'social', label: 'Sosyal', icon: Share2 },
            { value: 'contact', label: 'İletişim', icon: MessageCircle },
          ].map(({ value, label, icon: Icon }) => (
            <TabsTrigger
              key={value}
              value={value}
              className="rounded-xl data-[state=active]:bg-white data-[state=active]:shadow-md transition-all"
            >
              <Icon className="mr-2 h-4 w-4" />
              {label}
            </TabsTrigger>
          ))}
        </TabsList>

        {/* General Tab */}
        <TabsContent value="general" className="space-y-6">
          <div className="grid md:grid-cols-2 gap-6">
            {/* Basic Info */}
            <Card className="border-0 shadow-lg bg-gradient-to-br from-white to-blue-50/50">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Database className="h-5 w-5 text-blue-500" />
                  Temel Bilgiler
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>Site Adı</Label>
                  <Input
                    id="siteName"
                    value={siteSettings.siteName || ''}
                    onChange={(e) => setSiteSettings({ siteName: e.target.value })}
                    placeholder="FinancialCalcPro"
                    className="rounded-xl border-blue-200 focus:ring-2 focus:ring-blue-400"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Slogan</Label>
                  <Input
                    id="siteSlogan"
                    value={siteSettings.siteSlogan || ''}
                    onChange={(e) => setSiteSettings({ siteSlogan: e.target.value })}
                    placeholder="Profesyonel Finansal Hesaplamalar"
                    className="rounded-xl border-blue-200 focus:ring-2 focus:ring-blue-400"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Açıklama</Label>
                  <Textarea
                    id="siteDescription"
                    value={siteSettings.siteDescription || ''}
                    onChange={(e) => setSiteSettings({ siteDescription: e.target.value })}
                    placeholder="Site hakkında kısa bir açıklama..."
                    rows={3}
                    className="rounded-xl border-blue-200 focus:ring-2 focus:ring-blue-400 resize-none"
                  />
                </div>
              </CardContent>
            </Card>

            {/* Branding */}
            <Card className="border-0 shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Image className="h-5 w-5 text-violet-500" />
                  Markalama
                </CardTitle>
                <CardDescription>Logo ve favicon yükleyin veya URL girin</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Logo Upload */}
                <div className="space-y-2">
                  <Label>Logo</Label>
                  <div className="flex gap-2">
                    <Input
                      id="logo"
                      value={siteSettings.logo || ''}
                      onChange={(e) => setSiteSettings({ logo: e.target.value })}
                      placeholder="https://example.com/logo.png"
                      className="rounded-xl border-violet-200 focus:ring-2 focus:ring-violet-400 flex-1"
                    />
                    <label className="cursor-pointer">
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={async (e) => {
                          const file = e.target.files?.[0];
                          if (!file) return;
                          try {
                            const dataUrl = await new Promise<string>((resolve, reject) => {
                              const reader = new FileReader();
                              reader.onload = () => resolve(reader.result as string);
                              reader.onerror = () => reject(reader.error);
                              reader.readAsDataURL(file);
                            });
                            const response = await fetch('/api/admin/media', {
                              method: 'POST',
                              credentials: 'include',
                              headers: { 'Content-Type': 'application/json' },
                              body: JSON.stringify({
                                file: dataUrl,
                                filename: file.name,
                                mimeType: file.type,
                              }),
                            });
                            if (response.ok) {
                              const data = await response.json();
                              setSiteSettings({ logo: data.url });
                              toast({
                                title: 'Logo yüklendi',
                                description: 'Logo başarıyla yüklendi.',
                              });
                            } else {
                              throw new Error('Yükleme başarısız');
                            }
                          } catch {
                            toast({
                              title: 'Hata',
                              description: 'Logo yüklenirken hata oluştu.',
                              variant: 'destructive',
                            });
                          }
                          e.target.value = '';
                        }}
                      />
                      <Button
                        variant="outline"
                        className="rounded-xl border-violet-200 hover:bg-violet-50"
                      >
                        Dosya Yükle
                      </Button>
                    </label>
                  </div>
                  {siteSettings.logo && (
                    <div className="flex items-center gap-2 mt-2 p-2 bg-slate-50 rounded-lg">
                      <img
                        src={siteSettings.logo}
                        alt="Logo önizleme"
                        className="h-8 w-auto object-contain"
                      />
                      <span className="text-xs text-slate-500 truncate flex-1">
                        {siteSettings.logo}
                      </span>
                    </div>
                  )}
                </div>

                {/* Favicon Upload */}
                <div className="space-y-2">
                  <Label>Favicon</Label>
                  <div className="flex gap-2">
                    <Input
                      id="favicon"
                      value={siteSettings.favicon || ''}
                      onChange={(e) => setSiteSettings({ favicon: e.target.value })}
                      placeholder="https://example.com/favicon.ico"
                      className="rounded-xl border-violet-200 focus:ring-2 focus:ring-violet-400 flex-1"
                    />
                    <label className="cursor-pointer">
                      <input
                        type="file"
                        accept="image/*,.ico"
                        className="hidden"
                        onChange={async (e) => {
                          const file = e.target.files?.[0];
                          if (!file) return;
                          try {
                            const dataUrl = await new Promise<string>((resolve, reject) => {
                              const reader = new FileReader();
                              reader.onload = () => resolve(reader.result as string);
                              reader.onerror = () => reject(reader.error);
                              reader.readAsDataURL(file);
                            });
                            const response = await fetch('/api/admin/media', {
                              method: 'POST',
                              credentials: 'include',
                              headers: { 'Content-Type': 'application/json' },
                              body: JSON.stringify({
                                file: dataUrl,
                                filename: file.name,
                                mimeType: file.type,
                              }),
                            });
                            if (response.ok) {
                              const data = await response.json();
                              setSiteSettings({ favicon: data.url });
                              toast({
                                title: 'Favicon yüklendi',
                                description: 'Favicon başarıyla yüklendi.',
                              });
                            } else {
                              throw new Error('Yükleme başarısız');
                            }
                          } catch {
                            toast({
                              title: 'Hata',
                              description: 'Favicon yüklenirken hata oluştu.',
                              variant: 'destructive',
                            });
                          }
                          e.target.value = '';
                        }}
                      />
                      <Button
                        variant="outline"
                        className="rounded-xl border-violet-200 hover:bg-violet-50"
                      >
                        Dosya Yükle
                      </Button>
                    </label>
                  </div>
                  {siteSettings.favicon && (
                    <div className="flex items-center gap-2 mt-2 p-2 bg-slate-50 rounded-lg">
                      <img
                        src={siteSettings.favicon}
                        alt="Favicon önizleme"
                        className="h-6 w-6 object-contain"
                      />
                      <span className="text-xs text-slate-500 truncate flex-1">
                        {siteSettings.favicon}
                      </span>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Localization */}
          <Card className="border-0 shadow-lg bg-gradient-to-br from-white to-violet-50/50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Globe className="h-5 w-5 text-violet-500" />
                Yerelleştirme
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {[
                  { key: 'language', label: 'Dil', options: ['tr', 'en', 'de', 'fr'] },
                  { key: 'region', label: 'Bölge', options: ['TR', 'US', 'DE', 'GB'] },
                  { key: 'currency', label: 'Para Birimi', options: ['TRY', 'USD', 'EUR', 'GBP'] },
                  {
                    key: 'dateFormat',
                    label: 'Tarih Formatı',
                    options: ['DD/MM/YYYY', 'MM/DD/YYYY', 'YYYY-MM-DD'],
                  },
                ].map(({ key, label, options }) => (
                  <div key={key} className="space-y-2">
                    <Label className="text-sm">{label}</Label>
                    <Select
                      value={
                        (siteSettings[key as keyof typeof siteSettings] as string) || options[0]
                      }
                      onValueChange={(v) => setSiteSettings({ [key]: v })}
                    >
                      <SelectTrigger className="rounded-xl border-violet-200">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="rounded-xl">
                        {options.map((opt) => (
                          <SelectItem key={opt} value={opt}>
                            {opt}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* SEO Tab */}
        <TabsContent value="seo" className="space-y-6">
          <Card className="border-0 shadow-lg bg-gradient-to-br from-white to-emerald-50/50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Search className="h-5 w-5 text-emerald-500" />
                SEO Ayarları
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Meta Başlık</Label>
                  <Input
                    value={seo.metaTitle || ''}
                    onChange={(e) => setSeo({ metaTitle: e.target.value })}
                    placeholder="Site başlığı"
                    className="rounded-xl border-emerald-200 focus:ring-2 focus:ring-emerald-400"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Anahtar Kelimeler</Label>
                  <Input
                    value={keywordsInput}
                    onChange={(e) => setKeywordsInput(e.target.value)}
                    onBlur={() =>
                      setSeo({
                        keywords: keywordsInput
                          .split(',')
                          .map((k) => k.trim())
                          .filter(Boolean),
                      })
                    }
                    placeholder="hesaplama, finans, matematik"
                    className="rounded-xl border-emerald-200 focus:ring-2 focus:ring-emerald-400"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Meta Açıklama</Label>
                <Textarea
                  value={seo.metaDescription || ''}
                  onChange={(e) => setSeo({ metaDescription: e.target.value })}
                  placeholder="Arama motorları için açıklama..."
                  rows={3}
                  className="rounded-xl border-emerald-200 focus:ring-2 focus:ring-emerald-400 resize-none"
                />
              </div>
            </CardContent>
          </Card>

          {/* Social Preview */}
          <Card className="border-0 shadow-lg">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Share2 className="h-5 w-5 text-emerald-500" />
                Sosyal Medya Önizleme
              </CardTitle>
            </CardHeader>
            <CardContent>
              {/* OG Preview Card */}
              <div className="max-w-[500px] mx-auto rounded-xl overflow-hidden border border-slate-200 shadow-lg">
                {seo.ogImage && (
                  <div className="aspect-video bg-slate-200">
                    <OptimizedImage
                      src={seo.ogImage}
                      alt="OG Image"
                      objectFit="cover"
                      aspectRatio="16/9"
                      fallback="/images/placeholder.svg"
                    />
                  </div>
                )}
                <div className="p-4 bg-white">
                  <p className="text-xs text-slate-500 uppercase">
                    {seo.canonicalUrl || 'example.com'}
                  </p>
                  <h3 className="font-bold mt-1 text-lg">
                    {seo.metaTitle || siteSettings.siteName || 'Site Başlığı'}
                  </h3>
                  <p className="text-sm text-slate-600 mt-1">
                    {seo.metaDescription || 'Site açıklaması...'}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Social Tab */}
        <TabsContent value="social" className="space-y-6">
          <Card className="border-0 shadow-lg bg-gradient-to-br from-white to-pink-50/50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Share2 className="h-5 w-5 text-pink-500" />
                Sosyal Medya Linkleri
              </CardTitle>
            </CardHeader>
            <CardContent className="grid md:grid-cols-2 gap-4">
              {[
                {
                  key: 'facebook',
                  icon: Facebook,
                  label: 'Facebook',
                  color: 'bg-blue-600',
                  placeholder: 'https://facebook.com/...',
                },
                {
                  key: 'twitter',
                  icon: Twitter,
                  label: 'Twitter',
                  color: 'bg-slate-800',
                  placeholder: 'https://twitter.com/...',
                },
                {
                  key: 'linkedin',
                  icon: Linkedin,
                  label: 'LinkedIn',
                  color: 'bg-blue-700',
                  placeholder: 'https://linkedin.com/...',
                },
                {
                  key: 'instagram',
                  icon: Instagram,
                  label: 'Instagram',
                  color: 'bg-gradient-to-r from-purple-600 via-pink-600 to-orange-500',
                  placeholder: 'https://instagram.com/...',
                },
                {
                  key: 'youtube',
                  icon: Youtube,
                  label: 'YouTube',
                  color: 'bg-red-600',
                  placeholder: 'https://youtube.com/...',
                },
                {
                  key: 'github',
                  icon: Github,
                  label: 'GitHub',
                  color: 'bg-slate-900',
                  placeholder: 'https://github.com/...',
                },
              ].map(({ key, icon: Icon, label, color, placeholder }) => (
                <div key={key} className="space-y-2">
                  <Label className="flex items-center gap-2">
                    <span
                      className={cn('w-7 h-7 rounded-lg flex items-center justify-center', color)}
                    >
                      <Icon className="h-4 w-4 text-white" />
                    </span>
                    {label}
                  </Label>
                  <Input
                    value={social[key as keyof SocialLinks] || ''}
                    onChange={(e) => setSocial({ [key]: e.target.value })}
                    placeholder={placeholder}
                    className="rounded-xl border-pink-200 focus:ring-2 focus:ring-pink-400"
                  />
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Contact Tab */}
        <TabsContent value="contact" className="space-y-6">
          <Card className="border-0 shadow-lg bg-gradient-to-br from-white to-amber-50/50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MessageCircle className="h-5 w-5 text-amber-500" />
                İletişim Bilgileri
              </CardTitle>
            </CardHeader>
            <CardContent className="grid md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="flex items-center gap-2">
                  <Mail className="h-4 w-4 text-amber-500" />
                  E-posta
                </Label>
                <Input
                  value={contact.email || ''}
                  onChange={(e) => setContact({ email: e.target.value })}
                  placeholder="info@example.com"
                  className="rounded-xl border-amber-200 focus:ring-2 focus:ring-amber-400"
                />
              </div>
              <div className="space-y-2">
                <Label className="flex items-center gap-2">
                  <Phone className="h-4 w-4 text-amber-500" />
                  Telefon
                </Label>
                <Input
                  value={contact.phone || ''}
                  onChange={(e) => setContact({ phone: e.target.value })}
                  placeholder="+90 212 123 45 67"
                  className="rounded-xl border-amber-200 focus:ring-2 focus:ring-amber-400"
                />
              </div>
              <div className="space-y-2 md:col-span-2">
                <Label className="flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-amber-500" />
                  Adres
                </Label>
                <Input
                  value={contact.address || ''}
                  onChange={(e) => setContact({ address: e.target.value })}
                  placeholder="İstanbul, Türkiye"
                  className="rounded-xl border-amber-200 focus:ring-2 focus:ring-amber-400"
                />
              </div>
            </CardContent>
          </Card>

          {/* Additional Contact Info */}
          <Card className="border-0 shadow-lg">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Clock className="h-5 w-5 text-amber-500" />
                Ek Bilgiler
              </CardTitle>
            </CardHeader>
            <CardContent className="grid md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Şehir</Label>
                <Input
                  value={contact.city || ''}
                  onChange={(e) => setContact({ city: e.target.value })}
                  placeholder="İstanbul"
                  className="rounded-xl border-amber-200 focus:ring-2 focus:ring-amber-400"
                />
              </div>
              <div className="space-y-2">
                <Label>Ülke</Label>
                <Input
                  value={contact.country || ''}
                  onChange={(e) => setContact({ country: e.target.value })}
                  placeholder="Türkiye"
                  className="rounded-xl border-amber-200 focus:ring-2 focus:ring-amber-400"
                />
              </div>
              <div className="space-y-2">
                <Label>Çalışma Saatleri</Label>
                <Input
                  value={contact.workingHours || ''}
                  onChange={(e) => setContact({ workingHours: e.target.value })}
                  placeholder="09:00 - 18:00"
                  className="rounded-xl border-amber-200 focus:ring-2 focus:ring-amber-400"
                />
              </div>
              <div className="space-y-2">
                <Label>Zaman Dilimi</Label>
                <Select
                  value={contact.timezone || 'Europe/Istanbul'}
                  onValueChange={(v) => setContact({ timezone: v })}
                >
                  <SelectTrigger className="rounded-xl border-amber-200">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="rounded-xl">
                    <SelectItem value="Europe/Istanbul">İstanbul (UTC+3)</SelectItem>
                    <SelectItem value="Europe/London">Londra (UTC+0)</SelectItem>
                    <SelectItem value="America/New_York">New York (UTC-5)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <ConfirmDialog
        open={showResetDialog}
        onOpenChange={setShowResetDialog}
        title="Site Ayarlarını Sıfırla"
        description="Tüm site ayarları varsayılan değerlere döndürülecek. Bu işlem geri alınamaz. Emin misiniz?"
        confirmLabel="Sıfırla"
        variant="destructive"
        icon={RotateCcw}
        onConfirm={handleReset}
      />
    </div>
  );
}
