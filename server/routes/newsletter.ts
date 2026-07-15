import { type Express } from 'express';
import { rateLimiter } from '../lib/rateLimiter';
import { sendNewsletterConfirmation, getQueueStats } from '../lib/email';
import { getSupabase } from '../database';
import { randomUUID } from 'crypto';
import { asyncHandler, errorResponse } from '../lib/error-handler';
import { validate } from '../lib/validation';
import { z } from 'zod';
import { requireAuth, requireRole } from '../lib/authMiddleware';
import {
  getActiveSubscribers,
  getCampaigns,
  createCampaign,
  sendCampaign,
  updateCampaignStatus,
  getCampaignStats,
} from '../lib/campaign-manager';
import { getUpcomingReminders, processTaxReminders, TAX_CALENDAR } from '../lib/tax-reminders';
import {
  BEYANNAMELER,
  getOccurrencesInYear,
  getPeriodLabel,
  getPeriodFilter,
} from '../../shared/tax-calendar-data';
import { getQueueStatsRedis, flushRedisQueue } from '../lib/redis-email-queue';

const newsletterSchema = z.object({
  email: z.string().email('Geçerli bir e-posta adresi giriniz'),
  source: z.string().optional(),
  tags: z.array(z.string()).optional(),
});

const unsubscribeSchema = z.object({
  email: z.string().email(),
  token: z.string().uuid(),
});

const campaignCreateSchema = z.object({
  title: z.string().min(1, 'Başlık gerekli'),
  subject: z.string().min(1, 'Konu gerekli'),
  html_template: z.string().min(1, 'HTML şablon gerekli'),
  plain_text: z.string().optional(),
  category: z.string().optional(),
  tags: z.array(z.string()).optional(),
  scheduled_at: z.string().optional(),
});

