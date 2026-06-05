// Newsletter Service
// ==================

import crypto from 'crypto';
import config from '../../../config/index.js';
import { newsletterRepository } from '../repositories/newsletter.repository.js';
import { mailService } from '../../mail/services/mail.service.js';
import { logger } from '../../../shared/utils/logger.js';
import type { NewsletterStats } from '../types/newsletter.types.js';

export class NewsletterService {
  private readonly siteUrl: string;
  private readonly campaignCooldownHours: number = 24; // Rate limiting: 24 hours between campaigns

  constructor() {
    this.siteUrl = config.SITE_URL || 'https://financialcalcpro.vercel.app';
  }

  /**
   * Subscribe to newsletter (double opt-in)
   */
  async subscribe(email: string): Promise<{ success: boolean; message: string }> {
    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return { success: false, message: 'Invalid email format' };
    }

    // Check if already subscribed
    const existing = await newsletterRepository.findByEmail(email);
    if (existing) {
      if (existing.status === 'active') {
        return { success: false, message: 'Email is already subscribed to the newsletter' };
      }
      if (existing.status === 'pending') {
        // Resend confirmation email
        await this.resendConfirmationEmail(existing);
        return {
          success: true,
          message: 'Confirmation email has been resent. Please check your inbox.',
        };
      }
      // If unsubscribed, reactivate with new token
      await this.reactivateSubscriber(existing);
      return { success: true, message: 'Please check your email to confirm your subscription' };
    }

    // Create new subscriber
    const token = crypto.randomBytes(32).toString('hex');
    const subscriber = await newsletterRepository.create({
      email,
      token,
      status: 'pending',
      subscribed_at: new Date(),
      unsubscribed_at: null,
      confirmed_at: null,
    });

    // Send confirmation email (async)
    this.sendConfirmationEmail(subscriber).catch((err) =>
      logger.error('Failed to send newsletter confirmation email', { email, error: err }),
    );

