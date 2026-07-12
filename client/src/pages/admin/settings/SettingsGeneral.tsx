import { Globe } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import type { InsertSiteSettings } from '@shared/schema';

interface SettingsGeneralProps {
  formData: InsertSiteSettings;
  onFormDataChange: (data: InsertSiteSettings) => void;
}

export function SettingsGeneral({ formData, onFormDataChange }: SettingsGeneralProps) {
  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-3">
          <Globe className="h-5 w-5 text-blue-500" />
          <CardTitle>Genel Bilgiler</CardTitle>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label>Site Adı</Label>
            <Input
              value={formData.siteName || ''}
              onChange={(e) => onFormDataChange({ ...formData, siteName: e.target.value })}
            />
          </div>
          <div className="space-y-2">
            <Label>Site Sloganı</Label>
            <Input
              value={formData.siteSlogan || ''}
              onChange={(e) => onFormDataChange({ ...formData, siteSlogan: e.target.value })}
            />
          </div>
        </div>
        <div className="space-y-2">
          <Label>Site Açıklaması</Label>
          <Textarea
            value={formData.siteDescription || ''}
            onChange={(e) => onFormDataChange({ ...formData, siteDescription: e.target.value })}
          />
        </div>
        <div className="grid md:grid-cols-3 gap-4">
          <div className="space-y-2">
            <Label>Logo URL</Label>
            <Input
              value={formData.logo || ''}
              onChange={(e) => onFormDataChange({ ...formData, logo: e.target.value })}
            />
          </div>
          <div className="space-y-2">
            <Label>Favicon URL</Label>
            <Input
              placeholder="/favicon.ico"
              value={formData.favicon || ''}
              onChange={(e) => onFormDataChange({ ...formData, favicon: e.target.value })}
            />
          </div>
          <div className="space-y-2">
            <Label>Meta Açıklama (SEO)</Label>
            <Input
              value={formData.metaDescription || ''}
              onChange={(e) => onFormDataChange({ ...formData, metaDescription: e.target.value })}
            />
          </div>
        </div>
        <div className="grid md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label>Hakkımızda Metni</Label>
            <Textarea
              value={formData.aboutText || ''}
              onChange={(e) => onFormDataChange({ ...formData, aboutText: e.target.value })}
            />
          </div>
          <div className="space-y-2">
            <Label>Altbilgi Metni</Label>
            <Textarea
              value={formData.footerText || ''}
              onChange={(e) => onFormDataChange({ ...formData, footerText: e.target.value })}
            />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
