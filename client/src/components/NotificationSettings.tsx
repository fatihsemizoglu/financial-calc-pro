import { useState, useEffect } from 'react';
import { Bell, BellOff, Clock, Globe } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { toast } from '@/hooks/use-toast';
import { usePushNotifications } from '@/hooks/usePushNotifications';

type NotificationCategory =
  | 'cat_central_bank'
  | 'cat_tax_reminders'
  | 'cat_legal_updates'
  | 'cat_market_news'
  | 'cat_calculation_updates'
  | 'cat_blog_posts'
  | 'cat_marketing';

interface NotificationPreferences {
  push_enabled: boolean;
  cat_central_bank: boolean;
  cat_tax_reminders: boolean;
  cat_legal_updates: boolean;
  cat_market_news: boolean;
  cat_calculation_updates: boolean;
  cat_blog_posts: boolean;
  cat_marketing: boolean;
  quiet_hours_enabled: boolean;
  quiet_hours_start: string;
  quiet_hours_end: string;
  timezone: string;
}

const DEFAULT_PREFERENCES: NotificationPreferences = {
  push_enabled: true,
  cat_central_bank: true,
  cat_tax_reminders: true,
  cat_legal_updates: true,
  cat_market_news: true,
  cat_calculation_updates: true,
  cat_blog_posts: true,
  cat_marketing: false,
  quiet_hours_enabled: false,
  quiet_hours_start: '22:00',
  quiet_hours_end: '08:00',
  timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'Europe/Istanbul',
};

const CATEGORY_LABELS: Record<NotificationCategory, { label: string; description: string }> = {
  cat_central_bank: {
    label: 'Merkez Bankası Faiz Kararları',
    description: 'PPK faiz kararları ve para politikası güncellemeleri',
  },
  cat_tax_reminders: {
    label: 'Vergi Hatırlatmaları',
    description: 'KDV, gelir vergisi ve diğer önemli vergi tarihleri',
  },
  cat_legal_updates: {
    label: 'Mevzuat Güncellemeleri',
    description: 'Finansal düzenlemeler ve yasal değişiklikler',
  },
  cat_market_news: {
    label: 'Piyasa Haberleri',
    description: 'Döviz, altın ve borsa güncel gelişmeler',
  },
  cat_calculation_updates: {
    label: 'Hesaplama Güncellemeleri',
    description: 'Yeni hesaplama araçları ve özellik eklemeleri',
  },
  cat_blog_posts: {
    label: 'Blog Yazıları',
    description: 'Finansal rehberler ve analiz yazıları',
  },
  cat_marketing: {
    label: 'Kampanya ve Duyurular',
    description: 'Yeni özellikler ve özel kampanyalar',
  },
};

