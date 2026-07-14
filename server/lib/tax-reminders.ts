import { getSupabase } from '../database';
import { getActiveSubscribers } from './campaign-manager';
import { sendTaxReminderEmail } from './email';
import { BEYANNAMELER, getOccurrencesInYear } from '../../shared/tax-calendar-data';
import { logger } from './logger';

// ── Tax Calendar Data ──────────────────────────────────────────────────────────
export const TAX_CALENDAR = [
  {
    month: 'Ocak',
    events: [
      {
        date: '31 Ocak',
        title: 'Kira Stopaj Beyanı ve Ödemesi',
        description: 'Konut ve işyeri kira ödemelerinde stopaj beyanı',
        type: 'monthly' as const,
        color: '#3b82f6',
      },
      {
        date: '26 Ocak',
        title: 'KDV Beyanı',
        description: 'Aralık ayı KDV beyannamesi',
        type: 'monthly' as const,
        color: '#10b981',
      },
    ],
  },
  {
    month: 'Şubat',
    events: [
      {
        date: '26 Şubat',
        title: 'KDV Beyanı',
        description: 'Ocak ayı KDV beyannamesi',
        type: 'monthly' as const,
        color: '#10b981',
      },
    ],
  },
  {
    month: 'Mart',
    events: [
      {
        date: '26 Mart',
        title: 'KDV Beyanı',
        description: 'Şubat ayı KDV beyannamesi',
        type: 'monthly' as const,
        color: '#10b981',
      },
    ],
  },
  {
    month: 'Nisan',
    events: [
      {
        date: '1-30 Nisan',
        title: 'Gelir Vergisi Beyanı (1. Taksit Ödemesi)',
        description: 'Yıllık gelir vergisi beyan dönemi, 1. taksit ödemesi Nisan sonuna kadar',
        type: 'annual' as const,
        color: '#ef4444',
      },
      {
        date: '26 Nisan',
        title: 'KDV Beyanı',
        description: 'Mart ayı KDV beyannamesi',
        type: 'monthly' as const,
        color: '#10b981',
      },
    ],
  },
  {
    month: 'Mayıs',
    events: [
      {
        date: '1-31 Mayıs',
        title: 'Kurumlar Vergisi Beyanı',
        description: 'Kurumlar vergisi beyannamesi verme ve 1. taksit ödemesi',
        type: 'annual' as const,
        color: '#8b5cf6',
      },
      {
        date: '26 Mayıs',
        title: 'KDV Beyanı',
        description: 'Nisan ayı KDV beyannamesi',
        type: 'monthly' as const,
        color: '#10b981',
      },
    ],
  },
  {
    month: 'Haziran',
    events: [
      {
        date: '26 Haziran',
        title: 'KDV Beyanı',
        description: 'Mayıs ayı KDV beyannamesi',
        type: 'monthly' as const,
        color: '#10b981',
      },
    ],
  },
  {
    month: 'Temmuz',
    events: [
      {
        date: '1-31 Temmuz',
        title: 'Gelir Vergisi 2. Taksit',
        description: 'Yıllık gelir vergisi 2. taksit ödemesi',
        type: 'annual' as const,
        color: '#ef4444',
      },
      {
        date: '26 Temmuz',
        title: 'KDV Beyanı',
        description: 'Haziran ayı KDV beyannamesi',
        type: 'monthly' as const,
        color: '#10b981',
      },
    ],
  },
  {
    month: 'Ağustos',
    events: [
      {
        date: '26 Ağustos',
        title: 'KDV Beyanı',
        description: 'Temmuz ayı KDV beyannamesi',
        type: 'monthly' as const,
        color: '#10b981',
      },
    ],
  },
  {
    month: 'Eylül',
    events: [
      {
        date: '26 Eylül',
        title: 'KDV Beyanı',
        description: 'Ağustos ayı KDV beyannamesi',
        type: 'monthly' as const,
        color: '#10b981',
      },
    ],
  },
  {
    month: 'Ekim',
    events: [
      {
        date: '26 Ekim',
        title: 'KDV Beyanı',
        description: 'Eylül ayı KDV beyannamesi',
        type: 'monthly' as const,
        color: '#10b981',
      },
    ],
  },
  {
    month: 'Kasım',
    events: [
      {
        date: '26 Kasım',
        title: 'KDV Beyanı',
        description: 'Ekim ayı KDV beyannamesi',
        type: 'monthly' as const,
        color: '#10b981',
      },
    ],
  },
  {
    month: 'Aralık',
    events: [
      {
        date: '26 Aralık',
        title: 'KDV Beyanı',
        description: 'Kasım ayı KDV beyannamesi',
        type: 'monthly' as const,
        color: '#10b981',
      },
    ],
  },
];

