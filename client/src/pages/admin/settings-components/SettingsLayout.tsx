import { type Dispatch, type SetStateAction } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';

interface SiteSettings {
  headerSticky: boolean;
  headerTransparent: boolean;
  footerText: string;
  footerColumns: number;
  showSocialLinks: boolean;
  footerNewsletter: boolean;
}

interface SettingsLayoutProps {
  siteSettings: SiteSettings;
  onSiteChange: Dispatch<SetStateAction<SiteSettings>>;
}

export function SettingsLayout({ siteSettings, onSiteChange }: SettingsLayoutProps) {
  return (
    <div className="space-y-6">
      {/* Header Settings */}
      <Card>
        <CardHeader>
          <CardTitle>Header Ayarları</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <Label>Yapışkan Header</Label>
            <Switch
              checked={siteSettings.headerSticky}
              onCheckedChange={(c) => onSiteChange({ ...siteSettings, headerSticky: c })}
            />
          </div>
          <div className="flex items-center justify-between">
            <Label>Şeffaf Header</Label>
            <Switch
              checked={siteSettings.headerTransparent}
              onCheckedChange={(c) => onSiteChange({ ...siteSettings, headerTransparent: c })}
            />
          </div>
        </CardContent>
      </Card>

      {/* Footer Settings */}
      <Card>
        <CardHeader>
          <CardTitle>Footer Ayarları</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <Label>Footer Metni</Label>
          <Textarea
            value={siteSettings.footerText}
            onChange={(e) => onSiteChange({ ...siteSettings, footerText: e.target.value })}
          />
          <div className="flex items-center justify-between">
            <Label>Sosyal Medya Linkleri</Label>
            <Switch
              checked={siteSettings.showSocialLinks}
              onCheckedChange={(c) => onSiteChange({ ...siteSettings, showSocialLinks: c })}
            />
          </div>
          <div className="flex items-center justify-between">
            <Label>Bülten Aboneliği</Label>
            <Switch
              checked={siteSettings.footerNewsletter}
              onCheckedChange={(c) => onSiteChange({ ...siteSettings, footerNewsletter: c })}
            />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
