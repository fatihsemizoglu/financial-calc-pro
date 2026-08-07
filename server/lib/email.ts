import { getSupabase, runWithServiceRole } from '../database';
import { logger } from './logger';
import { randomUUID } from 'node:crypto';
import {
  enqueueEmailRedis,
  dequeueEmailRedis,
  completeEmailRedis,
  failEmailRedis,
  checkRateLimitRedis,
  getQueueStatsRedis as getRedisStats,
  getRedis,
} from './redis-email-queue';

let resendInstance: any = null;
let resendConfigWarned = false;
let resendLoadWarned = false;

async function getResend() {
  if (resendInstance) return resendInstance;
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    // Warn once per process — the email queue interval calls this every 30s
    // and a repeated warning would just spam the log.
    if (!resendConfigWarned) {
      logger.warn(
        '[Email] RESEND_API_KEY not set — email sending disabled. Add RESEND_API_KEY to your environment variables.',
      );
      resendConfigWarned = true;
    }
    return null;
  }
  try {
    const { Resend } = await import('resend');
    resendInstance = new Resend(apiKey);
    return resendInstance;
  } catch (error) {
    if (!resendLoadWarned) {
      logger.warn('[Email] resend package failed to load, email sending disabled:', error);
      resendLoadWarned = true;
    }
    return null;
  }
}

const SITE_NAME = process.env.SITE_NAME || 'FinancialCalcPro';
const SITE_EMAIL = process.env.SITE_EMAIL || 'onboarding@resend.dev';
const FRONTEND_URL = process.env.FRONTEND_URL || 'https://financialcalcpro.vercel.app';
const ADMIN_EMAIL = process.env.ADMIN_EMAIL;

