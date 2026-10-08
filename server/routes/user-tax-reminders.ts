/**
 * User Tax Reminder Routes (Phase 6)
 *
 * Kisisel vergi takvimi push hatirlaticilari icin REST API.
 * Tum endpoint'ler X-Push-Endpoint header'i ile cihaz bazli calisir;
 * endpoint push_subscriptions tablosunda dogrulanir (baska cihazin
 * hatirlaticisina erisim engellenir).
 */
import { type Express } from 'express';
import { z } from 'zod';
import { rateLimiter } from '../lib/rateLimiter';
import { getSupabase } from '../database';
import { logger } from '../lib/logger';
import { asyncHandler, errorResponse } from '../lib/error-handler';
import { validate } from '../lib/validation';
import {
  listUserTaxReminders,
  upsertUserTaxReminder,
  deleteUserTaxReminder,
  resolveBeyanname,
} from '../lib/user-tax-reminders';

const reminderBodySchema = z.object({
  endpoint: z.string().url().max(1000),
  taxType: z.string().min(1).max(100),
  daysBefore: z.number().int().min(0).max(30).default(3),
});

const deleteSchema = z.object({
  endpoint: z.string().url().max(1000),
});

/** Header veya body'den endpoint'i alir ve abonelik kaydini dogrular. */
async function resolveVerifiedEndpoint(raw: unknown): Promise<string | null> {
  if (typeof raw !== 'string' || raw.length < 10 || raw.length > 1000) return null;
  if (!/^https:\/\//.test(raw)) return null;

  const sb = getSupabase();
  const { data } = await sb
    .from('push_subscriptions')
    .select('endpoint, user_id')
    .eq('endpoint', raw)
    .eq('is_active', true)
    .maybeSingle();

  return data?.endpoint ?? null;
}

export function registerUserTaxReminderRoutes(app: Express): void {
  /**
   * Kullanicinin (cihazinin) aktif vergi hatirlaticilarini listeler.
   * Header: X-Push-Endpoint
   */
  app.get(
    '/api/tax-reminders',
    rateLimiter('api'),
    asyncHandler(async (req, res) => {
      const raw = req.headers['x-push-endpoint'];
      const endpoint = await resolveVerifiedEndpoint(raw);
      if (!endpoint) {
        return res
          .status(400)
          .json(errorResponse('INVALID_ENDPOINT', 'Gecerli bir push aboneligi bulunamadi'));
      }

      const reminders = await listUserTaxReminders(endpoint);
      return res.json({ reminders });
    }),
  );

  /**
   * Hatirlatici olusturur veya gunceller (endpoint+tax_type bazli upsert).
   * Body: { endpoint, taxType, daysBefore }
   */
  app.post(
    '/api/tax-reminders',
    rateLimiter('api'),
    validate(reminderBodySchema),
    asyncHandler(async (req, res) => {
      const { endpoint: rawEndpoint, taxType, daysBefore } = req.body;

      const def = resolveBeyanname(taxType);
      if (!def) {
        return res.status(400).json(errorResponse('UNKNOWN_TAX_TYPE', 'Bilinmeyen vergi turu'));
      }

      const endpoint = await resolveVerifiedEndpoint(rawEndpoint);
      if (!endpoint) {
        return res
          .status(400)
          .json(
            errorResponse(
              'SUBSCRIPTION_NOT_FOUND',
              'Push aboneligi bulunamadi. Once bildirim izni verin.',
            ),
          );
      }

      // Opsiyonel auth: giris yapmissa user_id baglanir
      let userId: string | null = null;
      const authHeader = req.headers.authorization;
      if (authHeader) {
        try {
          const sb = getSupabase();
          const { data } = await sb.auth.getUser(authHeader.replace('Bearer ', ''));
          userId = data.user?.id ?? null;
        } catch {
          // Auth opsiyonel
        }
      }

      const reminder = await upsertUserTaxReminder({
        endpoint,
        userId,
        taxType: def.slug,
        displayName: def.display_name,
        daysBefore,
        link: def.link || null,
      });

      logger.info(`[UserTaxReminders] Reminder saved: ${def.slug} (${daysBefore}d before)`);
      return res.json({ success: true, reminder });
    }),
  );

  /**
   * Hatirlaticiyi siler. Body: { endpoint } — yalnizca ayni cihaz silebilir.
   */
  app.delete(
    '/api/tax-reminders/:id',
    rateLimiter('api'),
    validate(deleteSchema),
    asyncHandler(async (req, res) => {
      const { id } = req.params;
      const endpoint = await resolveVerifiedEndpoint(req.body?.endpoint);
      if (!endpoint) {
        return res
          .status(400)
          .json(errorResponse('INVALID_ENDPOINT', 'Gecerli bir push aboneligi bulunamadi'));
      }

      const deleted = await deleteUserTaxReminder(id, endpoint);
      if (!deleted) {
        return res.status(404).json(errorResponse('NOT_FOUND', 'Hatirlatici bulunamadi'));
      }
      return res.json({ success: true });
    }),
  );
}
