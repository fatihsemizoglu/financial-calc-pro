import { useEffect, useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Helmet } from 'react-helmet-async';
import {
  Bell,
  BellOff,
  BellRing,
  Clock,
  Landmark,
  Newspaper,
  Calculator,
  Scale,
  ReceiptText,
  FileText,
  Megaphone,
  Info,
  Loader2,
  RefreshCw,
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Skeleton } from '@/components/ui/skeleton';
import { useToast } from '@/hooks/use-toast';
import { db, type NotificationPreferences } from '@/lib/api';
import {
  DEFAULT_PREFERENCES,
  isPushSupported,
  getPermissionState,
  getCurrentPushSubscription,
  enablePushNotifications,
  disablePushNotifications,
} from '@/lib/pushClient';

interface CategoryItem {
  key: keyof NotificationPreferences;
  label: string;
  description: string;
  Icon: typeof Bell;
}

const CATEGORIES: CategoryItem[] = [
  {
    key: 'cat_central_bank',
    label: 'Merkez Bankası & Kurlar',
    description: 'TCMB faiz kararları ve günlük kur değişimleri',
    Icon: Landmark,
  },
  {
    key: 'cat_tax_reminders',
    label: 'Vergi Takvimi Hatırlatıcıları',
    description: 'Beyanname, prim ve ödeme son günleri',
    Icon: ReceiptText,
  },
  {
    key: 'cat_legal_updates',
    label: 'Yasal Düzenlemeler',
    description: 'Vergi oranları, asgari ücret ve mevzuat değişiklikleri',
    Icon: Scale,
  },
  {
    key: 'cat_market_news',
    label: 'Piyasa Haberleri',
    description: 'Borsa, altın, döviz ve enflasyon gelişmeleri',
    Icon: Newspaper,
  },
  {
    key: 'cat_calculation_updates',
    label: 'Hesaplama Güncellemeleri',
    description: 'Güncel parametrelerle güncellenen hesaplama araçları',
    Icon: Calculator,
  },
  {
    key: 'cat_blog_posts',
    label: 'Yeni Blog Yazıları',
    description: 'Finansal rehberler ve analizler',
    Icon: FileText,
  },
  {
    key: 'cat_marketing',
    label: 'Kampanya & Duyurular',
    description: 'Yeni özellik duyuruları ve kampanyalar',
    Icon: Megaphone,
  },
];

