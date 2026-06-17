import { type Dispatch, type SetStateAction } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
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

interface ThemeSettings {
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  backgroundColor: string;
  textColor: string;
  fontFamily: string;
  fontSize: number;
  lineHeight: number;
  fontWeight: number;
  containerWidth: string;
  borderRadius: number;
  spacing: number;
  logo: string;
  favicon: string;
  brandName: string;
}

interface SettingsThemeProps {
  themeSettings: ThemeSettings;
  onThemeChange: Dispatch<SetStateAction<ThemeSettings>>;
}

const colorPalettes = [
  { name: 'Mavi Tema', primary: '#3b82f6', secondary: '#6366f1', accent: '#f59e0b' },
  { name: 'Yeşil Tema', primary: '#10b981', secondary: '#059669', accent: '#f59e0b' },
  { name: 'Mor Tema', primary: '#8b5cf6', secondary: '#7c3aed', accent: '#f472b6' },
  { name: 'Turuncu Tema', primary: '#f97316', secondary: '#ea580c', accent: '#3b82f6' },
  { name: 'Kırmızı Tema', primary: '#ef4444', secondary: '#dc2626', accent: '#f59e0b' },
];

const fontFamilies = [
  'Manrope',
  'Fraunces',
  'JetBrains Mono',
  'Bricolage Grotesque',
  'Plus Jakarta Sans',
  'Sora',
  'DM Serif Display',
  'Playfair Display',
  'Inter',
  'Poppins',
  'Montserrat',
];

export function SettingsTheme({ themeSettings, onThemeChange }: SettingsThemeProps) {
  return (
    <div className="space-y-6">
      <div className="grid lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Renk Paleti</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {colorPalettes.map((palette, i) => (
              <Button
                key={i}
                variant="outline"
                className="w-full justify-start gap-2"
                onClick={() =>
                  onThemeChange({
                    ...themeSettings,
                    primaryColor: palette.primary,
                    secondaryColor: palette.secondary,
                    accentColor: palette.accent,
                  })
                }
              >
                <div
                  className="w-4 h-4 rounded-full"
                  style={{ backgroundColor: palette.primary }}
                />
                {palette.name}
              </Button>
            ))}
            <Separator />
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <Label>Ana Renk</Label>
                <Input
                  type="color"
                  value={themeSettings.primaryColor}
                  onChange={(e) =>
                    onThemeChange({ ...themeSettings, primaryColor: e.target.value })
                  }
                />
              </div>
              <div className="space-y-1">
                <Label>İkincil Renk</Label>
                <Input
                  type="color"
                  value={themeSettings.secondaryColor}
                  onChange={(e) =>
                    onThemeChange({ ...themeSettings, secondaryColor: e.target.value })
                  }
                />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Tipografi</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <Select
              value={themeSettings.fontFamily}
              onValueChange={(v) => onThemeChange({ ...themeSettings, fontFamily: v })}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {fontFamilies.map((f) => (
                  <SelectItem key={f} value={f}>
                    {f}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <div className="space-y-2">
              <Label>Font Boyutu ({themeSettings.fontSize}px)</Label>
              <Slider
                value={[themeSettings.fontSize]}
                min={12}
                max={24}
                onValueChange={([v]) => onThemeChange({ ...themeSettings, fontSize: v ?? 16 })}
              />
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Canlı Önizleme</CardTitle>
        </CardHeader>
        <CardContent>
          <div
            className="p-10 border rounded-xl"
            style={{
              backgroundColor: themeSettings.backgroundColor,
              color: themeSettings.textColor,
              fontFamily: themeSettings.fontFamily,
            }}
          >
            <h3 className="text-2xl font-bold mb-4" style={{ color: themeSettings.primaryColor }}>
              {themeSettings.brandName}
            </h3>
            <p className="mb-4">Bu, temanızın nasıl görüneceğine dair bir önizlemedir.</p>
            <Button style={{ backgroundColor: themeSettings.primaryColor, color: 'white' }}>
              Örnek Buton
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
