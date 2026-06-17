import { type Dispatch, type SetStateAction } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';

interface SiteSettings {
  heroTitle: string;
  heroSubtitle: string;
  heroButtonText: string;
  showFeaturedCalculations: boolean;
  showRecentCalculations: boolean;
  showPopularCalculations: boolean;
  showBlogSection: boolean;
}

interface SettingsHomepageProps {
  siteSettings: SiteSettings;
  onSiteChange: Dispatch<SetStateAction<SiteSettings>>;
}

export function SettingsHomepage({ siteSettings, onSiteChange }: SettingsHomepageProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Anasayfa İçeriği</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-1">
          <Label>Hero Başlığı</Label>
          <Input
            value={siteSettings.heroTitle}
            onChange={(e) => onSiteChange({ ...siteSettings, heroTitle: e.target.value })}
          />
        </div>
        <div className="space-y-1">
          <Label>Hero Alt Başlığı</Label>
          <Textarea
            value={siteSettings.heroSubtitle}
            onChange={(e) => onSiteChange({ ...siteSettings, heroSubtitle: e.target.value })}
          />
        </div>
        <div className="space-y-1">
          <Label>Buton Metni</Label>
          <Input
            value={siteSettings.heroButtonText}
            onChange={(e) => onSiteChange({ ...siteSettings, heroButtonText: e.target.value })}
          />
        </div>
      </CardContent>
    </Card>
  );
}
