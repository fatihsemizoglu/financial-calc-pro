/**
 * User Tax Reminders (Phase 6)
 *
 * Kisisel vergi takvimi hatirlaticilari: kullanici bir beyanname secer ve
 * son tarihten N gun once push bildirimi alir.
 *
 * Fark: server/lib/tax-reminders.ts newsletter abonelerine E-POSTA gonderir;
 * bu modul ise push_subscriptions uzerinden KISISEL WEB PUSH gonderir.
 *
 * Tercih entegrasyonu (Phase 5): gonderimden once filterSubscriptionsByPreferences
 * calisir — 'reminder' kategorisi cat_tax_reminders'a eslenir ve sessiz saatler
 * uygulanir. Tercihi olmayan/anonim aboneler her zaman alir (fail-open).
 */
import { getSupabase, runWithServiceRole } from '../database';
import { BEYANNAMELER, getOccurrencesInYear } from '../../shared/tax-calendar-data';
import {
  filterSubscriptionsByPreferences,
  sendPushNotification,
  recordNotificationHistory,
  type SubscriptionRecord,
} from './push-notifications';
import { logger } from './logger';

export interface UserTaxReminder {
  id: string;
  endpoint: string;
  user_id: string | null;
  tax_type: string;
  display_name: string;
  days_before: number;
  link: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface UserReminderProcessResult {
  sent: number;
  skippedCategory: number;
  skippedQuietHours: number;
  failed: number;
  skippedNoDeadline: number;
}

const DAY_MS = 24 * 60 * 60 * 1000;

/** Gece yarisina indirgenmis gun farki (hedef - simdi). */
export function dayDiff(target: Date, now: Date): number {
  const a = new Date(target.getFullYear(), target.getMonth(), target.getDate()).getTime();
  const b = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  return Math.round((a - b) / DAY_MS);
}

export function toDateString(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

/** Slug veya tax_type ile beyanname tanimini cozumler. */
export function resolveBeyanname(slug: string) {
  return BEYANNAMELER.find((b) => b.slug === slug || b.tax_type === slug) ?? null;
}

// ── CRUD ────────────────────────────────────────────────────────────────────

export async function listUserTaxReminders(endpoint: string): Promise<UserTaxReminder[]> {
  return runWithServiceRole(async () => {
    const sb = getSupabase();
    const { data, error } = await sb
      .from('user_tax_reminders')
      .select('*')
      .eq('endpoint', endpoint)
      .eq('is_active', true)
      .order('created_at', { ascending: false });

    if (error) {
      logger.error('[UserTaxReminders] List error:', error.message);
      throw new Error(`Failed to list reminders: ${error.message}`);
    }
    return (data as UserTaxReminder[]) ?? [];
  });
}

export async function upsertUserTaxReminder(opts: {
  endpoint: string;
  userId?: string | null;
  taxType: string;
  displayName: string;
  daysBefore: number;
  link?: string | null;
}): Promise<UserTaxReminder> {
  return runWithServiceRole(async () => {
    const sb = getSupabase();
    const { data, error } = await sb
      .from('user_tax_reminders')
      .upsert(
        {
          endpoint: opts.endpoint,
          user_id: opts.userId ?? null,
          tax_type: opts.taxType,
          display_name: opts.displayName,
          days_before: opts.daysBefore,
          link: opts.link ?? null,
          is_active: true,
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'endpoint,tax_type' },
      )
      .select()
      .single();

    if (error) {
      logger.error('[UserTaxReminders] Upsert error:', error.message);
      throw new Error(`Failed to save reminder: ${error.message}`);
    }
    return data as UserTaxReminder;
  });
}

export async function deleteUserTaxReminder(id: string, endpoint: string): Promise<boolean> {
  return runWithServiceRole(async () => {
    const sb = getSupabase();
    // Endpoint eslesmesi zorunlu: baska bir cihazin hatirlaticisi silinemez.
    const { data, error } = await sb
      .from('user_tax_reminders')
      .delete()
      .eq('id', id)
      .eq('endpoint', endpoint)
      .select('id');

    if (error) {
      logger.error('[UserTaxReminders] Delete error:', error.message);
      throw new Error(`Failed to delete reminder: ${error.message}`);
    }
    return (data?.length ?? 0) > 0;
  });
}

// ── Gonderim motoru ─────────────────────────────────────────────────────────

/**
 * Aktif hatirlaticilari tarar; son tarihe tam `days_before` kalan kayitlara
 * push gonderir. tax_reminder_log ile ayni olgunun tekrar gonderimi engellenir.
 */
export async function processUserTaxReminders(
  now: Date = new Date(),
): Promise<UserReminderProcessResult> {
  const result: UserReminderProcessResult = {
    sent: 0,
    skippedCategory: 0,
    skippedQuietHours: 0,
    failed: 0,
    skippedNoDeadline: 0,
  };

  await runWithServiceRole(async () => {
    const sb = getSupabase();

    const { data: reminders, error } = await sb
      .from('user_tax_reminders')
      .select('*')
      .eq('is_active', true);

    if (error) {
      logger.error('[UserTaxReminders] Fetch active reminders failed:', error.message);
      return;
    }
    const rows = (reminders as UserTaxReminder[]) ?? [];
    if (rows.length === 0) return;

    // Bu calistirmada gonderim adayi olan (reminder, deadline) ciftlerini coz.
    interface Due {
      reminder: UserTaxReminder;
      deadline: Date;
      deadlineStr: string;
      daysLeft: number;
    }
    const dueList: Due[] = [];

    for (const r of rows) {
      const def = resolveBeyanname(r.tax_type);
      if (!def) {
        result.skippedNoDeadline++;
        continue;
      }
      const year = now.getFullYear();
      const occurrences = [
        ...getOccurrencesInYear(def, year),
        ...getOccurrencesInYear(def, year + 1), // yil donumu guvenligi
      ];
      for (const occ of occurrences) {
        const daysLeft = dayDiff(occ, now);
        if (daysLeft === r.days_before) {
          dueList.push({ reminder: r, deadline: occ, deadlineStr: toDateString(occ), daysLeft });
        }
      }
    }

    if (dueList.length === 0) return;

    // Zaten gonderilmis olanlari ele (dedupe)
    const reminderIds = [...new Set(dueList.map((d) => d.reminder.id))];
    const { data: sentLogs } = await sb
      .from('tax_reminder_log')
      .select('reminder_id, deadline_date')
      .in('reminder_id', reminderIds);

    const sentSet = new Set(
      ((sentLogs as Array<{ reminder_id: string; deadline_date: string }> | null) ?? []).map(
        (l) => `${l.reminder_id}:${l.deadline_date}`,
      ),
    );

    const pending = dueList.filter((d) => !sentSet.has(`${d.reminder.id}:${d.deadlineStr}`));
    if (pending.length === 0) return;

    // Abonelikleri getir ve Phase 5 tercih filtresini uygula
    const endpoints = [...new Set(pending.map((d) => d.reminder.endpoint))];
    const { data: subs } = await sb
      .from('push_subscriptions')
      .select('*')
      .in('endpoint', endpoints)
      .eq('is_active', true);

    const subMap = new Map(
      ((subs as SubscriptionRecord[] | null) ?? []).map((s) => [s.endpoint, s]),
    );

    const { allowed, skippedCategory, skippedQuietHours } = await filterSubscriptionsByPreferences(
      [...subMap.values()],
      'reminder',
    );
    result.skippedCategory += skippedCategory;
    result.skippedQuietHours += skippedQuietHours;
    const allowedEndpoints = new Set(allowed.map((s) => s.endpoint));

    for (const due of pending) {
      const sub = subMap.get(due.reminder.endpoint);
      if (!sub || !allowedEndpoints.has(due.reminder.endpoint)) continue;

      const deadlineLabel = due.deadline.toLocaleDateString('tr-TR', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      });
      const payload = {
        title: `${due.reminder.display_name} — Son ${due.daysLeft} Gün`,
        body: `Son tarih: ${deadlineLabel}. Beyannameyi zamanında vermeyi unutmayın.`,
        url: due.reminder.link || '/vergi-takvimi',
        tag: `tax-reminder-${due.reminder.tax_type}`,
        category: 'reminder',
        icon: '/icon-192x192.png',
      };

      const sendResult = await sendPushNotification(sub, payload);
      await recordNotificationHistory({
        userId: sub.user_id ?? undefined,
        subscriptionId: sub.id,
        category: 'reminder',
        title: payload.title,
        body: payload.body,
        url: payload.url,
        status: sendResult.success ? 'delivered' : 'failed',
        statusCode: sendResult.statusCode,
        errorMessage: sendResult.error,
        deliveredAt: sendResult.success ? new Date() : undefined,
      });

      await sb.from('tax_reminder_log').insert({
        reminder_id: due.reminder.id,
        deadline_date: due.deadlineStr,
        status: sendResult.success ? 'sent' : 'failed',
        error_message: sendResult.error ?? null,
        sent_at: new Date().toISOString(),
      });

      if (sendResult.success) {
        result.sent++;
      } else {
        result.failed++;
      }
    }
  });

  if (result.sent > 0 || result.failed > 0) {
    logger.info('[UserTaxReminders] Process completed:', result);
  }
  return result;
}
