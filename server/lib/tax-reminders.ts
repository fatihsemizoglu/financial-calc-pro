import { getSupabase, runWithServiceRole } from '../database';
import { logger } from './logger';
import { sendTaxReminderEmail } from './email';
import { getRedis } from './redis-email-queue';

const FALLBACK_SENT_LOG_KEY = 'tax_reminder_sent_log_fallback';

const TAX_CALENDAR: {
  tax_type: string;
  display_name: string;
  description: string;
  deadline_dates: string[];
  period_type: string;
  reminder_days_before: number[];
  icon: string;
  color: string;
  link: string;
}[] = [
  {
    tax_type: 'mtv',
    display_name: 'Motorlu Taşıtlar Vergisi (MTV)',
    description: 'Taşıt sahipleri için yıllık MTV ödemesi',
    deadline_dates: ['01-31', '07-31'],
    period_type: 'yearly',
    reminder_days_before: [14, 7, 3],
    icon: 'car',
    color: '#ef4444',
    link: '/hesapla/motorlu-tasitlar-vergisi',
  },
  {
    tax_type: 'kira_beyanname',
    display_name: 'Kira Beyannamesi',
    description: 'Kira geliri elde edenler için yıllık beyanname',
    deadline_dates: ['03-31'],
    period_type: 'yearly',
    reminder_days_before: [30, 14, 7, 3],
    icon: 'home',
    color: '#f59e0b',
    link: '/hesapla/kira-vergisi',
  },
  {
    tax_type: 'kdv_beyanname',
    display_name: 'KDV Beyannamesi',
    description: 'Aylık KDV beyannamesi verilmesi',
    deadline_dates: [
      '01-26',
      '02-26',
      '03-26',
      '04-26',
      '05-26',
      '06-26',
      '07-26',
      '08-26',
      '09-26',
      '10-26',
      '11-26',
      '12-26',
    ],
    period_type: 'monthly',
    reminder_days_before: [7, 3],
    icon: 'receipt',
    color: '#6366f1',
    link: '/hesapla/kdv-hesaplama',
  },
  {
    tax_type: 'gelir_vergi_beyanname',
    display_name: 'Gelir Vergisi Beyannamesi',
    description: 'Yıllık gelir vergisi beyannamesi verme dönemi',
    deadline_dates: ['03-31'],
    period_type: 'yearly',
    reminder_days_before: [30, 14, 7, 3],
    icon: 'chart',
    color: '#8b5cf6',
    link: '/hesapla/gelir-vergisi',
  },
  {
    tax_type: 'kurum_vergi_beyanname',
    display_name: 'Kurumlar Vergisi Beyannamesi',
    description: 'Kurumlar için yıllık beyanname verme dönemi',
    deadline_dates: ['04-30'],
    period_type: 'yearly',
    reminder_days_before: [30, 14, 7],
    icon: 'building',
    color: '#14b8a6',
    link: '/hesapla/kurumlar-vergisi-hesaplama',
  },
  {
    tax_type: 'stopaj_beyanname',
    display_name: 'Stopaj (Muhtasar) Beyannamesi',
    description: 'Aylık stopaj/muhtasar beyannamesi verilmesi',
    deadline_dates: [
      '01-26',
      '02-26',
      '03-26',
      '04-26',
      '05-26',
      '06-26',
      '07-26',
      '08-26',
      '09-26',
      '10-26',
      '11-26',
      '12-26',
    ],
    period_type: 'monthly',
    reminder_days_before: [7, 3],
    icon: 'file-text',
    color: '#ec4899',
    link: '',
  },
  {
    tax_type: 'emlak_vergi',
    display_name: 'Emlak Vergisi',
    description: 'Bina, arsa ve arazi sahipleri için emlak vergisi ödemesi',
    deadline_dates: ['05-31', '11-30'],
    period_type: 'yearly',
    reminder_days_before: [14, 7, 3],
    icon: 'building-2',
    color: '#10b981',
    link: '/hesapla/emlak-vergisi',
  },
  {
    tax_type: 'vergi_baris',
    display_name: 'Vergi Barışı / Yapılandırma',
    description: 'Vergi borcu yapılandırma başvuru ve ödeme dönemi',
    deadline_dates: ['08-31'],
    period_type: 'yearly',
    reminder_days_before: [30, 14, 7],
    icon: 'handshake',
    color: '#06b6d4',
    link: '',
  },
];

function getDeadlineDate(deadlineStr: string, year: number): Date {
  const [month, day] = deadlineStr.split('-').map(Number);
  return new Date(year, (month ?? 1) - 1, day ?? 1, 23, 59, 59);
}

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
    return { sent, skipped };
  });
}

export { getNextDeadline, formatDateLabel, TAX_CALENDAR };
