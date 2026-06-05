import { useSettings, type HeroSettings } from "@/contexts/SettingsContext";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";
import { 
  LayoutTemplate, 
  BadgeInfo, 
  Type, 
  AlignLeft,
  RotateCcw,
  Sparkles,
  ChevronRight,
  Eye,
  Palette as PaletteIcon
} from "lucide-react";

export function SettingsHeroEnhanced() {
  const {
    siteSettings,
    setSiteSettings,
    saveSettings,
    resetAllSettings,
    hasChanges,
    isSaving
  } = useSettings();

  // Get heroSettings with proper typing
  const heroSettings: HeroSettings = {
    heroBadgeText: siteSettings?.heroSettings?.heroBadgeText || "",
    heroTitle1: siteSettings?.heroSettings?.heroTitle1 || "",
    heroTitle2: siteSettings?.heroSettings?.heroTitle2 || "",
    heroDescription: siteSettings?.heroSettings?.heroDescription || "",
  };

  const updateHero = (updates: Partial<HeroSettings>) => {
    setSiteSettings({
      heroSettings: { ...heroSettings, ...updates }
    });
  };

  return (
    <div className="space-y-6">
      {/* Modern Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 bg-gradient-to-r from-amber-600/10 via-orange-600/10 to-rose-600/10 rounded-3xl border border-amber-200/50">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-gradient-to-br from-amber-500 to-rose-500 rounded-2xl shadow-lg">
            <LayoutTemplate className="h-6 w-6 text-white" />
          </div>
          <div>
            <h2 className="text-2xl font-bold bg-gradient-to-r from-amber-600 to-rose-600 bg-clip-text text-transparent">
              Hero Bölümü Ayarları
            </h2>
            <p className="text-muted-foreground">Ana sayfa hero bölümünü özelleştirin</p>
          </div>
        </div>
        <div className="flex gap-3">
          <Button 
            variant="outline" 
            onClick={resetAllSettings}
            className="hover:bg-amber-50 border-amber-200"
          >
            <RotateCcw className="mr-2 h-4 w-4" />
            Varsayılana Dön
          </Button>
          <Button 
            onClick={saveSettings} 
            disabled={!hasChanges || isSaving}
            className="bg-gradient-to-r from-amber-600 to-rose-600 hover:from-amber-700 hover:to-rose-700 shadow-lg"
          >
            <Sparkles className="mr-2 h-4 w-4" />
            {isSaving ? "Kaydediliyor..." : "Kaydet"}
          </Button>
        </div>
      </div>

      {/* Badge Settings */}
      <Card className="border-0 shadow-lg bg-gradient-to-br from-white to-amber-50/50">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BadgeInfo className="h-5 w-5 text-amber-500" />
            Badge Metni
          </CardTitle>
          <CardDescription>Hero bölümündeki küçük badge metni</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="relative">
            <Input
              value={heroSettings.heroBadgeText || ""}
              onChange={(e) => updateHero({ heroBadgeText: e.target.value })}
              placeholder="Ücretsiz Hesaplama Platformu"
              className="pl-12 h-12 rounded-xl border-amber-200 focus:ring-2 focus:ring-amber-400"
            />
            <BadgeInfo className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-amber-400" />
          </div>
          {/* Badge Preview */}
          <div className="mt-4 p-4 rounded-xl bg-gradient-to-r from-amber-100 to-orange-100 border border-amber-200">
            <p className="text-sm text-amber-700 font-medium mb-2">Önizleme:</p>
            <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-sm">
              {heroSettings.heroBadgeText || "Badge metni burada görünecek"}
            </span>
          </div>
        </CardContent>
      </Card>

      {/* Title Settings */}
      <Card className="border-0 shadow-lg">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Type className="h-5 w-5 text-orange-500" />
            Başlık Ayarları
          </CardTitle>
          <CardDescription>Ana başlık metinleri</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-3">
            <Label className="text-sm font-medium">İlk Satır</Label>
            <div className="relative">
              <Input
                value={heroSettings.heroTitle1 || ""}
                onChange={(e) => updateHero({ heroTitle1: e.target.value })}
                placeholder="Tüm Hesaplamalarınız"
                className="pl-12 h-12 rounded-xl border-orange-200 focus:ring-2 focus:ring-orange-400"
              />
              <Type className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-orange-400" />
            </div>
          </div>
          <div className="space-y-3">
            <Label className="text-sm font-medium">İkinci Satır</Label>
            <div className="relative">
              <Input
                value={heroSettings.heroTitle2 || ""}
                onChange={(e) => updateHero({ heroTitle2: e.target.value })}
                placeholder="Tek Bir Platformda"
                className="pl-12 h-12 rounded-xl border-orange-200 focus:ring-2 focus:ring-orange-400"
              />
              <Type className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-orange-400" />
            </div>
          </div>
          
          {/* Title Preview */}
          <Separator className="my-6" />
          <div className="space-y-2">
            <p className="text-sm text-orange-700 font-medium">Önizleme:</p>
            <div className="p-6 rounded-2xl bg-gradient-to-br from-slate-900 to-slate-800 text-white text-center">
              <h2 className="text-3xl font-bold mb-2">
                {heroSettings.heroTitle1 || "İlk Başlık"} <br />
                <span className="bg-gradient-to-r from-amber-400 to-rose-400 bg-clip-text text-transparent">
                  {heroSettings.heroTitle2 || "İkinci Başlık"}
                </span>
              </h2>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Description Settings */}
      <Card className="border-0 shadow-lg bg-gradient-to-br from-white to-rose-50/50">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <AlignLeft className="h-5 w-5 text-rose-500" />
            Açıklama
          </CardTitle>
          <CardDescription>Hero bölümü açıklama metni</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="relative">
            <Textarea
              value={heroSettings.heroDescription || ""}
              onChange={(e) => updateHero({ heroDescription: e.target.value })}
              placeholder="Finansal, matematiksel ve istatistiksel hesaplamalarınızı kolayca yapın. Ücretsiz ve hızlı!"
              rows={4}
              className="pl-12 rounded-xl border-rose-200 focus:ring-2 focus:ring-rose-400 resize-none"
            />
            <AlignLeft className="absolute left-4 top-4 h-5 w-5 text-rose-400" />
          </div>
          
          {/* Description Preview */}
          <div className="mt-4 p-4 rounded-xl bg-gradient-to-br from-slate-900 to-slate-800 text-white">
            <p className="text-sm text-slate-300 mb-2">Önizleme:</p>
            <p className="text-base leading-relaxed">
              {heroSettings.heroDescription || "Açıklama metni burada görünecek..."}
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Complete Hero Preview */}
      <Card className="border-0 shadow-2xl overflow-hidden">
        <CardHeader className="bg-gradient-to-r from-slate-900 to-slate-800 text-white">
          <CardTitle className="flex items-center gap-2">
            <Eye className="h-5 w-5" />
            Tam Hero Önizleme
          </CardTitle>
          <CardDescription className="text-slate-300">
            Hero bölümünün tamamının nasıl görüneceği
          </CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          <div className="relative p-12 text-center bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
            {/* Background decoration */}
            <div className="absolute inset-0 overflow-hidden">
              <div className="absolute -top-24 -right-24 w-64 h-64 bg-gradient-to-br from-amber-500/20 to-rose-500/20 rounded-full blur-3xl" />
              <div className="absolute -bottom-24 -left-24 w-64 h-64 bg-gradient-to-br from-orange-500/20 to-amber-500/20 rounded-full blur-3xl" />
            </div>
            
            <div className="relative z-10">
              <span className="inline-flex items-center px-4 py-2 rounded-full text-sm font-medium bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-lg mb-6">
                {heroSettings.heroBadgeText || "Badge Metni"}
              </span>
              
              <h1 className="text-5xl font-bold mb-4 text-white">
                {heroSettings.heroTitle1 || "Başlık 1"} <br />
                <span className="bg-gradient-to-r from-amber-400 via-rose-400 to-orange-400 bg-clip-text text-transparent">
                  {heroSettings.heroTitle2 || "Başlık 2"}
                </span>
              </h1>
              
              <p className="text-xl text-slate-300 max-w-2xl mx-auto mb-8 leading-relaxed">
                {heroSettings.heroDescription || "Açıklama metni burada görünecek..."}
              </p>
              
              <div className="flex justify-center gap-4">
                <button className="px-8 py-4 rounded-2xl font-semibold bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-lg hover:shadow-xl hover:scale-105 transition-all">
                  Hemen Başla
                </button>
                <button className="px-8 py-4 rounded-2xl font-semibold border-2 border-slate-600 text-white hover:border-slate-400 hover:bg-slate-800 transition-all">
                  Daha Fazla
                </button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
