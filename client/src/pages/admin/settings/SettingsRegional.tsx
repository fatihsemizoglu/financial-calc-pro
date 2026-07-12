import { Globe } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import type { InsertSiteSettings } from '@shared/schema';

interface SettingsRegionalProps {
  formData: InsertSiteSettings;
  onFormDataChange: (data: InsertSiteSettings) => void;
}

export function SettingsRegional({ formData, onFormDataChange }: SettingsRegionalProps) {
  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-3">
          <Globe className="h-5 w-5 text-cyan-500" />
          <CardTitle>Bölgesel Ayarlar</CardTitle>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid md:grid-cols-3 gap-4">
          <div className="space-y-2">
            <Label>Dil</Label>
            <Input
              placeholder="tr"
              value={formData.language || ''}
              onChange={(e) => onFormDataChange({ ...formData, language: e.target.value })}
            />
          </div>
          <div className="space-y-2">
            <Label>Bölge</Label>
            <Input
              placeholder="TR"
              value={formData.region || ''}
              onChange={(e) => onFormDataChange({ ...formData, region: e.target.value })}
            />
          </div>
          <div className="space-y-2">
            <Label>Para Birimi</Label>
            <Input
              placeholder="TRY"
              value={formData.currency || ''}
              onChange={(e) => onFormDataChange({ ...formData, currency: e.target.value })}
            />
          </div>
        </div>
        <div className="grid md:grid-cols-3 gap-4">
          <div className="space-y-2">
            <Label>Tarih Formatı</Label>
            <Input
              placeholder="DD.MM.YYYY"
              value={formData.dateFormat || ''}
              onChange={(e) => onFormDataChange({ ...formData, dateFormat: e.target.value })}
            />
          </div>
          <div className="space-y-2">
            <Label>Saat Formatı</Label>
            <Input
              placeholder="HH:mm"
              value={formData.timeFormat || ''}
              onChange={(e) => onFormDataChange({ ...formData, timeFormat: e.target.value })}
            />
          </div>
          <div className="space-y-2">
            <Label>Saat Dilimi</Label>
            <Input
              placeholder="Europe/Istanbul"
              value={formData.timezone || ''}
              onChange={(e) => onFormDataChange({ ...formData, timezone: e.target.value })}
            />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