export function NotificationSettings() {
  const [preferences, setPreferences] = useState<NotificationPreferences>(DEFAULT_PREFERENCES);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const { isSubscribed, isSupported, subscribe, unsubscribe, isSubscribing } =
    usePushNotifications();

  useEffect(() => {
    loadPreferences();
  }, []);

  const loadPreferences = async () => {
    try {
      const resp = await fetch('/api/notifications/preferences');
      if (resp.ok) {
        const data = await resp.json();
        setPreferences({ ...DEFAULT_PREFERENCES, ...data });
      }
    } catch {
      // Use defaults
    } finally {
      setIsLoading(false);
    }
  };

  const savePreferences = async (updated: NotificationPreferences) => {
    setIsSaving(true);
    try {
      const resp = await fetch('/api/notifications/preferences', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updated),
      });
      if (resp.ok) {
        toast({ title: 'Ayarlar kaydedildi', duration: 3000 });
      }
    } catch {
      toast({ title: 'Ayarlar kaydedilemedi', variant: 'destructive', duration: 3000 });
    } finally {
      setIsSaving(false);
    }
  };

  const toggleCategory = (category: NotificationCategory) => {
    const updated = { ...preferences, [category]: !preferences[category] };
    setPreferences(updated);
    savePreferences(updated);
  };

  const handlePushToggle = async (enabled: boolean) => {
    if (enabled && !isSubscribed) {
      const success = await subscribe();
      if (!success) {
        toast({
          title: 'Bildirim izni alınamadı',
          description: 'Lütfen tarayıcı ayarlarından bildirim iznini kontrol edin.',
          variant: 'destructive',
          duration: 5000,
        });
        return;
      }
    } else if (!enabled && isSubscribed) {
      await unsubscribe();
    }
    const updated = { ...preferences, push_enabled: enabled };
    setPreferences(updated);
    savePreferences(updated);
  };

  if (!isSupported) {
    return (
      <Card>
        <CardContent className="py-6 text-center text-muted-foreground">
          <BellOff className="h-8 w-8 mx-auto mb-2 opacity-50" />
          <p>Tarayıcınız push bildirimleri desteklemiyor.</p>
        </CardContent>
      </Card>
    );
  }

  if (isLoading) {
    return (
      <Card>
        <CardContent className="py-6 text-center text-muted-foreground">
          <div className="animate-pulse h-4 w-32 mx-auto bg-gray-200 rounded" />
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Bell className="h-5 w-5 text-violet-600" />
          Bildirim Ayarları
        </CardTitle>
        <CardDescription>Hangi kategorilerde bildirim almak istediğinizi seçin.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <Label htmlFor="push-master" className="font-medium">
              Push Bildirimleri
            </Label>
            <p className="text-sm text-muted-foreground">
              {isSubscribed ? 'Bildirimler aktif' : 'Bildirimler kapalı'}
            </p>
          </div>
          <Switch
            id="push-master"
            checked={preferences.push_enabled}
            onCheckedChange={handlePushToggle}
            disabled={isSubscribing}
          />
        </div>

        {preferences.push_enabled && (
          <>
            <div className="space-y-3">
              <Label className="text-sm font-medium text-muted-foreground">KATEGORİLER</Label>
              {(Object.keys(CATEGORY_LABELS) as NotificationCategory[]).map((cat) => (
                <div key={cat} className="flex items-center justify-between py-1">
                  <div>
                    <Label htmlFor={cat} className="text-sm cursor-pointer">
                      {CATEGORY_LABELS[cat].label}
                    </Label>
                    <p className="text-xs text-muted-foreground">
                      {CATEGORY_LABELS[cat].description}
                    </p>
                  </div>
                  <Switch
                    id={cat}
                    checked={preferences[cat]}
                    onCheckedChange={() => toggleCategory(cat)}
                  />
                </div>
              ))}
            </div>

            <div className="pt-4 border-t">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <Clock className="h-4 w-4 text-muted-foreground" />
                  <Label htmlFor="quiet-hours" className="font-medium">
                    Sessiz Saatler
                  </Label>
                </div>
                <Switch
                  id="quiet-hours"
                  checked={preferences.quiet_hours_enabled}
                  onCheckedChange={(checked) => {
                    const updated = { ...preferences, quiet_hours_enabled: checked };
                    setPreferences(updated);
                    savePreferences(updated);
                  }}
                />
              </div>
              {preferences.quiet_hours_enabled && (
                <div className="flex items-center gap-4 pl-6">
                  <div>
                    <Label htmlFor="quiet-start" className="text-xs">
                      Başlangıç
                    </Label>
                    <input
                      id="quiet-start"
                      type="time"
                      value={preferences.quiet_hours_start}
                      onChange={(e) => {
                        const updated = { ...preferences, quiet_hours_start: e.target.value };
                        setPreferences(updated);
                        savePreferences(updated);
                      }}
                      className="block w-full mt-1 px-2 py-1 text-sm border rounded-md"
                    />
                  </div>
                  <div>
                    <Label htmlFor="quiet-end" className="text-xs">
                      Bitiş
                    </Label>
                    <input
                      id="quiet-end"
                      type="time"
                      value={preferences.quiet_hours_end}
                      onChange={(e) => {
                        const updated = { ...preferences, quiet_hours_end: e.target.value };
                        setPreferences(updated);
                        savePreferences(updated);
                      }}
                      className="block w-full mt-1 px-2 py-1 text-sm border rounded-md"
                    />
                  </div>
                </div>
              )}
            </div>

            <div className="flex items-center gap-2 text-xs text-muted-foreground pt-2 border-t">
              <Globe className="h-3 w-3" />
              <span>Saat dilimi: {preferences.timezone}</span>
            </div>
          </>
        )}

        {isSaving && <p className="text-xs text-green-600 text-center">Kaydediliyor...</p>}
      </CardContent>
    </Card>
  );
}
