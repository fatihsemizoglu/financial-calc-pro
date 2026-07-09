import { getSupabase, runWithServiceRole } from '../database';
import { logger } from './logger';
import { sendTaxReminderEmail } from './email';
import { broadcastNotification } from './push-notifications';
import { getRedis } from './redis-email-queue';

const FALLBACK_SENT_LOG_KEY = 'tax_reminder_sent_log_fallback';

import { TAX_CALENDAR, getDeadlineDate } from '../../shared/tax-calendar-data';
function getNextDeadline(
  deadlineDates: string[],
): { date: Date; label: string; isDue: boolean } | null {
  if (!deadlineDates?.length) return null;

  const now = new Date();
  const year = now.getFullYear();

  const candidates: { date: Date; label: string }[] = [];

  for (const d of deadlineDates) {
    const thisYear = getDeadlineDate(d, year);
    const nextYear = getDeadlineDate(d, year + 1);

    if (thisYear >= now) {
      candidates.push({ date: thisYear, label: `${d}-${year}` });
    }
    candidates.push({ date: nextYear, label: `${d}-${year + 1}` });
  }

  candidates.sort((a, b) => a.date.getTime() - b.date.getTime());

  const next = candidates[0];
  if (!next) return null;

  const isDue = next.date < now;
  return { ...next, isDue };
}

function formatDateLabel(date: Date): string {
  return date.toLocaleDateString('tr-TR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

export async function getUpcomingReminders(daysAhead = 30) {
  const sb = getSupabase();
  const { data: taxes } = await sb
    .from('tax_reminders')
    .select('*')
    .eq('auto_reminder_enabled', true);

  const taxMap = new Map<string, any>();
  if (taxes) {
    for (const t of taxes) taxMap.set(t.tax_type, t);
  }

  for (const staticTax of TAX_CALENDAR) {
    if (!taxMap.has(staticTax.tax_type)) {
      taxMap.set(staticTax.tax_type, {
        ...staticTax,
        auto_reminder_enabled: true,
        id: staticTax.tax_type,
      });
    }
  }

  const now = new Date();
  const results: any[] = [];

  for (const [, tax] of taxMap) {
    const deadlines = tax.deadline_dates || [];
    const next = getNextDeadline(deadlines);
    if (!next) continue;

    const diffMs = next.date.getTime() - now.getTime();
    const daysUntil = Math.ceil(diffMs / (1000 * 60 * 60 * 24));

    if (daysUntil > daysAhead) continue;

    results.push({
      tax,
      nextDeadline: next.date.toISOString(),
      deadlineLabel: formatDateLabel(next.date),
      daysUntilDeadline: daysUntil,
      isOverdue: daysUntil < 0,
      isUpcoming: daysUntil >= 0 && daysUntil <= daysAhead,
    });
  }

  results.sort((a, b) => a.daysUntilDeadline - b.daysUntilDeadline);
  return results;
}

async function wasSentRedis(reminderId: string, subscriberId: string): Promise<boolean> {
  const client = await getRedis();
  if (!client) {
    const fallback = getFallbackSentLog();
    return fallback.has(`${reminderId}:${subscriberId}`);
  }
  const key = `tax_reminder:sent:${reminderId}:${subscriberId}`;
  const exists = await client.exists(key);
  return exists === 1;
}

async function markSentRedis(reminderId: string, subscriberId: string): Promise<void> {
  const client = await getRedis();
  if (!client) {
    markFallbackSent(reminderId, subscriberId);
    return;
  }
  const key = `tax_reminder:sent:${reminderId}:${subscriberId}`;
  await client.set(key, '1', 'EX', 90 * 24 * 60 * 60);
}

function getFallbackSentLog(): Set<string> {
  try {
    const raw = (globalThis as any)[FALLBACK_SENT_LOG_KEY];
    return raw instanceof Set ? raw : new Set();
  } catch {
    return new Set();
  }
}

function markFallbackSent(reminderId: string, subscriberId: string) {
  try {
    const set = getFallbackSentLog();
    set.add(`${reminderId}:${subscriberId}`);
    (globalThis as any)[FALLBACK_SENT_LOG_KEY] = set;
  } catch {
    // non-critical
  }
}

export async function processTaxReminders(): Promise<{ sent: number; skipped: number }> {
  return runWithServiceRole(async () => {
    const sb = getSupabase();
    const upcoming = await getUpcomingReminders(14);

    if (!upcoming.length) {
      logger.info('[TaxReminder] No upcoming reminders');
      return { sent: 0, skipped: 0 };
    }

    const { data: subscribers } = await sb
      .from('newsletter')
      .select('id, email, tags')
      .eq('active', true)
      .is('unsubscribed_at', null);

    if (!subscribers?.length) {
      logger.info('[TaxReminder] No active subscribers');
      return { sent: 0, skipped: 0 };
    }

    let sent = 0;
    let skipped = 0;

    for (const reminder of upcoming) {
      const reminderId = reminder.tax.id || reminder.tax.tax_type;

      for (const sub of subscribers) {
        const alreadySent = await wasSentRedis(reminderId, sub.id);
        if (alreadySent) {
          skipped++;
          continue;
        }

        try {
          await sendTaxReminderEmail(
            sub.email,
            reminder.tax.tax_type,
            reminder.tax.display_name,
            reminder.daysUntilDeadline,
            reminder.deadlineLabel,
            reminder.tax.link,
          );
          await markSentRedis(reminderId, sub.id);
          sent++;
        } catch (err) {
          logger.error('[TaxReminder] Failed to queue email:', err);
        }
      }
    }

    logger.info(`[TaxReminder] Processed: ${sent} sent, ${skipped} skipped`);

    // Send push notifications for urgent reminders (≤3 days)
    const urgent = upcoming.filter((r) => r.daysUntilDeadline <= 3 && !r.isOverdue);
    for (const reminder of urgent) {
      try {
        await broadcastNotification(
          {
            title: `⏰ ${reminder.tax.display_name}`,
            body: `Son ${reminder.daysUntilDeadline} gün! Son başvuru: ${reminder.deadlineLabel}`,
            url: reminder.tax.link || '/vergi-takvimi',
            category: 'tax_reminders',
            tag: `tax_${reminder.tax.tax_type}`,
          },
          undefined, // all users
        );
      } catch {
        // intentionally ignored
      }
    }

    return { sent, skipped };
  });
}

export { getNextDeadline, formatDateLabel, TAX_CALENDAR };
