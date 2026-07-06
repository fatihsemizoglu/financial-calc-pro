import { Sparkles } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import type { InsertSiteSettings } from '@shared/schema';

interface SettingsHeroProps {
  formData: InsertSiteSettings;
  onFormDataChange: (data: InsertSiteSettings) => void;
}

export function SettingsHero({ formData, onFormDataChange }: SettingsHeroProps) {
  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-3">
          <Sparkles className="h-5 w-5 text-amber-500" />
          <CardTitle>Hero / Öne Çıkan Bölüm</CardTitle>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label>Rozet Metni</Label>
          <Input
            placeholder="Ücretsiz Finansal Araçlar"
            value={formData.heroBadgeText || ''}
            onChange={(e) => onFormDataChange({ ...formData, heroBadgeText: e.target.value })}
          />
        </div>
        <div className="grid md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label>Başlık 1</Label>
            <Input
              placeholder="Akıllı Finansal"
              value={formData.heroTitle1 || ''}
              onChange={(e) => onFormDataChange({ ...formData, heroTitle1: e.target.value })}
            />
          </div>
          <div className="space-y-2">
            <Label>Başlık 2 (vurgulu)</Label>
            <Input
              placeholder="Hesaplama Araçları"
              value={formData.heroTitle2 || ''}
              onChange={(e) => onFormDataChange({ ...formData, heroTitle2: e.target.value })}
            />
          </div>
        </div>
        <div className="space-y-2">
          <Label>Açıklama</Label>
          <Textarea
            placeholder="Kredinizi, yatırımınızı ve bütçenizi kolayca hesaplayın..."
            value={formData.heroDescription || ''}
            onChange={(e) => onFormDataChange({ ...formData, heroDescription: e.target.value })}
          />
        </div>
      </CardContent>
    </Card>
  );
}
