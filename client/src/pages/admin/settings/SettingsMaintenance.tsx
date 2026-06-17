import { RefreshCw } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

interface SettingsMaintenanceProps {
  isPending: boolean;
  onPurgeCache: () => void;
}

export function SettingsMaintenance({ isPending, onPurgeCache }: SettingsMaintenanceProps) {
  return (
    <Card className="border-amber-200 bg-amber-50/50">
      <CardHeader>
        <div className="flex items-center gap-3">
          <RefreshCw className="h-5 w-5 text-amber-600" />
          <CardTitle>Sistem Bakımı</CardTitle>
        </div>
      </CardHeader>
      <CardContent className="flex items-center justify-between p-6">
        <div>
          <h4 className="font-bold underline text-amber-900">Önbelleği Temizle</h4>
          <p className="text-sm text-amber-700 max-w-md">
            Değişiklikler hemen görünmüyorsa sunucu önbelleğini boşaltın.
          </p>
        </div>
        <Button
          onClick={onPurgeCache}
          disabled={isPending}
          variant="outline"
          className="border-amber-400 text-amber-700 hover:bg-amber-100"
        >
          {isPending ? 'Temizleniyor...' : 'Purge Cache'}
        </Button>
      </CardContent>
    </Card>
  );
}
