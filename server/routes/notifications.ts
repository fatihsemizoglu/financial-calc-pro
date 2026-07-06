/**
 * Push Notification API Routes
 * Handles Web Push subscription management and notification preferences.
 */
import { type Express } from 'express';
import { rateLimiter } from '../lib/rateLimiter';
import { requireAuth, requireRole } from '../lib/authMiddleware';
import { getSupabase } from '../database';
import { logger } from '../lib/logger';
import { asyncHandler, errorResponse } from '../lib/error-handler';
import { validate } from '../lib/validation';
import { z } from 'zod';
import {
  saveSubscription,
  removeSubscription,
  getVapidPublicKey,
  broadcastNotification,
  type NotificationPayload,
} from '../lib/push-notifications';

const subscribeSchema = z.object({
  endpoint: z.string().url(),
  p256dh: z.string().min(1),
  auth: z.string().min(1),
  userAgent: z.string().optional(),
  deviceLabel: z.string().optional(),
});

const preferencesSchema = z.object({
  push_enabled: z.boolean().optional(),
  cat_central_bank: z.boolean().optional(),
  cat_tax_reminders: z.boolean().optional(),
  cat_legal_updates: z.boolean().optional(),
  cat_market_news: z.boolean().optional(),
  cat_calculation_updates: z.boolean().optional(),
  cat_blog_posts: z.boolean().optional(),
  cat_marketing: z.boolean().optional(),
  quiet_hours_enabled: z.boolean().optional(),
  quiet_hours_start: z
    .string()
    .regex(/^\d{2}:\d{2}(:\d{2})?$/)
    .optional(),
  quiet_hours_end: z
    .string()
    .regex(/^\d{2}:\d{2}(:\d{2})?$/)
    .optional(),
  timezone: z.string().optional(),
});

const sendNotificationSchema = z.object({
  title: z.string().min(1).max(200),
  body: z.string().min(1).max(500),
  url: z.string().optional(),
  icon: z.string().optional(),
  category: z.string().optional(),
  tag: z.string().optional(),
  requireInteraction: z.boolean().optional(),
  silent: z.boolean().optional(),
  userId: z.string().uuid().optional(),
});

export function registerNotificationRoutes(app: Express): void {
  /**
   * Get VAPID public key for the client to use when subscribing.
   * No auth required — the public key is not sensitive.
   */
  app.get(
    '/api/notifications/vapid-public-key',
    asyncHandler(async (_req, res) => {
      const publicKey = getVapidPublicKey();
      if (!publicKey) {
        return res
          .status(503)
          .json(
            errorResponse(
              'PUSH_NOT_CONFIGURED',
              'Push notifications are not configured on this server',
            ),
          );
      }
      return res.json({ publicKey });
    }),
  );

  /**
   * Subscribe / update a push subscription.
   * Auth is optional — users can subscribe before logging in.
   */
  app.post(
    '/api/notifications/subscribe',
    rateLimiter('api'),
    validate(subscribeSchema),
    asyncHandler(async (req, res) => {
      const { endpoint, p256dh, auth, userAgent, deviceLabel } = req.body;

      let userId: string | undefined;
      if (req.headers.authorization) {
        try {
          const sb = getSupabase();
          const { data: userData } = await sb.auth.getUser(
            req.headers.authorization.replace('Bearer ', ''),
          );
          userId = userData.user?.id;
        } catch {
          // Auth is optional; continue without userId
        }
      }

      const { id } = await saveSubscription({
        endpoint,
        p256dh,
        auth,
        userId,
        userAgent,
        deviceLabel,
      });
      return res.status(201).json({ success: true, subscriptionId: id });
    }),
  );

  /**
   * Unsubscribe (delete a push subscription).
   */
  app.delete(
    '/api/notifications/subscribe',
    rateLimiter('api'),
    asyncHandler(async (req, res) => {
      const { endpoint } = req.query as { endpoint?: string };
      if (!endpoint) {
        return res
          .status(400)
          .json(errorResponse('MISSING_ENDPOINT', 'Missing endpoint query parameter'));
      }

      await removeSubscription(decodeURIComponent(endpoint));
      return res.json({ success: true });
    }),
  );

  /**
   * Get notification preferences for the current user (or anonymous).
   */
  app.get(
    '/api/notifications/preferences',
    asyncHandler(async (req, res) => {
      const authHeader = req.headers.authorization;
      let userId: string | null = null;

      if (authHeader) {
        try {
          const sb = getSupabase();
          const { data } = await sb.auth.getUser(authHeader.replace('Bearer ', ''));
          userId = data.user?.id ?? null;
        } catch {
          // Ignore auth errors; return defaults
        }
      }

      const sb = getSupabase();
      const { data, error } = await sb
        .from('notification_preferences')
        .select('*')
        .eq('user_id', userId)
        .maybeSingle();

      if (error && error.code !== 'PGRST116') {
        logger.error('[Notifications] Failed to fetch preferences:', error.message);
        return res
          .status(500)
          .json(errorResponse('PREFERENCES_LOAD_FAILED', 'Failed to load preferences'));
      }

      if (data) {
        return res.json(data);
      }

      return res.json({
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
        timezone: 'Europe/Istanbul',
      });
    }),
  );

  /**
   * Upsert notification preferences.
   */
  app.put(
    '/api/notifications/preferences',
    rateLimiter('api'),
    validate(preferencesSchema),
    asyncHandler(async (req, res) => {
      const authHeader = req.headers.authorization;
      let userId: string | null = null;

      if (authHeader) {
        try {
          const sb = getSupabase();
          const { data } = await sb.auth.getUser(authHeader.replace('Bearer ', ''));
          userId = data.user?.id ?? null;
        } catch {
          // Continue without auth
        }
      }

      const sb = getSupabase();
      const { data, error } = await sb
        .from('notification_preferences')
        .upsert(
          { ...req.body, user_id: userId, updated_at: new Date().toISOString() },
          { onConflict: 'user_id' },
        )
        .select()
        .single();

      if (error) {
        logger.error('[Notifications] Failed to save preferences:', error.message);
        return res
          .status(500)
          .json(errorResponse('PREFERENCES_SAVE_FAILED', 'Failed to save preferences'));
      }

      return res.json(data);
    }),
  );

  /**
   * Send a push notification to a specific user or all users (admin only).
   * Body shape is compatible with the service worker push event.
   */
  app.post(
    '/api/notifications/send',
    requireAuth,
    requireRole('admin'),
    rateLimiter('api'),
    validate(sendNotificationSchema),
    asyncHandler(async (req, res) => {
      const { title, body, url, icon, category, tag, requireInteraction, silent, userId } =
        req.body;

      const payload: NotificationPayload = {
        title,
        body,
        url,
        icon,
        category,
        tag,
        requireInteraction,
        silent,
      };

      const result = await broadcastNotification(payload, userId);
      return res.json({ success: true, ...result });
    }),
  );

  /**
   * Health check — confirms push service is configured.
   */
  app.get(
    '/api/notifications/health',
    asyncHandler(async (_req, res) => {
      const publicKey = getVapidPublicKey();
      return res.json({
        pushEnabled: !!publicKey,
        vapidConfigured: !!(publicKey && process.env.VAPID_PRIVATE_KEY),
      });
    }),
  );
}