    logger.info('Newsletter subscription created', { email, status: 'pending' });
    return { success: true, message: 'Please check your email to confirm your subscription' };
  }

  /**
   * Confirm subscription
   */
  async confirm(token: string): Promise<{ success: boolean; message: string }> {
    const subscriber = await newsletterRepository.findByToken(token);

    if (!subscriber) {
      return { success: false, message: 'Invalid confirmation token' };
    }

    if (subscriber.status === 'active') {
      return { success: true, message: 'Subscription is already confirmed' };
    }

    if (subscriber.status === 'unsubscribed') {
      return { success: false, message: 'This subscription has been unsubscribed' };
    }

    // Update subscriber status
    await newsletterRepository.update(subscriber.id, {
      status: 'active',
      confirmed_at: new Date(),
    });

    // Send welcome email (async)
    this.sendWelcomeEmail(subscriber).catch((err) =>
      logger.error('Failed to send newsletter welcome email', {
        email: subscriber.email,
        error: err,
      }),
    );

    logger.info('Newsletter subscription confirmed', { email: subscriber.email });
    return { success: true, message: 'Subscription confirmed successfully!' };
  }

  /**
   * Unsubscribe from newsletter
   */
  async unsubscribe(token: string): Promise<{ success: boolean; message: string }> {
    const subscriber = await newsletterRepository.findByToken(token);

    if (!subscriber) {
      return { success: false, message: 'Invalid unsubscribe token' };
    }

    if (subscriber.status === 'unsubscribed') {
      return { success: true, message: 'Already unsubscribed' };
    }

    // Update subscriber status
    await newsletterRepository.update(subscriber.id, {
      status: 'unsubscribed',
      unsubscribed_at: new Date(),
    });

    logger.info('Newsletter subscription cancelled', { email: subscriber.email });
    return { success: true, message: 'Unsubscribed successfully' };
  }

  /**
   * Get newsletter statistics
   */
  async getStats(): Promise<NewsletterStats> {
    const stats = await newsletterRepository.getStats();

    return {
      totalSubscribers: stats.total,
      activeSubscribers: stats.active,
      pendingSubscribers: stats.pending,
      unsubscribedCount: stats.unsubscribed,
      recentSubscribers: stats.recent,
    };
  }

  /**
   * Send campaign to all active subscribers
   */
  async sendCampaign(
    subject: string,
    content: string,
  ): Promise<{ success: boolean; message: string; campaignId?: number }> {
    // Get all active subscribers
    const subscribers = await newsletterRepository.findActiveSubscribers();

    if (subscribers.length === 0) {
      return { success: false, message: 'No active subscribers to send campaign to' };
    }

    // Send emails in batches to avoid rate limiting
    const batchSize = 50;
    let sentCount = 0;
    let errorCount = 0;

    for (let i = 0; i < subscribers.length; i += batchSize) {
      const batch = subscribers.slice(i, i + batchSize);
      const emails = batch.map((s) => s.email);

      // Send campaign email
      const result = await this.sendCampaignEmail(emails, subject, content);

      if (result.success) {
        sentCount += emails.length;
      } else {
        errorCount += emails.length;
        logger.error('Failed to send campaign batch', {
          batchStart: i,
          batchEnd: i + batchSize,
          error: result.error,
        });
      }

      // Small delay between batches to avoid rate limiting
      if (i + batchSize < subscribers.length) {
        await new Promise((resolve) => setTimeout(resolve, 1000));
      }
    }

    logger.info('Newsletter campaign sent', {
      subject,
      totalSubscribers: subscribers.length,
      sentCount,
      errorCount,
    });

    return {
      success: errorCount === 0,
      message: `Campaign sent to ${sentCount} subscribers. ${errorCount} failed.`,
      campaignId: Date.now(),
    };
  }

  /**
   * Send confirmation email
   */
  private async sendConfirmationEmail(
    subscriber: Awaited<ReturnType<typeof newsletterRepository.create>>,
  ): Promise<void> {
    const confirmUrl = `${this.siteUrl}/newsletter/confirm?token=${subscriber.token}`;

    await mailService.sendNewsletterConfirmationEmail({
      id: subscriber.id,
      email: subscriber.email,
      token: subscriber.token,
      name: subscriber.email.split('@')[0],
    });

    logger.info('Newsletter confirmation email sent', { email: subscriber.email });
  }

  /**
   * Resend confirmation email
   */
  private async resendConfirmationEmail(
    subscriber: Awaited<ReturnType<typeof newsletterRepository.findByEmail>>,
  ): Promise<void> {
    await this.sendConfirmationEmail(
      subscriber as Awaited<ReturnType<typeof newsletterRepository.create>>,
    );
  }

  /**
   * Reactivate subscriber
   */
  private async reactivateSubscriber(
    subscriber: Awaited<ReturnType<typeof newsletterRepository.findByEmail>>,
  ): Promise<void> {
    const newToken = crypto.randomBytes(32).toString('hex');

    await newsletterRepository.update(subscriber!.id, {
      token: newToken,
      status: 'pending',
      subscribed_at: new Date(),
      unsubscribed_at: null,
    });

    const updatedSubscriber = await newsletterRepository.findByEmail(subscriber!.email);
    await this.sendConfirmationEmail(updatedSubscriber!);
  }

  /**
   * Send welcome email after confirmation
   */
  private async sendWelcomeEmail(
    subscriber: Awaited<ReturnType<typeof newsletterRepository.findByToken>>,
  ): Promise<void> {
    await mailService.sendNewsletterWelcomeEmail(
      subscriber!.email,
      subscriber!.email.split('@')[0],
    );
    logger.info('Newsletter welcome email sent', { email: subscriber!.email });
  }

  /**
   * Send campaign email
   */
  private async sendCampaignEmail(
    recipients: string[],
    subject: string,
    content: string,
  ): Promise<{ success: boolean; error?: string }> {
    const html = this.renderCampaignEmail(subject, content);
    const text = this.renderCampaignEmailText(subject, content);

    return mailService.sendEmail(recipients, subject, html, text);
  }

  /**
   * Render campaign email HTML
   */
  private renderCampaignEmail(subject: string, content: string): string {
    const year = new Date().getFullYear();

    return `
<!DOCTYPE html>
<html lang="tr">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${subject}</title>
</head>
<body style="margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; background-color: #f4f4f4;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width: 600px; margin: 0 auto; padding: 20px;">
    <tr>
      <td style="background-color: #ffffff; border-radius: 8px; overflow: hidden; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
        <!-- Header -->
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
          <tr>
            <td style="background: linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%); padding: 30px; text-align: center;">
              <h1 style="color: #ffffff; margin: 0; font-size: 24px;">📧 FinancialCalcPro Bülten</h1>
            </td>
          </tr>
        </table>

        <!-- Content -->
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
          <tr>
            <td style="padding: 30px;">
              <h2 style="color: #1f2937; font-size: 20px; margin: 0 0 20px 0;">${subject}</h2>
              <div style="color: #374151; font-size: 16px; line-height: 1.6;">
                ${content}
              </div>
            </td>
          </tr>
        </table>

        <!-- Footer -->
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
          <tr>
            <td style="background-color: #f9fafb; padding: 20px; text-align: center; border-top: 1px solid #e5e7eb;">
              <p style="color: #6b7280; font-size: 12px; margin: 0 0 10px 0;">
                © ${year} FinancialCalcPro. Tüm hakları saklıdır.
              </p>
              <p style="color: #6b7280; font-size: 12px; margin: 0;">
                <a href="${this.siteUrl}" style="color: #2563eb; text-decoration: none;">Web Sitemiz</a> | 
                <a href="${this.siteUrl}/unsubscribe" style="color: #2563eb; text-decoration: none;">Abonelikten Çık</a>
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>
    `.trim();
  }

  /**
   * Render campaign email plain text
   */
  private renderCampaignEmailText(subject: string, content: string): string {
    const year = new Date().getFullYear();

    return `
${subject}

${content}

---
© ${year} FinancialCalcPro. Tüm hakları saklıdır.
Web Sitemiz: ${this.siteUrl}
Abonelikten çıkmak için: ${this.siteUrl}/unsubscribe
    `.trim();
  }
}

export const newsletterService = new NewsletterService();
