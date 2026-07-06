import { getSupabase, runWithServiceRole } from '../database';
import { logger } from './logger';
import { sendCampaignEmail } from './email';

export async function getActiveSubscribers() {
  const sb = getSupabase();
  const { data } = await sb
    .from('newsletter')
    .select('id, email, tags, subscribedAt, source')
    .eq('active', true)
    .is('unsubscribed_at', null)
    .order('subscribedAt', { ascending: false });
  return data ?? [];
}

export async function getCampaigns(status?: string) {
  const sb = getSupabase();
  let query = sb.from('newsletter_campaigns').select('*').order('created_at', { ascending: false });

  if (status) {
    query = query.eq('status', status);
  }

  const { data } = await query;
  return data ?? [];
}

export async function createCampaign(data: {
  title: string;
  subject: string;
  html_template: string;
  plain_text?: string;
  category?: string;
  tags?: string[];
  scheduled_at?: string;
}) {
  const sb = getSupabase();
  const status = data.scheduled_at ? 'scheduled' : 'draft';

  const { data: campaign, error } = await sb
    .from('newsletter_campaigns')
    .insert({
      title: data.title,
      subject: data.subject,
      html_template: data.html_template,
      plain_text: data.plain_text ?? null,
      category: data.category ?? 'general',
      tags: data.tags ?? null,
      scheduled_at: data.scheduled_at ?? null,
      status,
    })
    .select()
    .single();

  if (error) {
    logger.error('[Campaign] Create error:', error instanceof Error ? error.message : error);
    throw error;
  }

  logger.info('[Campaign] Created:', data.title);
  return campaign;
}

export async function sendCampaign(campaignId: string): Promise<{ sent: number; failed: number }> {
  return runWithServiceRole(async () => {
    const sb = getSupabase();

    const { data: campaign } = await sb
      .from('newsletter_campaigns')
      .select('*')
      .eq('id', campaignId)
      .single();

    if (!campaign) {
      logger.error('[Campaign] Not found:', campaignId);
      return { sent: 0, failed: 0 };
    }

    const subscribers = await getActiveSubscribers();

    await sb
      .from('newsletter_campaigns')
      .update({
        status: 'sending',
        total_recipients: subscribers.length,
      })
      .eq('id', campaignId);

    let sent = 0;
    let failed = 0;

    for (const sub of subscribers) {
      try {
        const personalizedHtml = campaign.html_template
          .replace(/\{\{email\}\}/g, sub.email)
          .replace(/\{\{subscriber_id\}\}/g, sub.id);

        const queueId = await sendCampaignEmail(
          sub.email,
          campaign.subject,
          personalizedHtml,
          campaignId,
          sub.id,
        );

        if (queueId) {
          sent++;
        } else {
          failed++;
        }
      } catch (err) {
        logger.error(
          '[Campaign] Send error for subscriber:',
          sub.id,
          err instanceof Error ? err.message : err,
        );
        failed++;
      }
    }

    await sb
      .from('newsletter_campaigns')
      .update({
        status: 'sent',
        sent_at: new Date().toISOString(),
        success_count: sent,
        fail_count: failed,
      })
      .eq('id', campaignId);

    logger.info(`[Campaign] Sent "${campaign.title}": ${sent} success, ${failed} failed`);
    return { sent, failed };
  });
}

export async function processScheduledCampaigns(): Promise<{ processed: number }> {
  return runWithServiceRole(async () => {
    const sb = getSupabase();
    const now = new Date().toISOString();

    const { data: campaigns } = await sb
      .from('newsletter_campaigns')
      .select('id')
      .eq('status', 'scheduled')
      .lte('scheduled_at', now);

    if (!campaigns?.length) return { processed: 0 };

    let processed = 0;
    for (const c of campaigns) {
      await sendCampaign(c.id);
      processed++;
    }

    return { processed };
  });
}

export async function updateCampaignStatus(id: string, status: string): Promise<void> {
  const sb = getSupabase();
  await sb.from('newsletter_campaigns').update({ status }).eq('id', id);
}

export async function getCampaignStats() {
  const sb = getSupabase();
  const [totalRes, draftRes, scheduledRes, sendingRes, sentRes] = await Promise.all([
    sb.from('newsletter_campaigns').select('id', { count: 'exact', head: true }),
    sb
      .from('newsletter_campaigns')
      .select('id', { count: 'exact', head: true })
      .eq('status', 'draft'),
    sb
      .from('newsletter_campaigns')
      .select('id', { count: 'exact', head: true })
      .eq('status', 'scheduled'),
    sb
      .from('newsletter_campaigns')
      .select('id', { count: 'exact', head: true })
      .eq('status', 'sending'),
    sb
      .from('newsletter_campaigns')
      .select('id', { count: 'exact', head: true })
      .eq('status', 'sent'),
  ]);

  return {
    total: totalRes.count ?? 0,
    draft: draftRes.count ?? 0,
    scheduled: scheduledRes.count ?? 0,
    sending: sendingRes.count ?? 0,
    sent: sentRes.count ?? 0,
  };
}
