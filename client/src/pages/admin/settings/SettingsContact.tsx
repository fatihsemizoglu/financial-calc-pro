import { Mail } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import type { InsertSiteSettings } from '@shared/schema';

interface SettingsContactProps {
  formData: InsertSiteSettings;
  onFormDataChange: (data: InsertSiteSettings) => void;
}

export function SettingsContact({ formData, onFormDataChange }: SettingsContactProps) {
  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-3">
          <Mail className="h-5 w-5 text-green-500" />
          <CardTitle>İletişim Bilgileri</CardTitle>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label>E-posta</Label>
            <Input
              type="email"
              value={formData.contactEmail || ''}
              onChange={(e) => onFormDataChange({ ...formData, contactEmail: e.target.value })}
            />
          </div>
          <div className="space-y-2">
            <Label>Telefon</Label>
            <Input
              value={formData.contactPhone || ''}
              onChange={(e) => onFormDataChange({ ...formData, contactPhone: e.target.value })}
            />
          </div>
        </div>
        <div className="grid md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label>Şehir</Label>
            <Input
              value={formData.contactCity || ''}
              onChange={(e) => onFormDataChange({ ...formData, contactCity: e.target.value })}
            />
          </div>
          <div className="space-y-2">
            <Label>Ülke</Label>
            <Input
              value={formData.contactCountry || ''}
              onChange={(e) => onFormDataChange({ ...formData, contactCountry: e.target.value })}
            />
          </div>
        </div>
        <div className="space-y-2">
          <Label>Adres</Label>
          <Textarea
            value={formData.contactAddress || ''}
            onChange={(e) => onFormDataChange({ ...formData, contactAddress: e.target.value })}
          />
        </div>
        <div className="grid md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label>Çalışma Saatleri</Label>
            <Input
              placeholder="Hafta içi 09:00 - 18:00"
              value={formData.workingHours || ''}
              onChange={(e) => onFormDataChange({ ...formData, workingHours: e.target.value })}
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