// ── Reminder Types ─────────────────────────────────────────────────────────────
interface TaxReminder {
  id: string;
  email: string;
  tax_type: string;
  display_name: string;
  days_until_deadline: number;
  deadline_label: string;
  link?: string | null;
  sent_at?: string | null;
  status?: 'pending' | 'sent' | 'failed';
  created_at?: string;
}

interface ReminderResult {
  sent: number;
  skipped: number;
  failed: number;
}

// ── Get upcoming reminders ──────────────────────────────────────────────────
export async function getUpcomingReminders(daysAhead = 60) {
  const reminders: Array<{
    tax_type: string;
    display_name: string;
    days_until_deadline: number;
    deadline_label: string;
    link?: string | null;
    deadline: Date;
  }> = [];

  const now = new Date();
  const currentYear = now.getFullYear();

  // Check all beyannameler for upcoming dates
  for (const beyanname of BEYANNAMELER) {
    const occurrences = getOccurrencesInYear(beyanname, currentYear);

    for (const date of occurrences) {
      const diffDays = Math.ceil((date.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));

      if (diffDays >= 0 && diffDays <= daysAhead) {
        reminders.push({
          tax_type: beyanname.slug,
          display_name: beyanname.display_name,
          days_until_deadline: diffDays,
          deadline_label: date.toLocaleDateString('tr-TR', {
            day: 'numeric',
            month: 'long',
            year: 'numeric',
          }),
          link: beyanname.link,
          deadline: date,
        });
      }
    }
  }

  // Sort by deadline
  reminders.sort((a, b) => a.deadline.getTime() - b.deadline.getTime());

  return reminders;
}

// ── Get saved reminders from DB ─────────────────────────────────────────────
export async function getSavedReminders() {
  const sb = getSupabase();
  const { data } = await sb
    .from('tax_reminders')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(100);

  return data || [];
}

// ── Process and send tax reminders ──────────────────────────────────────────
export async function processTaxReminders(): Promise<ReminderResult> {
  const result: ReminderResult = { sent: 0, skipped: 0, failed: 0 };

  try {
    // Get all active subscribers
    const subscribers = await getActiveSubscribers();
    if (!subscribers.length) {
      logger.info('[TaxReminders] No active subscribers found');
      return result;
    }

    // Get upcoming reminders
    const upcoming = await getUpcomingReminders(30);
    if (!upcoming.length) {
      logger.info('[TaxReminders] No upcoming reminders found');
      return result;
    }

    // Get already sent reminders to avoid duplicates
    const sb = getSupabase();
    const { data: sentReminders } = await sb
      .from('tax_reminders')
      .select('email, tax_type, sent_at')
      .gte('sent_at', new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString()); // Last 24h

    const sentKeys = new Set((sentReminders || []).map((r) => `${r.email}:${r.tax_type}`));

    for (const subscriber of subscribers) {
      for (const reminder of upcoming) {
        const key = `${subscriber.email}:${reminder.tax_type}`;
        if (sentKeys.has(key)) {
          result.skipped++;
          continue;
        }

        try {
          await sendTaxReminderEmail(
            subscriber.email,
            reminder.tax_type,
            reminder.display_name,
            reminder.days_until_deadline,
            reminder.deadline_label,
            reminder.link,
          );

          // Log the sent reminder
          await sb.from('tax_reminders').insert({
            email: subscriber.email,
            subscriber_id: subscriber.id,
            tax_type: reminder.tax_type,
            display_name: reminder.display_name,
            days_until_deadline: reminder.days_until_deadline,
            deadline_label: reminder.deadline_label,
            sent_at: new Date().toISOString(),
            status: 'sent',
          });

          result.sent++;
          sentKeys.add(key);
        } catch (error) {
          logger.error('[TaxReminders] Send error:', {
            email: subscriber.email,
            taxType: reminder.tax_type,
            error,
          });

          await sb.from('tax_reminders').insert({
            email: subscriber.email,
            subscriber_id: subscriber.id,
            tax_type: reminder.tax_type,
            display_name: reminder.display_name,
            days_until_deadline: reminder.days_until_deadline,
            deadline_label: reminder.deadline_label,
            sent_at: new Date().toISOString(),
            status: 'failed',
          });

          result.failed++;
        }
      }
    }

    logger.info('[TaxReminders] Process completed:', result);
  } catch (error) {
    logger.error('[TaxReminders] Process error:', error);
  }

  return result;
}
