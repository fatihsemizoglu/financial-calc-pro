// ============================================================================
// Newsletter Controller
// Subscription management and email campaigns
// ============================================================================

import { Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { logger } from '../../shared/logger.js';
import { getPool } from '../../infrastructure/database/connection.js';
import { mailService } from '../../infrastructure/mail/mail.service.js';
import { notificationService, NotificationType } from '../../core/notification/notification.service.js';
import crypto from 'crypto';

function generateUUID(): string {
  return crypto.randomUUID();
}

function generateToken(): string {
  return crypto.randomBytes(32).toString('hex');
}

// Validation schemas
export const subscribeSchema = z.object({
  email: z.string().email(),
  firstName: z.string().optional(),
});

export const confirmSubscriptionSchema = z.object({
  token: z.string().min(1),
});

export const unsubscribeSchema = z.object({
  token: z.string().min(1),
});

export const sendCampaignSchema = z.object({
  subject: z.string().min(1).max(200),
  html: z.string().min(1),
  text: z.string().optional(),
  recipientStatus: z.enum(['active', 'pending', 'all']).default('active'),
});

// Subscribe to newsletter
export async function subscribe(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { email, firstName } = subscribeSchema.parse(req.body);
    const pool = getPool();
    
    // Check if already subscribed
    const { data: existingSubs } = await pool
      .from('newsletter_subscriptions')
      .select('*')
      .eq('email', email)
      .maybeSingle();
    
    if (existingSubs) {
      if (existingSubs.status === 'active') {
        res.json({
          success: true,
          message: 'Zaten bültenimize abonesiniz',
          data: { alreadySubscribed: true },
        });
        return;
      }
      
      if (existingSubs.status === 'pending') {
        // Resend confirmation
        const newToken = generateToken();
        await pool
          .from('newsletter_subscriptions')
          .update({ confirmation_token: newToken, updated_at: new Date().toISOString() })
          .eq('id', existingSubs.id);
        
        await mailService.sendNewsletterConfirmation(email, newToken);
        
        res.json({
          success: true,
          message: 'Onay e-postası yeniden gönderildi',
        });
        return;
      }
    }
    
    // Create new subscription
    const token = generateToken();
    await pool
      .from('newsletter_subscriptions')
      .insert({
        id: generateUUID(),
        email,
        first_name: firstName || null,
        status: 'pending',
        confirmation_token: token,
        subscriber_ip: req.ip || null,
        source: 'website',
      });
    
    // Send confirmation email
    await mailService.sendNewsletterConfirmation(email, token);
    
    // Notify admin
    notificationService.sendAdminNotification({
      type: NotificationType.NEWSLETTER_SUBSCRIBED,
      title: 'Yeni Bülten Abonesi',
      message: `"${firstName || ''}" (${email}) bültene abone oldu.`,
      metadata: { email, firstName },
    }).catch(err => logger.error('Failed to send admin notification', { error: err }));
    
    res.status(201).json({
      success: true,
      message: 'Bültene abone oldunuz. Lütfen e-posta adresinizi onaylayın.',
    });
  } catch (error) {
    next(error);
  }
}

// Confirm subscription (double opt-in)
export async function confirm(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { token } = confirmSubscriptionSchema.parse(req.body);
    const pool = getPool();
    
    const { data: sub } = await pool
      .from('newsletter_subscriptions')
      .select('*')
      .eq('confirmation_token', token)
      .eq('status', 'pending')
      .maybeSingle();
    
    if (!sub) {
      res.status(400).json({
        success: false,
        error: 'Geçersiz veya süresi dolmuş onay token',
        code: 'INVALID_TOKEN',
      });
      return;
    }
    
    await pool
      .from('newsletter_subscriptions')
      .update({
        status: 'active',
        confirmed_at: new Date().toISOString(),
        confirmation_token: null,
        updated_at: new Date().toISOString(),
      })
      .eq('id', sub.id);
    
    res.json({
      success: true,
      message: 'Bülten aboneliğiniz onaylandı!',
    });
  } catch (error) {
    next(error);
  }
}

// Unsubscribe
export async function unsubscribe(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { token } = unsubscribeSchema.parse(req.body);
    const pool = getPool();
    
    const { data: sub } = await pool
      .from('newsletter_subscriptions')
      .select('*')
      .eq('confirmation_token', token)
      .maybeSingle();
    
    if (!sub) {
      res.status(400).json({
        success: false,
        error: 'Geçersiz token',
        code: 'INVALID_TOKEN',
      });
      return;
    }
    
    await pool
      .from('newsletter_subscriptions')
      .update({
        status: 'unsubscribed',
        unsubscribed_at: new Date().toISOString(),
        confirmation_token: null,
        updated_at: new Date().toISOString(),
      })
      .eq('id', sub.id);
    
    res.json({
      success: true,
      message: 'Bülten aboneliğiniz iptal edildi',
    });
  } catch (error) {
    next(error);
  }
}

// Admin: Send campaign
export async function sendCampaign(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { subject, html, text, recipientStatus } = sendCampaignSchema.parse(req.body);
    const pool = getPool();
    
    // Get recipients
    const { data: recipients } = await pool
      .from('newsletter_subscriptions')
      .select('email')
      .eq('status', recipientStatus === 'all' ? 'active' : recipientStatus);
    
    const emails = recipients || [];
    
    if (emails.length === 0) {
      res.json({
        success: true,
        message: 'Alıcı bulunamadı',
        data: { sentCount: 0 },
      });
      return;
    }
    
    // Send in batches (Resend has limits)
    const batchSize = 50;
    let sentCount = 0;
    
    for (let i = 0; i < emails.length; i += batchSize) {
      const batch = emails.slice(i, i + batchSize).map(r => r.email);
      
      const result = await mailService.sendEmail({
        to: batch,
        subject,
        html,
        text,
      });
      
      if (result.success) {
        sentCount += batch.length;
      }
    }
    
    logger.info('Newsletter campaign sent', { subject, recipientCount: emails.length, sentCount });
    
    res.json({
      success: true,
      message: `Kampanya ${sentCount} alıcıya gönderildi`,
      data: { sentCount, totalRecipients: emails.length },
    });
  } catch (error) {
    next(error);
  }
}

// Admin: Get subscribers
export async function getSubscribers(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const pool = getPool();
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 50;
    const offset = (page - 1) * limit;
    
    const { data: subscribers, count: total } = await pool
      .from('newsletter_subscriptions')
      .select('id, email, first_name, status, confirmed_at, unsubscribed_at, created_at', { count: 'exact' })
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1);
    
    res.json({
      success: true,
      data: {
        subscribers,
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil((total || 0) / limit),
        },
      },
    });
  } catch (error) {
    next(error);
  }
}

export const newsletterController = {
  subscribe,
  confirm,
  unsubscribe,
  sendCampaign,
  getSubscribers,
};

export default newsletterController;
