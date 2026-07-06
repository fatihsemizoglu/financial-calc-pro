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
): Promise<{ sent: number; failed: number }> {
  return runWithServiceRole(async () => {
    const subscriptions = await getActiveSubscriptions(userId);
    let sent = 0;
    let failed = 0;

    for (const sub of subscriptions) {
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

    logger.info(`[Push] Broadcast complete — sent: ${sent}, failed: ${failed}`);
    return { sent, failed };
  });
}

export function getVapidPublicKey(): string {
  return VAPID_PUBLIC_KEY;
}
