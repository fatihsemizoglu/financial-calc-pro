/**
 * Push Notifications Service
 * Handles Web Push subscription management and notification dispatch.
 */
import webpush from 'web-push';
import { getSupabase, runWithServiceRole } from '../database';
import { logger } from './logger.js';

const VAPID_PUBLIC_KEY = process.env.VAPID_PUBLIC_KEY ?? '';
const VAPID_PRIVATE_KEY = process.env.VAPID_PRIVATE_KEY ?? '';
const VAPID_SUBJECT = process.env.VAPID_SUBJECT ?? 'mailto:admin@financialcalcpro.com';

if (VAPID_PUBLIC_KEY && VAPID_PRIVATE_KEY) {
  webpush.setVapidDetails(VAPID_SUBJECT, VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY);
  logger.info('[Push] VAPID keys configured');
} else {
  logger.warn('[Push] VAPID keys not set — push notifications will be disabled');
}

export interface PushSubscription {
  endpoint: string;
  p256dh: string;
  auth: string;
}

export interface NotificationPayload {
  title: string;
  body: string;
  icon?: string;
  badge?: string;
  url?: string;
  tag?: string;
  category?: string;
  requireInteraction?: boolean;
  silent?: boolean;
  data?: Record<string, unknown>;
}

export interface SubscriptionRecord {
  id: string;
  user_id: string | null;
  endpoint: string;
  p256dh: string;
  auth: string;
  is_active: boolean;
  failure_count: number;
}

export interface SaveSubscriptionOptions {
  endpoint: string;
  p256dh: string;
  auth: string;
  userId?: string;
  userAgent?: string;
  deviceLabel?: string;
}

export async function saveSubscription(opts: SaveSubscriptionOptions): Promise<{ id: string }> {
  return runWithServiceRole(async () => {
    const sb = getSupabase();
    const { endpoint, p256dh, auth, userId, userAgent, deviceLabel } = opts;

    const { data, error } = await sb
      .from('push_subscriptions')
      .upsert(
        {
          endpoint,
          p256dh,
          auth,
          user_id: userId ?? null,
          user_agent: userAgent ?? null,
          device_label: deviceLabel ?? null,
          is_active: true,
          last_seen_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'endpoint', ignoreDuplicates: false },
      )
      .select('id')
      .single();

    if (error) {
      logger.error('[Push] Failed to save subscription:', error.message);
      throw new Error(`Failed to save subscription: ${error.message}`);
    }

    logger.info(`[Push] Subscription saved: ${endpoint.slice(0, 60)}…`);
    return { id: data.id };
  });
}

export async function removeSubscription(endpoint: string): Promise<void> {
  return runWithServiceRole(async () => {
    const sb = getSupabase();
    const { error } = await sb.from('push_subscriptions').delete().eq('endpoint', endpoint);

    if (error) {
      logger.error('[Push] Failed to remove subscription:', error.message);
      throw new Error(`Failed to remove subscription: ${error.message}`);
    }

    logger.info(`[Push] Subscription removed: ${endpoint.slice(0, 60)}…`);
  });
}

export async function getSubscriptionByEndpoint(
  endpoint: string,
): Promise<SubscriptionRecord | null> {
  return runWithServiceRole(async () => {
    const sb = getSupabase();
    const { data, error } = await sb
      .from('push_subscriptions')
      .select('*')
      .eq('endpoint', endpoint)
      .single();

    if (error && error.code !== 'PGRST116') {
      logger.error('[Push] Failed to get subscription:', error.message);
      return null;
    }

    return data as SubscriptionRecord | null;
  });
}

export async function getActiveSubscriptions(userId?: string): Promise<SubscriptionRecord[]> {
  return runWithServiceRole(async () => {
    const sb = getSupabase();

    let query = sb
      .from('push_subscriptions')
      .select('*')
      .eq('is_active', true)
      .eq('failure_count', 0);

    if (userId) {
      query = query.eq('user_id', userId);
    }

    const { data, error } = await query;
    if (error) {
      logger.error('[Push] Failed to get active subscriptions:', error.message);
      return [];
    }

    return (data as SubscriptionRecord[]) ?? [];
  });
}

/**
 * Maps an admin send-category (PushNotificationManagement UI) to the
 * notification_preferences columns managed by /bildirim-ayarlari.
 * Categories not listed here ('general', 'alert') are delivered to everyone.
 */
export const SEND_CATEGORY_TO_PREFS: Record<string, string[]> = {
  update: ['cat_calculation_updates', 'cat_legal_updates', 'cat_blog_posts'],
  reminder: ['cat_tax_reminders'],
  promotion: ['cat_marketing'],
};

interface QuietHoursPrefs {
  quiet_hours_enabled?: boolean | null;
  quiet_hours_start?: string | null;
  quiet_hours_end?: string | null;
  timezone?: string | null;
}

