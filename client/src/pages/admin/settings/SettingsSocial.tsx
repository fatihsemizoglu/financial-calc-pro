import { Facebook } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import type { InsertSiteSettings } from '@shared/schema';

interface SettingsSocialProps {
  formData: InsertSiteSettings;
  onFormDataChange: (data: InsertSiteSettings) => void;
}

export function SettingsSocial({ formData, onFormDataChange }: SettingsSocialProps) {
  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-3">
          <Facebook className="h-5 w-5 text-purple-500" />
          <CardTitle>Sosyal Medya</CardTitle>
        </div>
      </CardHeader>
      <CardContent className="grid md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label>Facebook</Label>
          <Input
            value={formData.socialFacebook || ''}
            onChange={(e) => onFormDataChange({ ...formData, socialFacebook: e.target.value })}
          />
        </div>
        <div className="space-y-2">
          <Label>Twitter</Label>
          <Input
            value={formData.socialTwitter || ''}
            onChange={(e) => onFormDataChange({ ...formData, socialTwitter: e.target.value })}
          />
        </div>
        <div className="space-y-2">
          <Label>LinkedIn</Label>
          <Input
            value={formData.socialLinkedin || ''}
            onChange={(e) => onFormDataChange({ ...formData, socialLinkedin: e.target.value })}
          />
        </div>
        <div className="space-y-2">
          <Label>Instagram</Label>
          <Input
            value={formData.socialInstagram || ''}
            onChange={(e) => onFormDataChange({ ...formData, socialInstagram: e.target.value })}
          />
        </div>
        <div className="space-y-2">
          <Label>YouTube</Label>
          <Input
            value={formData.socialYoutube || ''}
            onChange={(e) => onFormDataChange({ ...formData, socialYoutube: e.target.value })}
          />
        </div>
        <div className="space-y-2">
          <Label>TikTok</Label>
          <Input
            value={formData.socialTiktok || ''}
            onChange={(e) => onFormDataChange({ ...formData, socialTiktok: e.target.value })}
          />
        </div>
        <div className="space-y-2">
          <Label>GitHub</Label>
          <Input
            value={formData.socialGithub || ''}
            onChange={(e) => onFormDataChange({ ...formData, socialGithub: e.target.value })}
          />
        </div>
        <div className="space-y-2">
          <Label>Telegram</Label>
          <Input
            value={formData.socialTelegram || ''}
            onChange={(e) => onFormDataChange({ ...formData, socialTelegram: e.target.value })}
          />
        </div>
        <div className="space-y-2">
          <Label>WhatsApp</Label>
          <Input
            value={formData.socialWhatsapp || ''}
            onChange={(e) => onFormDataChange({ ...formData, socialWhatsapp: e.target.value })}
          />
        </div>
      </CardContent>
    </Card>
  );
}