export default function NotificationSettingsPage() {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const [prefs, setPrefs] = useState<NotificationPreferences>(DEFAULT_PREFERENCES);
  const [isSubscribed, setIsSubscribed] = useState<boolean | null>(null);
  const [permission, setPermission] = useState<NotificationPermission | 'unsupported'>(
    getPermissionState(),
  );

  const pushSupported = isPushSupported();

  // ── Queries ────────────────────────────────────────────────────────
  const healthQuery = useQuery({
    queryKey: ['notifications-health'],
    queryFn: db.notifications.getHealth,
    staleTime: 60_000,
  });

  const preferencesQuery = useQuery({
    queryKey: ['notification-preferences'],
    queryFn: db.notifications.getPreferences,
    staleTime: 30_000,
  });

  // Sync server preferences into local state when loaded
  useEffect(() => {
    if (preferencesQuery.data) {
      setPrefs((prev) => ({ ...prev, ...preferencesQuery.data }));
    }
  }, [preferencesQuery.data]);

  // Detect existing browser subscription
  useEffect(() => {
    if (!pushSupported) return;
    let cancelled = false;
    getCurrentPushSubscription().then((sub) => {
      if (!cancelled) setIsSubscribed(!!sub);
    });
    return () => {
      cancelled = true;
    };
  }, [pushSupported]);

  // React to permission changes made via the browser UI (e.g. site settings)
  useEffect(() => {
    if (!('Notification' in window)) return;
    const id = window.setInterval(() => setPermission(getPermissionState()), 2000);
    return () => window.clearInterval(id);
  }, []);

  // ── Mutations ──────────────────────────────────────────────────────
  const saveMutation = useMutation({
    mutationFn: (updates: Partial<NotificationPreferences>) =>
      db.notifications.savePreferences(updates),
    onSuccess: (data) => {
      queryClient.setQueryData(['notification-preferences'], data);
      toast({ title: 'Ayarlar kaydedildi', description: 'Bildirim tercihleriniz güncellendi.' });
    },
    onError: (error: Error) => {
      toast({ title: 'Ayarlar kaydedilemedi', description: error.message, variant: 'destructive' });
    },
  });

  const enableMutation = useMutation({
    mutationFn: async () => {
      await enablePushNotifications('Tarayıcı');
      setIsSubscribed(true);
      setPermission(getPermissionState());
      if (!prefs.push_enabled) {
        saveMutation.mutate({ push_enabled: true });
      }
    },
    onSuccess: () => {
      setPrefs((p) => ({ ...p, push_enabled: true }));
      toast({
        title: 'Bildirimler açıldı',
        description: 'Artık seçtiğiniz kategorilerdeki bildirimleri alacaksınız.',
      });
    },
    onError: (error: Error) => {
      toast({ title: 'Bildirimler açılamadı', description: error.message, variant: 'destructive' });
    },
  });

  const disableMutation = useMutation({
    mutationFn: async () => {
      await disablePushNotifications();
      setIsSubscribed(false);
      if (prefs.push_enabled) {
        saveMutation.mutate({ push_enabled: false });
      }
    },
    onSuccess: () => {
      setPrefs((p) => ({ ...p, push_enabled: false }));
      toast({ title: 'Bildirimler kapatıldı', description: 'Push aboneliğiniz kaldırıldı.' });
    },
    onError: (error: Error) => {
      toast({
        title: 'Bildirimler kapatılamadı',
        description: error.message,
        variant: 'destructive',
      });
    },
  });

  // ── Helpers ────────────────────────────────────────────────────────
  const updatePref = (key: keyof NotificationPreferences, value: boolean | string) =>
    setPrefs((prev) => ({ ...prev, [key]: value }));

  const allCategoriesOn = CATEGORIES.every((c) => prefs[c.key] !== false);

  const toggleAllCategories = (on: boolean) => {
    setPrefs((prev) => {
      const next = { ...prev } as Record<string, unknown>;
      for (const c of CATEGORIES) next[c.key as string] = on;
      return next as NotificationPreferences;
    });
  };

  const saving = saveMutation.isPending || enableMutation.isPending || disableMutation.isPending;

  const permissionBadge = () => {
    if (!pushSupported) return <Badge variant="secondary">Desteklenmiyor</Badge>;
    if (permission === 'granted' && isSubscribed)
      return (
        <Badge className="bg-emerald-100 text-emerald-800 hover:bg-emerald-100">
          <BellRing className="mr-1 h-3 w-3" /> Aktif
        </Badge>
      );
    if (permission === 'denied') return <Badge variant="destructive">İzin Reddedildi</Badge>;
    if (permission === 'granted') return <Badge>İzin Var — Abone Değil</Badge>;
    return <Badge variant="outline">Kapalı</Badge>;
  };

  return (
    <>
      <Helmet>
        <title>Bildirim Ayarları - FinancialCalcPro</title>
        <meta
          name="description"
          content="Push bildirim tercihlerinizi yönetin: vergi hatırlatıcıları, kur güncellemeleri, yasal düzenlemeler ve daha fazlası."
        />
      </Helmet>

      <div className="mx-auto max-w-2xl px-4 py-8">
        {/* Header */}
        <div className="mb-8 flex items-start gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-500 to-purple-600 text-white shadow-lg">
            <Bell className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Bildirim Ayarları</h1>
            <p className="mt-1 text-sm text-slate-600">
              Hangi konularda haberdar olmak istediğinizi seçin; tercihleriniz kaydedilir.
            </p>
          </div>
        </div>

        {/* Device-scope info */}
        <Alert className="mb-6 border-slate-200 bg-slate-50">
          <Info className="h-4 w-4 text-slate-500" />
          <AlertTitle className="text-slate-800">Cihaz bazlı ayarlar</AlertTitle>
          <AlertDescription className="text-slate-600">
            Push aboneliği tarayıcı ve cihaz bazında çalışır. Kategoriler ve sessiz saatler
            kaydedilir; diğer cihazlarda aynı ayarları uygulamanız gerekir.
          </AlertDescription>
        </Alert>

        {/* Push status card */}
        <Card className="mb-6">
          <CardHeader className="flex flex-row items-start justify-between space-y-0">
            <div>
              <CardTitle>Tarayıcı Bildirimleri</CardTitle>
              <CardDescription>
                Anlık push bildirimlerini bu cihazda açın veya kapatın.
              </CardDescription>
            </div>
            {permissionBadge()}
          </CardHeader>
          <CardContent>
            {!pushSupported ? (
              <p className="text-sm text-slate-500">
                Tarayıcınız veya cihazınız push bildirimleri desteklemiyor.
              </p>
            ) : permission === 'denied' ? (
              <p className="text-sm text-amber-700">
                Bu site için bildirim izni reddedilmiş. Tarayıcınızın adres çubuğundaki kilit
                simgesinden izni yeniden verebilirsiniz.
              </p>
            ) : isSubscribed === null && healthQuery.isLoading ? (
              <Skeleton className="h-9 w-full" />
            ) : isSubscribed ? (
              <Button
                variant="outline"
                onClick={() => disableMutation.mutate()}
                disabled={disableMutation.isPending}
                className="gap-2"
              >
                {disableMutation.isPending ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <BellOff className="h-4 w-4" />
                )}
                Bu Cihazda Bildirimleri Kapat
              </Button>
            ) : (
              <Button
                onClick={() => enableMutation.mutate()}
                disabled={enableMutation.isPending}
                className="gap-2 bg-violet-600 hover:bg-violet-700"
              >
                {enableMutation.isPending ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <BellRing className="h-4 w-4" />
                )}
                Bildirimlere İzin Ver &amp; Aktifleştir
              </Button>
            )}

            {healthQuery.data && !healthQuery.data.vapidConfigured && (
              <p className="mt-3 text-xs text-amber-600">
                Sunucuda push servisi henüz yapılandırılmadı (VAPID anahtarları eksik). Abonelik
                kaydedilemeyebilir.
              </p>
            )}
          </CardContent>
        </Card>

        {/* Categories card */}
        <Card className="mb-6">
          <CardHeader className="flex flex-row items-start justify-between space-y-0">
            <div>
              <CardTitle>Bildirim Kategorileri</CardTitle>
              <CardDescription>Hangi konularda bildirim almak istersiniz?</CardDescription>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => toggleAllCategories(!allCategoriesOn)}
              className="shrink-0 gap-1.5 text-xs"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              {allCategoriesOn ? 'Tümünü Kapat' : 'Tümünü Aç'}
            </Button>
          </CardHeader>
          <CardContent className="space-y-1">
            {CATEGORIES.map((category, index) => (
              <div key={category.key}>
                {index > 0 && <Separator className="my-3" />}
                <label className="flex cursor-pointer items-start justify-between gap-4">
                  <span className="flex items-start gap-3">
                    <category.Icon className="mt-0.5 h-5 w-5 shrink-0 text-slate-400" />
                    <span>
                      <span className="block text-sm font-medium text-slate-900">
                        {category.label}
                      </span>
                      <span className="mt-0.5 block text-xs text-slate-500">
                        {category.description}
                      </span>
                    </span>
                  </span>
                  <Switch
                    checked={prefs[category.key] !== false}
                    onCheckedChange={(checked) => updatePref(category.key, checked)}
                    aria-label={category.label}
                  />
                </label>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Quiet hours card */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-slate-400" />
              Sessiz Saatler
            </CardTitle>
            <CardDescription>Belirttiğiniz saatler arasında bildirim gönderilmez.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="mb-4 flex items-center justify-between">
              <Label htmlFor="quiet-hours-enabled" className="cursor-pointer text-sm font-normal">
                Sessiz saatleri etkinleştir
              </Label>
              <Switch
                id="quiet-hours-enabled"
                checked={prefs.quiet_hours_enabled === true}
                onCheckedChange={(checked) => updatePref('quiet_hours_enabled', checked)}
              />
            </div>

            {prefs.quiet_hours_enabled === true && (
              <div className="grid grid-cols-2 items-end gap-4">
                <div className="space-y-1.5">
                  <Label htmlFor="quiet-hours-start" className="text-xs text-slate-500">
                    Başlangıç
                  </Label>
                  <Input
                    id="quiet-hours-start"
                    type="time"
                    value={prefs.quiet_hours_start ?? '22:00'}
                    onChange={(e) => updatePref('quiet_hours_start', e.target.value)}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="quiet-hours-end" className="text-xs text-slate-500">
                    Bitiş
                  </Label>
                  <Input
                    id="quiet-hours-end"
                    type="time"
                    value={prefs.quiet_hours_end ?? '08:00'}
                    onChange={(e) => updatePref('quiet_hours_end', e.target.value)}
                  />
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Save button */}
        <div className="flex justify-end">
          <Button
            onClick={() => saveMutation.mutate(prefs)}
            disabled={saving || preferencesQuery.isLoading}
            className="min-w-36 gap-2"
          >
            {saveMutation.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
            Ayarları Kaydet
          </Button>
        </div>
      </div>
    </>
  );
}