function toMinutes(hhmm: string): number {
  const parts = hhmm.split(':').map(Number);
  const h = parts[0];
  const m = parts[1] ?? 0;
  if (h === undefined || !Number.isFinite(h) || !Number.isFinite(m)) return NaN;
  return h * 60 + m;
}

/**
 * Returns true when the given moment falls inside the user's quiet-hours
 * window. Handles wrap-around windows (e.g. 22:00 → 08:00). Times are
 * evaluated in the stored timezone (defaults to Europe/Istanbul).
 */
export function isInQuietHours(prefs: QuietHoursPrefs, now: Date = new Date()): boolean {
  if (!prefs.quiet_hours_enabled || !prefs.quiet_hours_start || !prefs.quiet_hours_end) {
    return false;
  }

  let current = '';
  try {
    current = new Intl.DateTimeFormat('en-GB', {
      timeZone: prefs.timezone || 'Europe/Istanbul',
      hour: '2-digit',
      minute: '2-digit',
      hourCycle: 'h23',
    }).format(now);
  } catch {
    // Invalid timezone on the prefs row — fall back to UTC
    current = new Intl.DateTimeFormat('en-GB', {
      hour: '2-digit',
      minute: '2-digit',
      hourCycle: 'h23',
    }).format(now);
  }

  const cur = toMinutes(current);
  const start = toMinutes(prefs.quiet_hours_start);
  const end = toMinutes(prefs.quiet_hours_end);
  if ([cur, start, end].some((v) => Number.isNaN(v))) return false;

  return start <= end ? cur >= start && cur < end : cur >= start || cur < end;
}

interface CategoryPrefsRow extends QuietHoursPrefs {
  user_id: string | null;
  push_enabled?: boolean | null;
  [key: string]: unknown;
}

export interface PreferenceFilterResult {
  allowed: SubscriptionRecord[];
  /** Subscriptions skipped because the owner disabled push or this category */
  skippedCategory: number;
  /** Subscriptions skipped because of the owner's quiet hours */
  skippedQuietHours: number;
}

/**
 * Filters active subscriptions by their owners' notification preferences:
 * - Anonymous subscriptions (no user) always receive notifications.
 * - Users who turned push off, disabled every category matching the send
 *   category, or are inside their quiet hours are skipped.
 */
export async function filterSubscriptionsByPreferences(
  subscriptions: SubscriptionRecord[],
  category?: string,
): Promise<PreferenceFilterResult> {
  const result: PreferenceFilterResult = {
    allowed: [],
    skippedCategory: 0,
    skippedQuietHours: 0,
  };

  const relevantCols = category ? SEND_CATEGORY_TO_PREFS[category] : undefined;
  const userIds = [
    ...new Set(subscriptions.map((s) => s.user_id).filter((id): id is string => Boolean(id))),
  ];

  const prefsMap = new Map<string, CategoryPrefsRow>();
  if (userIds.length > 0) {
    return runWithServiceRole(async () => {
      const sb = getSupabase();
      const { data, error } = await sb
        .from('notification_preferences')
        .select('*')
        .in('user_id', userIds);

      if (error) {
        // Fail-open: deliver to everyone rather than dropping silently
        logger.error('[Push] Failed to load notification preferences:', error.message);
        result.allowed = subscriptions;
        return result;
      }
      for (const row of (data as CategoryPrefsRow[]) ?? []) {
        if (row.user_id) prefsMap.set(row.user_id, row);
      }
      return applyFilter(subscriptions, prefsMap, relevantCols, result);
    });
  }

  return applyFilter(subscriptions, prefsMap, relevantCols, result);
}

function applyFilter(
  subscriptions: SubscriptionRecord[],
  prefsMap: Map<string, CategoryPrefsRow>,
  relevantCols: string[] | undefined,
  result: PreferenceFilterResult,
): PreferenceFilterResult {
  for (const sub of subscriptions) {
    if (!sub.user_id) {
      // Anonymous device — no preferences exist, opt-in delivery
      result.allowed.push(sub);
      continue;
    }

    const prefs = prefsMap.get(sub.user_id);
    // No saved preferences row → defaults are all-on
    if (!prefs) {
      result.allowed.push(sub);
      continue;
    }

    if (prefs.push_enabled === false) {
      result.skippedCategory += 1;
      continue;
    }

    if (
      relevantCols &&
      relevantCols.length > 0 &&
      relevantCols.every((col) => prefs[col] === false)
    ) {
      result.skippedCategory += 1;
      continue;
    }

    if (isInQuietHours(prefs)) {
      result.skippedQuietHours += 1;
      continue;
    }

    result.allowed.push(sub);
  }

  return result;
}

