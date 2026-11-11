import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { Slider } from '@/components/ui/slider';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Switch } from '@/components/ui/switch';
import { cn } from '@/lib/utils';
import {
  useSettings,
  colorSchemes,
  darkColorSchemes,
  fontFamilies,
  getBorderRadius,
  themePresets,
  type ColorScheme,
  type ThemePresetId,
} from '@/contexts';
import { useToast } from '@/hooks/use-toast';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import {
  Palette,
  Type,
  Layout,
  Monitor,
  Sun,
  Moon,
  Smartphone,
  RotateCcw,
  Eye,
  Sparkles,
  Check,
  AlignLeft,
} from 'lucide-react';

export function SettingsThemeEnhanced() {
  const { theme, setTheme, resetTheme, applyThemeToDOM, ui, setUi } = useSettings();

  const { toast } = useToast();
  const [activePreviewTab] = useState('light');
  const [showResetDialog, setShowResetDialog] = useState(false);

  const handleColorSchemeSelect = (scheme: ColorScheme) => {
    setTheme({
      colorScheme: scheme.id,
      primaryColor: scheme.primary,
      secondaryColor: scheme.secondary,
      accentColor: scheme.accent,
      backgroundColor: activePreviewTab === 'dark' ? '#0f172a' : scheme.background,
      textColor: activePreviewTab === 'dark' ? '#f1f5f9' : scheme.foreground,
    });
  };

  const handleModeChange = (mode: 'light' | 'dark' | 'system') => {
    setTheme({ mode });
    if (mode === 'dark') {
      setTheme({
        backgroundColor: '#0f172a',
        textColor: '#f1f5f9',
      });
    } else {
      setTheme({
        backgroundColor: '#ffffff',
        textColor: '#1f2937',
      });
    }
  };

  const handleFontChange = (fontFamily: string) => {
    setTheme({
      typography: {
        ...theme.typography,
        fontFamily,
        fontFamilyHeading: fontFamily,
      },
    });
  };

  const handleBorderRadiusChange = (borderRadius: 'none' | 'sm' | 'md' | 'lg' | 'xl' | 'full') => {
    setTheme({ borderRadius });
  };

  const handleResetTheme = () => {
    resetTheme();
    setShowResetDialog(false);
    toast({
      title: 'Tema sıfırlandı',
      description: 'Tüm tema ayarları varsayılan değerlere döndürüldü.',
    });
  };

  const handlePreview = () => {
    applyThemeToDOM();
    toast({
      title: 'Önizleme uygulandı',
      description: 'Tema ayarları sayfaya uygulandı.',
    });
  };

  const presetChoices: { id: ThemePresetId; name: string; detail: string }[] = [
    {
      id: 'klasik',
      name: 'Klasik',
      detail: 'Şu anki görünüm. Sıcak zemin ve serif başlıklar.',
    },
    {
      id: 'cizgi',
      name: 'Çizgi',
      detail: 'Açık zemin, düz yazı tipi, teal vurgu.',
    },
  ];

  return (
    <div className="space-y-6">
      <div className="grid gap-3 sm:grid-cols-2">
        {presetChoices.map((choice) => {
          const active = (theme.preset || 'klasik') === choice.id;
          const swatch = themePresets[choice.id];
          return (
            <button
              key={choice.id}
              type="button"
              aria-pressed={active}
              onClick={() => setTheme(themePresets[choice.id])}
              className={cn(
                'flex items-start gap-4 rounded-2xl border p-4 text-left transition-colors',
                active
                  ? 'border-slate-900 bg-white shadow-sm'
                  : 'border-slate-200 bg-white/70 hover:border-slate-400',
              )}
            >
              <span
                className="mt-0.5 h-12 w-12 shrink-0 rounded-xl border border-black/5"
                style={{
                  background: `linear-gradient(145deg, ${swatch.backgroundColor} 40%, ${swatch.primaryColor} 40% 70%, ${swatch.accentColor} 70%)`,
                }}
              />
              <span>
                <span className="flex items-center gap-2 text-base font-semibold text-slate-900">
                  {choice.name}
                  {active && <Check className="h-4 w-4" />}
                </span>
                <span className="mt-1 block text-sm text-slate-500">{choice.detail}</span>
              </span>
            </button>
          );
        })}
      </div>
      <p className="text-sm text-slate-500">
        Seçim önizlenir. Yayına almak için sayfanın üstünden kaydedin.
      </p>

      {/* Modern Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 bg-gradient-to-r from-violet-600/10 via-purple-600/10 to-fuchsia-600/10 rounded-3xl border border-violet-200/50">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-gradient-to-br from-violet-500 to-fuchsia-500 rounded-2xl shadow-lg">
            <Palette className="h-6 w-6 text-white" />
          </div>
          <div>
            <h2 className="text-2xl font-bold bg-gradient-to-r from-violet-600 to-fuchsia-600 bg-clip-text text-transparent">
              Tema Ayarları
            </h2>
            <p className="text-muted-foreground">Site temasını özelleştirin</p>
          </div>
        </div>
        <div className="flex gap-3">
          <Button
            variant="outline"
            onClick={() => setShowResetDialog(true)}
            className="hover:bg-violet-50 border-violet-200"
          >
            <RotateCcw className="mr-2 h-4 w-4" />
            Varsayılana Dön
          </Button>
          <Button
            onClick={handlePreview}
            className="bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-700 hover:to-fuchsia-700 shadow-lg"
          >
            <Eye className="mr-2 h-4 w-4" />
            Önizle
          </Button>
        </div>
      </div>

      <Tabs defaultValue="colors" className="space-y-6">
        {/* Modern Tab List */}
        <TabsList className="bg-gradient-to-r from-violet-100 to-fuchsia-100 p-1 rounded-2xl">
          <TabsTrigger
            value="colors"
            className="rounded-xl data-[state=active]:bg-white data-[state=active]:shadow-md transition-all"
          >
            <Palette className="mr-2 h-4 w-4" />
            Renkler
          </TabsTrigger>
          <TabsTrigger
            value="typography"
            className="rounded-xl data-[state=active]:bg-white data-[state=active]:shadow-md transition-all"
          >
            <Type className="mr-2 h-4 w-4" />
            Tipografi
          </TabsTrigger>
          <TabsTrigger
            value="appearance"
            className="rounded-xl data-[state=active]:bg-white data-[state=active]:shadow-md transition-all"
          >
            <Layout className="mr-2 h-4 w-4" />
            Görünüm
          </TabsTrigger>
          <TabsTrigger
            value="preview"
            className="rounded-xl data-[state=active]:bg-white data-[state=active]:shadow-md transition-all"
          >
            <Sparkles className="mr-2 h-4 w-4" />
            Önizleme
          </TabsTrigger>
        </TabsList>

        {/* Colors Tab */}
        <TabsContent value="colors" className="space-y-6">
          {/* Mode Selection - Modern Cards */}
          <Card className="border-0 shadow-lg bg-gradient-to-br from-white to-violet-50/50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Sun className="h-5 w-5 text-amber-500" />
                Mod Seçimi
              </CardTitle>
              <CardDescription>Aydınlık veya karanlık mod seçin</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-3 gap-4">
                {[
                  {
                    mode: 'light' as const,
                    icon: Sun,
                    label: 'Aydınlık',
                    color: 'from-amber-400 to-orange-500',
                  },
                  {
                    mode: 'dark' as const,
                    icon: Moon,
                    label: 'Karanlık',
                    color: 'from-indigo-500 to-purple-600',
                  },
                  {
                    mode: 'system' as const,
                    icon: Smartphone,
                    label: 'Sistem',
                    color: 'from-violet-500 to-fuchsia-500',
                  },
                ].map(({ mode, icon: Icon, label, color }) => (
                  <button
                    key={mode}
                    onClick={() => handleModeChange(mode)}
                    className={cn(
                      'relative p-4 rounded-2xl border-2 transition-all duration-300 overflow-hidden',
                      theme.mode === mode
                        ? 'border-violet-500 bg-violet-50 shadow-lg scale-105'
                        : 'border-transparent hover:border-violet-200 hover:bg-white/50',
                    )}
                  >
                    <div className={cn('absolute inset-0 bg-gradient-to-br opacity-10', color)} />
                    <div
                      className={cn(
                        'w-12 h-12 mx-auto mb-3 rounded-xl bg-gradient-to-br flex items-center justify-center',
                        color,
                      )}
                    >
                      <Icon className="h-6 w-6 text-white" />
                    </div>
                    <p className="font-semibold text-center">{label}</p>
                    {theme.mode === mode && (
                      <div className="absolute top-2 right-2">
                        <div className="w-5 h-5 bg-violet-500 rounded-full flex items-center justify-center">
                          <Check className="h-3 w-3 text-white" />
                        </div>
                      </div>
                    )}
                  </button>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Color Schemes - Modern Grid */}
          <Card className="border-0 shadow-lg">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Palette className="h-5 w-5 text-violet-500" />
                {theme.mode !== 'dark' ? 'Aydınlık Mod Temaları' : 'Karanlık Mod Temaları'}
              </CardTitle>
              <CardDescription>Hazır renk şemalarından seçin</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                {(theme.mode !== 'dark' ? colorSchemes : darkColorSchemes).map((scheme) => (
                  <button
                    key={scheme.id}
                    onClick={() => handleColorSchemeSelect(scheme)}
                    className={cn(
                      'relative p-4 rounded-2xl border-2 transition-all duration-300 hover:scale-105 hover:shadow-lg',
                      theme.colorScheme === scheme.id
                        ? 'border-violet-500 shadow-lg shadow-violet-200'
                        : 'border-transparent hover:border-violet-200 bg-white/50',
                    )}
                  >
                    <div className="flex justify-center gap-2 mb-3">
                      <div
                        className="w-8 h-8 rounded-full shadow-inner"
                        style={{ backgroundColor: scheme.primary }}
                      />
                      <div
                        className="w-8 h-8 rounded-full shadow-inner"
                        style={{ backgroundColor: scheme.secondary }}
                      />
                      <div
                        className="w-8 h-8 rounded-full shadow-inner"
                        style={{ backgroundColor: scheme.accent }}
                      />
                    </div>
                    <p className="text-sm font-medium text-center">{scheme.name}</p>
                    {theme.colorScheme === scheme.id && (
                      <div className="absolute -top-1 -right-1 w-6 h-6 bg-violet-500 rounded-full flex items-center justify-center shadow-lg">
                        <Check className="h-3 w-3 text-white" />
                      </div>
                    )}
                  </button>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Custom Colors - Modern Color Picker */}
          <Card className="border-0 shadow-lg bg-gradient-to-br from-white to-fuchsia-50/50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-fuchsia-500" />
                Özel Renkler
              </CardTitle>
              <CardDescription>Manuel olarak renk seçin</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {[
                  { key: 'primaryColor', label: 'Ana Renk', color: theme.primaryColor },
                  { key: 'secondaryColor', label: 'İkincil Renk', color: theme.secondaryColor },
                  { key: 'accentColor', label: 'Vurgu Rengi', color: theme.accentColor },
                  { key: 'backgroundColor', label: 'Arka Plan', color: theme.backgroundColor },
                  { key: 'textColor', label: 'Metin Rengi', color: theme.textColor },
                ].map(({ key, label, color }) => (
                  <div key={key} className="space-y-3">
                    <Label className="text-sm font-medium">{label}</Label>
                    <div className="flex gap-3">
                      <div className="relative group">
                        <Input
                          type="color"
                          value={color}
                          onChange={(e) => setTheme({ [key]: e.target.value } as any)}
                          className="w-14 h-12 rounded-xl cursor-pointer border-2 border-violet-200 p-1 transition-all group-hover:border-violet-400"
                        />
                        <div
                          className="absolute inset-2 rounded-lg pointer-events-none"
                          style={{ backgroundColor: color }}
                        />
                      </div>
                      <Input
                        type="text"
                        value={color}
                        onChange={(e) => setTheme({ [key]: e.target.value } as any)}
                        className="flex-1 rounded-xl border-violet-200 focus:ring-2 focus:ring-violet-400"
                      />
                    </div>
                    {/* Color Preview Bar */}
                    <div
                      className="h-2 rounded-full shadow-inner"
                      style={{
                        background: `linear-gradient(90deg, ${color} 0%, ${color}99 50%, ${color}66 100%)`,
                      }}
                    />
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Typography Tab */}
        <TabsContent value="typography" className="space-y-6">
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {/* Font Selection - Modern */}
            <Card className="border-0 shadow-lg bg-gradient-to-br from-white to-violet-50/50 md:col-span-2 lg:col-span-1">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Type className="h-5 w-5 text-violet-500" />
                  Yazı Tipi Seçimi
                </CardTitle>
                <CardDescription>Site genelinde kullanılacak yazı tipini seçin</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="relative">
                  <Select value={theme.typography.fontFamily} onValueChange={handleFontChange}>
                    <SelectTrigger className="h-14 rounded-xl border-violet-200 focus:ring-2 focus:ring-violet-400 bg-white">
                      <span className="flex items-center gap-2">
                        <Type className="h-5 w-5 text-violet-500" />
                        <SelectValue />
                      </span>
                    </SelectTrigger>
                    <SelectContent className="rounded-xl max-h-[300px]">
                      {fontFamilies.map((font) => (
                        <SelectItem key={font.value} value={font.value} className="rounded-lg py-3">
                          <div className="flex items-center gap-3">
                            <span
                              className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-100 to-fuchsia-100 flex items-center justify-center"
                              style={{ fontFamily: font.value }}
                            >
                              Aa
                            </span>
                            <span style={{ fontFamily: font.value }}>{font.label}</span>
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Font Preview Pills */}
                <div className="flex flex-wrap gap-2">
                  {fontFamilies.slice(0, 4).map((font) => (
                    <button
                      key={font.value}
                      onClick={() => handleFontChange(font.value)}
                      className={cn(
                        'px-4 py-2 rounded-full text-sm font-medium transition-all duration-200',
                        theme.typography.fontFamily === font.value
                          ? 'bg-gradient-to-r from-violet-500 to-fuchsia-500 text-white shadow-lg'
                          : 'bg-slate-100 hover:bg-slate-200 text-slate-700',
                      )}
                      style={{ fontFamily: font.value }}
                    >
                      {font.label}
                    </button>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Size Settings - Modern */}
            <Card className="border-0 shadow-lg md:col-span-2">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Layout className="h-5 w-5 text-fuchsia-500" />
                  Boyut Ayarları
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-8">
                {[
                  {
                    key: 'fontSizeBase',
                    label: 'Taban Font Boyutu',
                    value: theme.typography.fontSizeBase,
                    min: 12,
                    max: 20,
                    suffix: 'px',
                    icon: Type,
                    gradient: 'from-amber-400 to-orange-500',
                  },
                  {
                    key: 'fontSizeHeading',
                    label: 'Başlık Boyutu',
                    value: theme.typography.fontSizeHeading,
                    min: 24,
                    max: 72,
                    suffix: 'px',
                    icon: Layout,
                    gradient: 'from-rose-400 to-pink-500',
                  },
                  {
                    key: 'lineHeight',
                    label: 'Satır Yüksekliği',
                    value: theme.typography.lineHeight,
                    min: 1,
                    max: 2.5,
                    step: 0.1,
                    suffix: '',
                    icon: AlignLeft,
                    gradient: 'from-violet-400 to-purple-500',
                  },
                ].map((setting) => {
                  const Icon = setting.icon;

                  return (
                    <div key={setting.key} className="space-y-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div
                            className={`w-10 h-10 rounded-xl bg-gradient-to-br ${setting.gradient} flex items-center justify-center shadow-lg`}
                          >
                            <Icon className="h-5 w-5 text-white" />
                          </div>
                          <Label className="text-base font-medium">{setting.label}</Label>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-lg font-bold bg-gradient-to-r from-violet-600 to-fuchsia-600 bg-clip-text text-transparent">
                            {setting.value}
                            {setting.suffix}
                          </span>
                          <div className="w-12 h-6 rounded-full bg-gradient-to-r from-violet-200 to-fuchsia-200 flex items-center justify-end pr-1">
                            <div
                              className="w-5 h-5 rounded-full bg-white shadow-md transition-all duration-300"
                              style={{
                                transform: `translateX(${((setting.value - setting.min) / (setting.max - setting.min)) * 24}px)`,
                              }}
                            />
                          </div>
                        </div>
                      </div>
                      <div className="relative">
                        <Slider
                          value={[setting.value]}
                          min={setting.min}
                          max={setting.max}
                          step={setting.step || 1}
                          onValueChange={([v]) =>
                            setTheme({
                              typography: { ...theme.typography, [setting.key]: v },
                            })
                          }
                          className="py-3"
                        />
                        {/* Track gradient */}
                        <div
                          className="absolute top-3 left-0 h-2 rounded-full bg-gradient-to-r from-violet-500 to-fuchsia-500 pointer-events-none"
                          style={{
                            width: `${((setting.value - setting.min) / (setting.max - setting.min)) * 100}%`,
                          }}
                        />
                      </div>
                    </div>
                  );
                })}
              </CardContent>
            </Card>
          </div>

          {/* Typography Preview Card - Enhanced */}
          <Card className="border-0 shadow-2xl bg-gradient-to-br from-white to-violet-50/30 overflow-hidden">
            <CardHeader className="bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white">
              <CardTitle className="flex items-center gap-2">
                <Eye className="h-5 w-5" />
                Canlı Tipografi Önizlemesi
              </CardTitle>
              <CardDescription className="text-violet-100">
                Seçtiğiniz yazı tipi ve boyut ayarlarının site üzerindeki etkisi
              </CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              <div
                className="p-10 min-h-[400px] relative overflow-hidden"
                style={{
                  fontFamily: theme.typography.fontFamily,
                  backgroundColor: theme.backgroundColor,
                  color: theme.textColor,
                }}
              >
                {/* Decorative elements */}
                <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-br from-violet-500/10 to-fuchsia-500/10 rounded-full blur-3xl" />
                <div className="absolute bottom-0 left-0 w-48 h-48 bg-gradient-to-br from-amber-500/10 to-orange-500/10 rounded-full blur-3xl" />

                <div className="relative z-10">
                  {/* Heading Preview */}
                  <div className="mb-8">
                    <span
                      className="inline-block px-3 py-1 rounded-full text-xs font-medium mb-4"
                      style={{
                        backgroundColor: `${theme.primaryColor}20`,
                        color: theme.primaryColor,
                      }}
                    >
                      H1 Başlık - {theme.typography.fontSizeHeading}px
                    </span>
                    <h1
                      className="font-bold leading-tight"
                      style={{
                        fontSize: `${theme.typography.fontSizeHeading}px`,
                        color: theme.primaryColor,
                      }}
                    >
                      Profesyonel Finansal Hesaplamalar
                    </h1>
                  </div>

                  {/* Paragraph Preview */}
                  <div className="mb-8">
                    <span
                      className="inline-block px-3 py-1 rounded-full text-xs font-medium mb-2"
                      style={{
                        backgroundColor: `${theme.secondaryColor}20`,
                        color: theme.secondaryColor,
                      }}
                    >
                      Paragraf - {theme.typography.fontSizeBase}px / {theme.typography.lineHeight}
                    </span>
                    <p
                      className="opacity-80"
                      style={{
                        fontSize: `${theme.typography.fontSizeBase}px`,
                        lineHeight: theme.typography.lineHeight,
                      }}
                    >
                      Finansal hesaplamalar artık çok daha kolay ve anlaşılır. Doğru yatırım
                      kararları vermek için ihtiyacınız olan tüm araçlar tek bir platformda. Kâr
                      marjı hesaplama, ROI analizi ve daha fazlası...
                    </p>
                  </div>

                  {/* Button Preview */}
                  <div className="flex flex-wrap gap-4">
                    <Button
                      className="shadow-lg hover:shadow-xl transition-shadow"
                      style={{
                        backgroundColor: theme.primaryColor,
                        borderRadius: getBorderRadius(theme.borderRadius),
                      }}
                    >
                      Birincil Buton
                    </Button>
                    <Button
                      variant="outline"
                      style={{
                        borderColor: theme.primaryColor,
                        color: theme.primaryColor,
                        borderRadius: getBorderRadius(theme.borderRadius),
                      }}
                    >
                      İkincil Buton
                    </Button>
                  </div>

                  {/* Alphabet Preview */}
                  <div className="mt-8 pt-6 border-t border-current opacity-20">
                    <p className="text-sm tracking-wider">
                      Aa Bb Cc Dd Ee Ff Gg Hh İi Jj Kk Ll Mm Nn Oo Pp Qq Rr Ss Şş Tt Uu Üü Vv Ww Xx
                      Yy Zz
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Appearance Tab */}
        <TabsContent value="appearance" className="space-y-6">
          <div className="grid md:grid-cols-2 gap-6">
            {/* Border Radius */}
            <Card className="border-0 shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Layout className="h-5 w-5 text-violet-500" />
                  Kenarlık Yarıçapı
                </CardTitle>
                <CardDescription>Bileşenlerin köşe yuvarlaklığı</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-3 gap-3">
                  {(
                    [
                      { radius: 'none' as const, label: 'Köşeli', preview: '0px' },
                      { radius: 'sm' as const, label: 'Küçük', preview: '0.25rem' },
                      { radius: 'md' as const, label: 'Orta', preview: '0.5rem' },
                      { radius: 'lg' as const, label: 'Büyük', preview: '0.75rem' },
                      { radius: 'xl' as const, label: 'Çok Büyük', preview: '1rem' },
                      { radius: 'full' as const, label: 'Tam Yuvarlak', preview: '9999px' },
                    ] as const
                  ).map(({ radius, label, preview }) => (
                    <button
                      key={radius}
                      onClick={() => handleBorderRadiusChange(radius)}
                      className={cn(
                        'relative p-4 rounded-xl border-2 transition-all duration-300 hover:scale-105',
                        theme.borderRadius === radius
                          ? 'border-violet-500 bg-violet-50 shadow-lg'
                          : 'border-violet-100 hover:border-violet-300 bg-white',
                      )}
                    >
                      <div
                        className="w-12 h-8 mx-auto bg-gradient-to-br from-violet-400 to-fuchsia-400 shadow-md"
                        style={{ borderRadius: preview }}
                      />
                      <p className="text-xs font-medium mt-2 text-center">{label}</p>
                      {theme.borderRadius === radius && (
                        <div className="absolute -top-1 -right-1 w-5 h-5 bg-violet-500 rounded-full flex items-center justify-center">
                          <Check className="h-3 w-3 text-white" />
                        </div>
                      )}
                    </button>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* UI Options */}
            <Card className="border-0 shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Monitor className="h-5 w-5 text-fuchsia-500" />
                  UI Seçenekleri
                </CardTitle>
                <CardDescription>Görsel efektleri açıp kapatın</CardDescription>
              </CardHeader>
              <CardContent className="space-y-2">
                {[
                  { key: 'animations' as const, label: 'Animasyonlar', icon: Sparkles },
                  { key: 'glassmorphism' as const, label: 'Cam Efekti (Glassmorphism)', icon: Sun },
                  { key: 'shadows' as const, label: 'Gölgeler', icon: Layout },
                  { key: 'gradients' as const, label: 'Degrade Geçişler', icon: Palette },
                ].map(({ key, label, icon: Icon }, i) => (
                  <div key={key}>
                    <div className="flex items-center justify-between p-3 rounded-xl hover:bg-violet-50 transition-colors">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-100 to-fuchsia-100 flex items-center justify-center">
                          <Icon className="h-4 w-4 text-violet-500" />
                        </div>
                        <span className="font-medium">{label}</span>
                      </div>
                      <Switch
                        checked={ui[key]}
                        onCheckedChange={(checked) => setUi({ [key]: checked })}
                        className="data-[state=checked]:bg-gradient-to-r data-[state=checked]:from-violet-500 data-[state=checked]:to-fuchsia-500"
                      />
                    </div>
                    {i < 3 && <Separator className="my-1" />}
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Preview Tab */}
        <TabsContent value="preview" className="space-y-6">
          <Card className="border-0 shadow-2xl bg-gradient-to-br from-white to-violet-50/50 overflow-hidden">
            <CardHeader className="bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white">
              <CardTitle className="flex items-center gap-2">
                <Sparkles className="h-5 w-5" />
                Canlı Önizleme
              </CardTitle>
              <CardDescription className="text-violet-100">
                Tüm tema ayarlarının site üzerindeki etkisini görün
              </CardDescription>
            </CardHeader>
            <CardContent className="p-6">
              {/* Live Preview Container */}
              <div
                className="rounded-2xl border-2 shadow-inner overflow-hidden"
                style={{
                  backgroundColor: theme.backgroundColor,
                  color: theme.textColor,
                  fontFamily: theme.typography.fontFamily,
                  borderRadius: getBorderRadius(theme.borderRadius),
                }}
              >
                {/* Mock Header */}
                <div
                  className="p-4 border-b flex items-center justify-between"
                  style={{ borderColor: theme.customColors?.border }}
                >
                  <div className="flex items-center gap-3">
                    <div
                      className="w-10 h-10 rounded-lg flex items-center justify-center text-white font-bold"
                      style={{ backgroundColor: theme.primaryColor }}
                    >
                      F
                    </div>
                    <div>
                      <h3 className="font-bold" style={{ color: theme.textColor }}>
                        FinancialCalcPro
                      </h3>
                      <p className="text-sm" style={{ color: theme.customColors?.muted }}>
                        Profesyonel Hesaplamalar
                      </p>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button
                      className="px-3 py-1 rounded-lg text-sm"
                      style={{ backgroundColor: theme.primaryColor, color: 'white' }}
                    >
                      Giriş
                    </button>
                  </div>
                </div>

                {/* Mock Hero */}
                <div className="p-8 text-center">
                  <span
                    className="inline-block px-3 py-1 rounded-full text-xs font-medium mb-4"
                    style={{
                      backgroundColor: `${theme.primaryColor}20`,
                      color: theme.primaryColor,
                    }}
                  >
                    Ücretsiz Hesaplama Platformu
                  </span>
                  <h1
                    className="text-4xl font-bold mb-4"
                    style={{
                      color: theme.primaryColor,
                      fontSize: `${theme.typography.fontSizeHeading}px`,
                    }}
                  >
                    Tüm Hesaplamalarınız
                  </h1>
                  <p
                    className="text-lg mb-6 max-w-2xl mx-auto"
                    style={{
                      color: theme.textColor,
                      lineHeight: theme.typography.lineHeight,
                    }}
                  >
                    Profesyonel finansal hesaplamalarınızı saniyeler içinde yapın.
                  </p>
                  <div className="flex justify-center gap-4">
                    <button
                      className="px-6 py-3 rounded-xl font-medium transition-transform hover:scale-105"
                      style={{
                        backgroundColor: theme.primaryColor,
                        color: 'white',
                        borderRadius: getBorderRadius(theme.borderRadius),
                      }}
                    >
                      Hemen Başla
                    </button>
                    <button
                      className="px-6 py-3 rounded-xl font-medium border-2 transition-transform hover:scale-105"
                      style={{
                        borderColor: theme.primaryColor,
                        color: theme.primaryColor,
                        borderRadius: getBorderRadius(theme.borderRadius),
                      }}
                    >
                      Daha Fazla
                    </button>
                  </div>
                </div>

                {/* Mock Cards */}
                <div className="p-6">
                  <div className="grid grid-cols-3 gap-4">
                    {[1, 2, 3].map((i) => (
                      <div
                        key={i}
                        className="p-4 rounded-xl transition-all hover:scale-105"
                        style={{
                          backgroundColor: theme.customColors?.card,
                          borderColor: theme.customColors?.border,
                          borderWidth: '1px',
                          borderRadius: getBorderRadius(theme.borderRadius),
                        }}
                      >
                        <div
                          className="w-10 h-10 rounded-lg flex items-center justify-center mb-3"
                          style={{ backgroundColor: `${theme.primaryColor}20` }}
                        >
                          <span className="text-xl">📊</span>
                        </div>
                        <h4 className="font-semibold mb-1" style={{ color: theme.textColor }}>
                          Hesaplama {i}
                        </h4>
                        <p className="text-sm" style={{ color: theme.customColors?.muted }}>
                          Detaylı açıklama buraya
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <ConfirmDialog
        open={showResetDialog}
        onOpenChange={setShowResetDialog}
        title="Temayı Sıfırla"
        description="Tüm tema ayarları varsayılan değerlere döndürülecek. Bu işlem geri alınamaz. Emin misiniz?"
        confirmLabel="Sıfırla"
        variant="destructive"
        icon={RotateCcw}
        onConfirm={handleResetTheme}
      />
    </div>
  );
}
