/**
 * TaxCalendarReminderButton (Phase 6)
 *
 * Vergi takvimi detay panelinde kullanicinin kisisel push hatirlaticisi
 * kurmasini saglar. Akis: push izni/abonelik -> gun secimi -> kayit.
 * Mevcut hatirlatici varsa kaldirma butonu gosterilir.
 */
import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Bell, BellRing, BellOff, Loader2, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { toast } from 'react-hot-toast';
import { db, type UserTaxReminderItem } from '@/lib/api';
import {
  enablePushNotifications,
  getCurrentPushSubscription,
  getPermissionState,
  isPushSupported,
} from '@/lib/pushClient';

const DAY_OPTIONS = [1, 3, 7] as const;

interface Props {
  taxType: string; // beyanname slug
  displayName: string;
  color: string;
}

export default function TaxCalendarReminderButton({ taxType, displayName, color }: Props) {
  const queryClient = useQueryClient();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [daysBefore, setDaysBefore] = useState<number>(3);
  const [busy, setBusy] = useState(false);

  const { data: subscription, isLoading: subLoading } = useQuery({
    queryKey: ['push-subscription'],
    queryFn: getCurrentPushSubscription,
    staleTime: 60_000,
    enabled: isPushSupported(),
  });

  const endpoint = subscription?.endpoint ?? null;

  const { data: remindersData } = useQuery({
    queryKey: ['user-tax-reminders', endpoint],
    queryFn: () => db.taxReminders.list(endpoint!),
    enabled: !!endpoint,
    staleTime: 30_000,
  });

  const existing: UserTaxReminderItem | undefined = remindersData?.reminders.find(
    (r) => r.tax_type === taxType,
  );

  const saveMutation = useMutation({
    mutationFn: (vars: { endpoint: string; daysBefore: number }) =>
      db.taxReminders.save({ endpoint: vars.endpoint, taxType, daysBefore: vars.daysBefore }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['user-tax-reminders', endpoint] });
      toast.success(`Hatırlatıcı kuruldu: son günden ${daysBefore} gün önce bildirim alacaksınız.`);
      setDialogOpen(false);
    },
    onError: (err: Error) => {
      toast.error(err.message || 'Hatırlatıcı kaydedilemedi');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: () => db.taxReminders.remove(existing!.id, endpoint!),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['user-tax-reminders', endpoint] });
      toast.success('Hatırlatıcı kaldırıldı');
    },
    onError: (err: Error) => {
      toast.error(err.message || 'Hatırlatıcı kaldırılamadı');
    },
  });

  if (!isPushSupported()) return null;

  async function handleEnableAndOpen() {
    setBusy(true);
    try {
      let ep = endpoint;
      if (!ep) {
        const sub = await enablePushNotifications('Vergi Takvimi');
        ep = sub.endpoint;
        await queryClient.invalidateQueries({ queryKey: ['push-subscription'] });
      }
      setDialogOpen(true);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Bildirim izni alınamadı');
    } finally {
      setBusy(false);
    }
  }

  const permission = getPermissionState();

  // ── Mevcut hatirlatici: kaldirma butonu ──
  if (existing) {
    return (
      <Button
        variant="outline"
        size="sm"
        className="mt-2 gap-1.5 w-full border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 hover:text-emerald-800"
        onClick={() => deleteMutation.mutate()}
        disabled={deleteMutation.isPending}
      >
        {deleteMutation.isPending ? (
          <Loader2 className="w-3.5 h-3.5 animate-spin" />
        ) : (
          <BellRing className="w-3.5 h-3.5" />
        )}
        Hatırlatıcı aktif (son {existing.days_before} gün) — kaldırmak için tıklayın
        <Trash2 className="w-3 h-3 ml-auto opacity-60" />
      </Button>
    );
  }

  return (
    <>
      <Button
        variant="outline"
        size="sm"
        className="mt-2 gap-1.5 w-full"
        style={{ borderColor: `${color}40`, color }}
        onClick={handleEnableAndOpen}
        disabled={busy || subLoading || saveMutation.isPending}
      >
        {busy || subLoading ? (
          <Loader2 className="w-3.5 h-3.5 animate-spin" />
        ) : (
          <Bell className="w-3.5 h-3.5" />
        )}
        Son Tarih Hatırlatıcısı Kur
      </Button>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <BellRing className="w-5 h-5" style={{ color }} />
              {displayName}
            </DialogTitle>
            <DialogDescription>
              Son tarihten kaç gün önce push bildirimi almak istersiniz?
            </DialogDescription>
          </DialogHeader>

          {permission === 'denied' && (
            <div className="rounded-lg bg-amber-50 border border-amber-200 px-3 py-2.5 text-[12.5px] text-amber-800">
              Tarayıcı bildirim izni reddedilmiş. Bildirim almak için tarayıcı ayarlarından bu site
              için izni açmanız gerekir.
            </div>
          )}

          <div className="grid grid-cols-3 gap-2 my-2">
            {DAY_OPTIONS.map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => setDaysBefore(d)}
                className={`rounded-xl border-2 px-3 py-3 text-center transition ${
                  daysBefore === d
                    ? 'border-sky-500 bg-sky-50'
                    : 'border-slate-200 hover:border-slate-300 bg-white'
                }`}
              >
                <div
                  className={`text-xl font-extrabold tabular-nums ${
                    daysBefore === d ? 'text-sky-700' : 'text-slate-700'
                  }`}
                >
                  {d}
                </div>
                <div
                  className={`text-[11px] font-semibold ${
                    daysBefore === d ? 'text-sky-600' : 'text-slate-400'
                  }`}
                >
                  gün önce
                </div>
              </button>
            ))}
          </div>

          <p className="text-[12px] text-slate-500 flex items-start gap-1.5">
            <BellOff className="w-3.5 h-3.5 mt-0.5 shrink-0" />
            Bildirimler yalnızca bu cihaza gönderilir. Bildirim ayarlarından vergi hatırlatıcılarını
            istediğiniz zaman kapatabilirsiniz.
          </p>

          <Button
            className="w-full gap-2"
            onClick={() => endpoint && saveMutation.mutate({ endpoint, daysBefore })}
            disabled={!endpoint || saveMutation.isPending}
          >
            {saveMutation.isPending ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Bell className="w-4 h-4" />
            )}
            Hatırlatıcıyı Kaydet
          </Button>
        </DialogContent>
      </Dialog>
    </>
  );
}