export async function sendPushNotification(
  subscription: SubscriptionRecord | { endpoint: string; p256dh: string; auth: string },
  payload: NotificationPayload,
): Promise<{ success: boolean; statusCode?: number; error?: string }> {
  if (!VAPID_PUBLIC_KEY || !VAPID_PRIVATE_KEY) {
    return { success: false, error: 'VAPID keys not configured' };
  }

  const pushPayload = JSON.stringify({
    title: payload.title,
    body: payload.body,
    icon: payload.icon ?? '/favicon.png',
    badge: payload.badge ?? '/favicon.png',
    tag: payload.tag ?? 'default',
    url: payload.url ?? '/',
    requireInteraction: payload.requireInteraction ?? false,
    silent: payload.silent ?? false,
    data: payload.data ?? {},
  });

  const subscriptionInfo = {
    endpoint: subscription.endpoint,
    keys: {
      p256dh: subscription.p256dh,
      auth: subscription.auth,
    },
  };

  try {
    const result = await webpush.sendNotification(subscriptionInfo, pushPayload);
    return { success: true, statusCode: result.statusCode };
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);

    if (msg.includes('410') || msg.includes('gone') || msg.includes('PushSubscription expired')) {
      await markSubscriptionFailed(subscription.endpoint, 'expired');
      return { success: false, statusCode: 410, error: 'Subscription expired' };
    }

    if (msg.includes('404') || msg.includes('NotFound')) {
      await markSubscriptionFailed(subscription.endpoint, 'not_found');
      return { success: false, statusCode: 404, error: 'Subscription not found' };
    }

    if (msg.includes('429')) {
      return { success: false, statusCode: 429, error: 'Too many requests' };
    }

    logger.error(`[Push] Send failed for ${subscription.endpoint.slice(0, 40)}:`, msg);
    return { success: false, error: msg };
  }
}

async function markSubscriptionFailed(endpoint: string, reason: string): Promise<void> {
  const sb = getSupabase();
  const { data } = await sb
    .from('push_subscriptions')
    .select('id, failure_count')
    .eq('endpoint', endpoint)
    .single();

  if (!data) return;

  const newCount = (data.failure_count ?? 0) + 1;
  const isActive = newCount < 5;

  await sb
    .from('push_subscriptions')
    .update({ is_active: isActive, failure_count: newCount, updated_at: new Date().toISOString() })
    .eq('id', data.id);

  if (!isActive) {
    logger.warn(
      `[Push] Subscription deactivated after 5 failures (${reason}): ${endpoint.slice(0, 40)}`,
    );
  }
}

export async function recordNotificationHistory(opts: {
  userId?: string;
  subscriptionId?: string;
  category?: string;
  title: string;
  body: string;
  url?: string;
  status: string;
  statusCode?: number;
  errorMessage?: string;
  deliveredAt?: Date;
  clickedAt?: Date;
}): Promise<void> {
  return runWithServiceRole(async () => {
    const sb = getSupabase();
    await sb.from('notification_history').insert({
      user_id: opts.userId ?? null,
      subscription_id: opts.subscriptionId ?? null,
      category: opts.category ?? null,
      title: opts.title,
      body: opts.body,
      url: opts.url ?? null,
      status: opts.status,
      status_code: opts.statusCode ?? null,
      error_message: opts.errorMessage ?? null,
      delivered_at: opts.deliveredAt ?? null,
      clicked_at: opts.clickedAt ?? null,
      created_at: new Date().toISOString(),
    });
  });
}

export async function broadcastNotification(
  payload: NotificationPayload,
  userId?: string,
): Promise<{
  sent: number;
  failed: number;
  skippedCategory: number;
  skippedQuietHours: number;
}> {
  return runWithServiceRole(async () => {
    const subscriptions = await getActiveSubscriptions(userId);

    // Respect per-user preferences (category opt-outs + quiet hours)
    const { allowed, skippedCategory, skippedQuietHours } = await filterSubscriptionsByPreferences(
      subscriptions,
      payload.category,
    );

    let sent = 0;
    let failed = 0;

    for (const sub of allowed) {
      const result = await sendPushNotification(sub, payload);
      await recordNotificationHistory({
        userId: sub.user_id ?? undefined,
        subscriptionId: sub.id,
        category: payload.category,
        title: payload.title,
        body: payload.body,
        url: payload.url,
        status: result.success ? 'delivered' : 'failed',
        statusCode: result.statusCode,
        errorMessage: result.error,
        deliveredAt: result.success ? new Date() : undefined,
      });

      if (result.success) {
        sent++;
      } else {
        failed++;
      }
    }

    logger.info(
      `[Push] Broadcast complete — sent: ${sent}, failed: ${failed}, ` +
        `skippedCategory: ${skippedCategory}, skippedQuietHours: ${skippedQuietHours}`,
    );
    return { sent, failed, skippedCategory, skippedQuietHours };
  });
}

export function getVapidPublicKey(): string {
  return VAPID_PUBLIC_KEY;
}