export function registerNewsletterRoutes(app: Express) {
  // ── Subscribe ──────────────────────────────────────────────────────
  app.post(
    '/api/newsletter',
    rateLimiter('api'),
    validate(newsletterSchema),
    asyncHandler(async (req, res) => {
      const { email, source, tags } = req.body;
      const sb = getSupabase();

      const { data: existing } = await sb
        .from('newsletter')
        .select('id, active, unsubscribed_at')
        .eq('email', email)
        .maybeSingle();

      if (existing) {
        if (existing.active && !existing.unsubscribed_at) {
          return res.status(200).json({ message: 'Zaten abone oldunuz!', alreadySubscribed: true });
        }
        await sb
          .from('newsletter')
          .update({
            active: true,
            unsubscribed_at: null,
            source: source ?? null,
            tags: tags ?? null,
          })
          .eq('id', existing.id);
        await sendNewsletterConfirmation(email);
        return res.status(200).json({ message: 'Aboneliğiniz yenilendi!' });
      }

      const id = randomUUID();
      const unsubscribeToken = randomUUID();

      await sb.from('newsletter').insert({
        id,
        email,
        active: true,
        source: source ?? null,
        tags: tags ?? null,
        unsubscribe_token: unsubscribeToken,
      });

      await sendNewsletterConfirmation(email);

      return res.status(201).json({
        message: 'Bültene başarıyla abone oldunuz!',
        unsubscribe_token: unsubscribeToken,
      });
    }),
  );

  // ── Unsubscribe ────────────────────────────────────────────────────
  app.post(
    '/api/newsletter/unsubscribe',
    rateLimiter('api'),
    validate(unsubscribeSchema),
    asyncHandler(async (req, res) => {
      const { email, token } = req.body;
      const sb = getSupabase();

      const { data: sub } = await sb
        .from('newsletter')
        .select('id, unsubscribe_token')
        .eq('email', email)
        .maybeSingle();

      if (!sub) {
        return res.status(404).json(errorResponse('NOT_FOUND', 'Abone bulunamadı'));
      }

      if (sub.unsubscribe_token !== token) {
        return res.status(403).json(errorResponse('FORBIDDEN', 'Geçersiz token'));
      }

      await sb
        .from('newsletter')
        .update({
          active: false,
          unsubscribed_at: new Date().toISOString(),
        })
        .eq('id', sub.id);

      return res.json({ message: 'Aboneliğiniz iptal edildi.' });
    }),
  );

  // ── Admin: List subscribers ────────────────────────────────────────
  app.get(
    '/api/newsletter/subscribers',
    requireAuth,
    requireRole('admin'),
    asyncHandler(async (_req, res) => {
      const subs = await getActiveSubscribers();
      return res.json(subs);
    }),
  );

  // ── Admin: Subscriber count ────────────────────────────────────────
  app.get(
    '/api/newsletter/subscribers/count',
    asyncHandler(async (_req, res) => {
      const sb = getSupabase();
      const { count } = await sb
        .from('newsletter')
        .select('id', { count: 'exact', head: true })
        .eq('active', true)
        .is('unsubscribed_at', null);
      return res.json({ count: count ?? 0 });
    }),
  );

  // ── Tax Reminders ──────────────────────────────────────────────────
  app.get(
    '/api/newsletter/tax-reminders',
    asyncHandler(async (_req, res) => {
      const reminders = await getUpcomingReminders(60);
      return res.json(reminders);
    }),
  );

  // ── Campaign CRUD (admin) ──────────────────────────────────────────
  app.get(
    '/api/newsletter/campaigns',
    requireAuth,
    requireRole('admin'),
    asyncHandler(async (req, res) => {
      const status = req.query.status as string | undefined;
      const campaigns = await getCampaigns(status);
      return res.json(campaigns);
    }),
  );

  app.get(
    '/api/newsletter/campaigns/stats',
    requireAuth,
    requireRole('admin'),
    asyncHandler(async (_req, res) => {
      const stats = await getCampaignStats();
      return res.json(stats);
    }),
  );

  app.post(
    '/api/newsletter/campaigns',
    requireAuth,
    requireRole('admin'),
    validate(campaignCreateSchema),
    asyncHandler(async (req, res) => {
      const campaign = await createCampaign(req.body);
      return res.status(201).json(campaign);
    }),
  );

  app.post(
    '/api/newsletter/campaigns/:id/send',
    requireAuth,
    requireRole('admin'),
    asyncHandler(async (req, res) => {
      const result = await sendCampaign(req.params.id);
      return res.json(result);
    }),
  );

  app.patch(
    '/api/newsletter/campaigns/:id/status',
    requireAuth,
    requireRole('admin'),
    asyncHandler(async (req, res) => {
      const { status } = req.body;
      if (!status) return res.status(400).json(errorResponse('VALIDATION_ERROR', 'status gerekli'));
      await updateCampaignStatus(req.params.id, status);
      return res.json({ success: true });
    }),
  );

  // ── Queue stats (admin) ────────────────────────────────────────────
  app.get(
    '/api/newsletter/queue/stats',
    requireAuth,
    requireRole('admin'),
    asyncHandler(async (_req, res) => {
      const stats = await getQueueStats();
      return res.json(stats);
    }),
  );

  // ── Redis Queue Stats (admin) ──────────────────────────────────────
  app.get(
    '/api/newsletter/queue/redis-stats',
    requireAuth,
    requireRole('admin'),
    asyncHandler(async (_req, res) => {
      const stats = await getQueueStatsRedis();
      return res.json(stats);
    }),
  );

  // ── Flush Redis Queue (admin) ──────────────────────────────────────
  app.post(
    '/api/newsletter/queue/flush',
    requireAuth,
    requireRole('admin'),
    asyncHandler(async (_req, res) => {
      await flushRedisQueue();
      return res.json({ success: true, message: 'Redis kuyruğu temizlendi' });
    }),
  );

  // ── Tax Calendar (public) ──────────────────────────────────────────
  app.get(
    '/api/newsletter/tax-calendar',
    asyncHandler(async (req, res) => {
      const yearParam = Number(req.query.year);
      const year =
        Number.isFinite(yearParam) && yearParam >= 2020 && yearParam <= 2099
          ? yearParam
          : new Date().getFullYear();

      const reminders = await getUpcomingReminders(90);

      const declarations = BEYANNAMELER.map((b) => ({
        tax_type: b.tax_type,
        slug: b.slug,
        display_name: b.display_name,
        description: b.description,
        period_type: b.period_type,
        period_label: getPeriodLabel(b.period_type),
        period_filter: getPeriodFilter(b.period_type),
        category: b.category,
        color: b.color,
        icon: b.icon,
        link: b.link,
        notes: b.notes,
        occurrences: getOccurrencesInYear(b, year).map((d) => d.toISOString()),
      }));

      return res.json({
        calendar: TAX_CALENDAR,
        beyannameler: declarations,
        upcoming: reminders,
        year,
      });
    }),
  );

  // ── Trigger Tax Reminders (admin) ──────────────────────────────────
  app.post(
    '/api/newsletter/tax-reminders/process',
    requireAuth,
    requireRole('admin'),
    asyncHandler(async (_req, res) => {
      const result = await processTaxReminders();
      return res.json(result);
    }),
  );

  // ── Subscriber Tags (admin) ────────────────────────────────────────
  app.patch(
    '/api/newsletter/subscribers/:id/tags',
    requireAuth,
    requireRole('admin'),
    validate(z.object({ tags: z.array(z.string()) })),
    asyncHandler(async (req, res) => {
      const { id } = req.params;
      const { tags } = req.body;
      const sb = getSupabase();
      await sb.from('newsletter').update({ tags }).eq('id', id);
      return res.json({ success: true });
    }),
  );
}
