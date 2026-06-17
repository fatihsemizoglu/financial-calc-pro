import { type Dispatch, type SetStateAction } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

interface SiteSettings {
  contactEmail: string;
  contactPhone: string;
  contactAddress: string;
  socialFacebook: string;
  socialTwitter: string;
  socialLinkedin: string;
  socialInstagram: string;
}

interface SettingsContactProps {
  siteSettings: SiteSettings;
  onSiteChange: Dispatch<SetStateAction<SiteSettings>>;
}

export function SettingsContact({ siteSettings, onSiteChange }: SettingsContactProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>İletişim & Sosyal Medya</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1">
            <Label>E-posta</Label>
            <Input
              value={siteSettings.contactEmail}
              onChange={(e) => onSiteChange({ ...siteSettings, contactEmail: e.target.value })}
            />
          </div>
          <div className="space-y-1">
            <Label>Telefon</Label>
            <Input
              value={siteSettings.contactPhone}
              onChange={(e) => onSiteChange({ ...siteSettings, contactPhone: e.target.value })}
            />
          </div>
        </div>
        <div className="space-y-1">
          <Label>Adres</Label>
          <Input
            value={siteSettings.contactAddress}
            onChange={(e) => onSiteChange({ ...siteSettings, contactAddress: e.target.value })}
          />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1">
            <Label>Facebook</Label>
            <Input
              value={siteSettings.socialFacebook}
              onChange={(e) => onSiteChange({ ...siteSettings, socialFacebook: e.target.value })}
            />
          </div>
          <div className="space-y-1">
            <Label>Twitter</Label>
            <Input
              value={siteSettings.socialTwitter}
              onChange={(e) => onSiteChange({ ...siteSettings, socialTwitter: e.target.value })}
            />
          </div>
          <div className="space-y-1">
            <Label>LinkedIn</Label>
            <Input
              value={siteSettings.socialLinkedin}
              onChange={(e) => onSiteChange({ ...siteSettings, socialLinkedin: e.target.value })}
            />
          </div>
          <div className="space-y-1">
            <Label>Instagram</Label>
            <Input
              value={siteSettings.socialInstagram}
              onChange={(e) => onSiteChange({ ...siteSettings, socialInstagram: e.target.value })}
            />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