if (!ADMIN_EMAIL) {
  logger.warn('[Email] ADMIN_EMAIL not set in environment variables');
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

interface EmailOptions {
  to: string;
  subject: string;
  html: string;
}

// Resend's SDK resolves with `{ data, error }` on API failures instead of
// throwing — assert no error so callers treat failures as thrown errors
// (the queue's retry / mark-as-failed paths depend on that behavior).
export function assertResendOk<T>(result: {
  data: T | null;
  error: { message: string } | null;
}): T {
  if (result.error) {
    throw new Error(`Resend API error: ${result.error.message}`);
  }
  return result.data as T;
}

function baseLayout(bodyHtml: string): string {
  return `
<!DOCTYPE html>
<html lang="tr">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#f1f5f9;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif">
  <table role="presentation" style="width:100%;max-width:600px;margin:0 auto;padding:20px">
    <tr><td style="background:white;border-radius:12px;padding:32px;box-shadow:0 1px 3px rgba(0,0,0,0.08)">
      ${bodyHtml}
    </td></tr>
    <tr><td style="text-align:center;padding:20px;color:#94a3b8;font-size:12px">
      <p>© ${new Date().getFullYear()} ${SITE_NAME}. Tüm hakları saklıdır.</p>
      <p style="margin-top:4px">
        <a href="${FRONTEND_URL}" style="color:#6366f1;text-decoration:none">${FRONTEND_URL}</a>
      </p>
      <p style="margin-top:8px;font-size:11px;color:#cbd5e1">
        Bu e-postayı almak istemiyorsanız, hesap ayarlarınızdan aboneliğinizi iptal edebilirsiniz.
      </p>
    </td></tr>
  </table>
</body>
</html>`;
}

export async function sendEmail({ to, subject, html }: EmailOptions) {
  const resend = await getResend();
  if (!resend) {
    logger.warn('[Email] Service not available, skipping:', to);
    return null;
  }
  try {
    const data = assertResendOk(
      await resend.emails.send({
        from: `${SITE_NAME} <${SITE_EMAIL}>`,
        to,
        subject,
        html: baseLayout(html),
      }),
    );
    logger.info('[Email] Sent:', { to, subject });
    return data;
  } catch (error) {
    logger.error('[Email] Send error:', error);
    throw error;
  }
}

export async function enqueueEmail(
  to: string,
  subject: string,
  htmlBody: string,
  options?: {
    category?: string;
    referenceType?: string;
    referenceId?: string;
    priority?: number;
    dedup?: boolean;
  },
): Promise<string | null> {
  const redisId = await enqueueEmailRedis(to, subject, htmlBody, {
    category: options?.category,
    referenceType: options?.referenceType,
    referenceId: options?.referenceId,
    priority: options?.priority,
    dedup: options?.dedup,
  });
  if (redisId) return redisId;

  try {
    const sb = getSupabase();
    const id = randomUUID();
    await sb.from('email_queue').insert({
      id,
      to_email: to,
      subject,
      html_body: htmlBody,
      category: options?.category ?? null,
      reference_type: options?.referenceType ?? null,
      reference_id: options?.referenceId ?? null,
      priority: options?.priority ?? 0,
    });
    return id;
  } catch (err) {
    logger.error('[Email] Queue insert error:', err);
    return null;
  }
}

export async function processEmailQueue(batchSize = 10): Promise<{ sent: number; failed: number }> {
  const resend = await getResend();

  const redisClient = await getRedis();
  if (redisClient && resend) {
    return processEmailQueueRedis(resend, batchSize);
  }

  if (!resend) return { sent: 0, failed: 0 };

  return runWithServiceRole(async () => {
    const sb = getSupabase();

    const { data: items, error } = await sb
      .from('email_queue')
      .select('*')
      .eq('status', 'pending')
      .order('priority', { ascending: false })
      .order('created_at', { ascending: true })
      .limit(batchSize);

    if (error || !items?.length) return { sent: 0, failed: 0 };

    let sent = 0;
    let failed = 0;

    for (const item of items) {
      try {
        await sb.from('email_queue').update({ status: 'processing' }).eq('id', item.id);

        assertResendOk(
          await resend.emails.send({
            from: `${SITE_NAME} <${SITE_EMAIL}>`,
            to: item.to_email,
            subject: item.subject,
            html: baseLayout(item.html_body),
          }),
        );

        await sb
          .from('email_queue')
          .update({
            status: 'sent',
            sent_at: new Date().toISOString(),
          })
          .eq('id', item.id);

        sent++;
      } catch (err: any) {
        const retryCount = (item.retry_count ?? 0) + 1;
        const maxRetries = item.max_retries ?? 3;

        if (retryCount >= maxRetries) {
          await sb
            .from('email_queue')
            .update({
              status: 'failed',
              retry_count: retryCount,
              last_error: err?.message ?? 'max_retries_exceeded',
            })
            .eq('id', item.id);
        } else {
          await sb
            .from('email_queue')
            .update({
              status: 'pending',
              retry_count: retryCount,
              last_error: err?.message ?? 'unknown',
            })
            .eq('id', item.id);
        }
        failed++;
        logger.error('[EmailQueue] Process error:', err?.message);
      }
    }

    return { sent, failed };
  });
}

async function processEmailQueueRedis(
  resend: any,
  batchSize: number,
): Promise<{ sent: number; failed: number }> {
  const items = await dequeueEmailRedis(batchSize);
  if (!items.length) return { sent: 0, failed: 0 };

  let sent = 0;
  let failed = 0;

  for (const item of items) {
    try {
      const allowed = await checkRateLimitRedis(item.to);
      if (!allowed) {
        await failEmailRedis(item);
        failed++;
        continue;
      }

      assertResendOk(
        await resend.emails.send({
          from: `${SITE_NAME} <${SITE_EMAIL}>`,
          to: item.to,
          subject: item.subject,
          html: baseLayout(item.htmlBody),
        }),
      );

      await completeEmailRedis(item);
      sent++;
      logger.info('[RedisQueue] Sent:', { to: item.to, subject: item.subject });
    } catch (err: any) {
      item.lastError = err?.message;
      await failEmailRedis(item);
      failed++;
      logger.error('[RedisQueue] Send error:', err?.message);
    }
  }

  return { sent, failed };
}

export async function getQueueStats() {
  const redisStats = await getRedisStats();
  if (redisStats.available) {
    return redisStats;
  }

  return runWithServiceRole(async () => {
    const sb = getSupabase();
    const [pendingRes, sentRes, failedRes] = await Promise.all([
      sb.from('email_queue').select('id', { count: 'exact', head: true }).eq('status', 'pending'),
      sb.from('email_queue').select('id', { count: 'exact', head: true }).eq('status', 'sent'),
      sb.from('email_queue').select('id', { count: 'exact', head: true }).eq('status', 'failed'),
    ]);
    return {
      available: false,
      pending: pendingRes.count ?? 0,
      sent: sentRes.count ?? 0,
      failed: failedRes.count ?? 0,
    };
  });
}

function wrapInLayout(subject: string, bodyHtml: string): string {
  return `
    <h2 style="color:#1e293b;margin:0 0 16px">${escapeHtml(subject)}</h2>
    ${bodyHtml}
    <hr style="border:none;border-top:1px solid #e2e8f0;margin:24px 0" />
    <p style="color:#94a3b8;font-size:12px;margin:0">
      Bu e-posta ${SITE_NAME} tarafından gönderilmiştir.
    </p>`;
}

export async function sendContactNotification(feedback: {
  name: string;
  email: string;
  phone?: string | null;
  subject: string;
  message: string;
}) {
  if (!ADMIN_EMAIL) {
    logger.warn('[Email] ADMIN_EMAIL not configured, skipping contact notification');
    return null;
  }
  const phoneLine = feedback.phone
    ? `<p><strong>Telefon:</strong> ${escapeHtml(feedback.phone)}</p>`
    : '';
  const emailLine = feedback.email
    ? `<p><strong>E-posta:</strong> ${escapeHtml(feedback.email)}</p>`
    : '<p><strong>E-posta:</strong> <em>Belirtilmedi</em></p>';

  return sendEmail({
    to: ADMIN_EMAIL,
    subject: `Yeni İletişim Formu: ${feedback.subject}`,
    html: wrapInLayout(
      'Yeni İletişim Formu Mesajı',
      `
      <div style="background:#f8fafc;padding:20px;border-radius:8px;margin:16px 0">
        <p><strong>Ad Soyad:</strong> ${escapeHtml(feedback.name)}</p>
        ${phoneLine}
        ${emailLine}
        <p><strong>Konu:</strong> ${escapeHtml(feedback.subject)}</p>
      </div>
      <div style="background:#f0fdf4;padding:20px;border-radius:8px;border-left:4px solid #22c55e;margin:16px 0">
        <h3 style="margin:0 0 8px;color:#166534">Mesaj:</h3>
        <p style="white-space:pre-wrap;line-height:1.6;margin:0">${escapeHtml(feedback.message)}</p>
      </div>
    `,
    ),
  });
}

export async function sendWelcomeEmail(email: string, name: string) {
  return sendEmail({
    to: email,
    subject: `Hoş Geldiniz! - ${SITE_NAME}`,
    html: wrapInLayout(
      'Hoş Geldiniz!',
      `
      <p>Merhaba ${escapeHtml(name)},</p>
      <p>FinancialCalcPro ailesine hoş geldiniz! Artık tüm finansal hesaplama araçlarımıza erişebilirsiniz.</p>
      <div style="background:#f8fafc;padding:20px;border-radius:8px;margin:20px 0">
        <h3 style="margin:0 0 8px">Neler Yapabilirsiniz?</h3>
        <ul style="margin:0;padding-left:20px;line-height:1.8">
          <li>KDV, vergi, kredi hesaplamaları yapın</li>
          <li>Blog yazılarımızı okuyun</li>
          <li>Vergi hatırlatmaları alın</li>
        </ul>
      </div>
      <a href="${FRONTEND_URL}" style="display:inline-block;background:linear-gradient(135deg,#6366f1,#8b5cf6);color:white;padding:12px 24px;border-radius:8px;text-decoration:none;font-weight:bold">
        Hemen Başla
      </a>
    `,
    ),
  });
}

export async function sendPasswordResetEmail(email: string, resetToken: string) {
  const resetUrl = `${FRONTEND_URL}/sifre-sifirla?token=${resetToken}`;
  return sendEmail({
    to: email,
    subject: `Şifre Sıfırlama - ${SITE_NAME}`,
    html: wrapInLayout(
      'Şifre Sıfırlama İsteği',
      `
      <p>Şifrenizi sıfırlamak için aşağıdaki linke tıklayın:</p>
      <a href="${resetUrl}" style="display:inline-block;background:linear-gradient(135deg,#ef4444,#dc2626);color:white;padding:12px 24px;border-radius:8px;text-decoration:none;font-weight:bold;margin:16px 0">
        Şifremi Sıfırla
      </a>
      <p style="color:#64748b;font-size:13px">Bu link <strong>1 saat</strong> geçerlidir.</p>
      <p style="color:#94a3b8;font-size:12px;margin-top:20px">Eğer bu isteği siz yapmadıysanız, bu e-postayı görmezden gelin.</p>
    `,
    ),
  });
}

export async function sendNewsletterConfirmation(email: string) {
  return sendEmail({
    to: email,
    subject: `Bülten Aboneliği - ${SITE_NAME}`,
    html: wrapInLayout(
      'Aboneliğiniz Onaylandı!',
      `
      <p>Artık bültenimize abonesiniz. En güncel hesaplama araçları, vergi hatırlatmaları ve finansal rehberlerden haberdar olacaksınız.</p>
      <div style="background:#f0fdf4;padding:16px;border-radius:8px;border-left:4px solid #22c55e;margin:16px 0">
        <p style="margin:0;color:#166534">İsterseniz daha sonra e-posta tercihlerinizi güncelleyebilir veya aboneliğinizi iptal edebilirsiniz.</p>
      </div>
    `,
    ),
  });
}

export async function sendTaxReminderEmail(
  to: string,
  taxType: string,
  displayName: string,
  daysUntilDeadline: number,
  deadlineLabel: string,
  link?: string | null,
) {
  const urgencyColor =
    daysUntilDeadline <= 3 ? '#ef4444' : daysUntilDeadline <= 7 ? '#f59e0b' : '#6366f1';

  const html = wrapInLayout(
    `Vergi Hatırlatması: ${displayName}`,
    `
    <div style="background:#fef2f2;padding:20px;border-radius:8px;border-left:4px solid ${urgencyColor};margin:16px 0">
      <p style="margin:0 0 8px;color:#1e293b;font-size:14px">
        <strong>${displayName}</strong> için son gün yaklaşıyor!
      </p>
      <p style="font-size:24px;font-weight:bold;color:${urgencyColor};margin:8px 0">
        ${daysUntilDeadline > 0 ? `${daysUntilDeadline} gün kaldı` : 'Son gün!'}
      </p>
      <p style="color:#64748b;font-size:13px;margin:0">Son ödeme/beyan tarihi: <strong>${deadlineLabel}</strong></p>
    </div>
    <div style="background:#f8fafc;padding:16px;border-radius:8px;margin:16px 0">
      <p style="margin:0 0 8px;font-size:13px;color:#64748b">
        <strong>${displayName}</strong> hakkında detaylı bilgi ve hesaplama aracına aşağıdan ulaşabilirsiniz.
      </p>
    </div>
    ${link ? `<a href="${FRONTEND_URL}${link}" style="display:inline-block;background:linear-gradient(135deg,${urgencyColor},#dc2626);color:white;padding:12px 24px;border-radius:8px;text-decoration:none;font-weight:bold">Hesaplama Aracına Git</a>` : ''}
    <p style="color:#94a3b8;font-size:11px;margin-top:20px">
      Bu hatırlatma otomatik olarak oluşturulmuştur. Vergi takvimi değişikliklerinden ${SITE_NAME} sorumlu değildir.
    </p>
  `,
  );

  return enqueueEmail(to, `Vergi Hatırlatması: ${displayName}`, html, {
    category: 'tax_reminder',
    referenceType: 'tax_type',
    referenceId: taxType,
    priority: Math.max(10 - daysUntilDeadline, 1),
    dedup: true,
  });
}

export async function sendCampaignEmail(
  to: string,
  subject: string,
  htmlBody: string,
  campaignId: string,
  subscriberId: string,
): Promise<string | null> {
  const queueId = await enqueueEmail(to, subject, htmlBody, {
    category: 'campaign',
    referenceType: 'campaign_id',
    referenceId: campaignId,
    priority: 5,
  });

  if (queueId) {
    try {
      const sb = getSupabase();
      await sb.from('campaign_sends').insert({
        campaign_id: campaignId,
        subscriber_id: subscriberId,
        queue_item_id: queueId,
        status: 'pending',
      });
    } catch (err) {
      logger.error('[Email] campaign_sends insert error:', err);
    }
  }

  return queueId;
}
