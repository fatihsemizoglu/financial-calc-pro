// Notification Service - Admin Notifications
// ===========================================

import config from '../../../config/index.js';
import { mailService } from '../../mail/services/mail.service.js';
import { logger } from '../../../shared/utils/logger.js';
import type {
  Comment,
  Message,
  Calculation,
  BlogPost,
  Category,
  User,
  AdminNotificationEvent,
} from '../types/notification.types.js';

export class NotificationService {
  private readonly adminEmail: string;
  private readonly siteUrl: string;

  constructor() {
    this.adminEmail = config.ADMIN_EMAIL || 'admin@financialcalcpro.com';
    this.siteUrl = config.SITE_URL || 'https://financialcalcpro.vercel.app';
  }

  /**
   * Send admin notification via email
   */
  async sendAdminNotification(
    subject: string,
    message: string,
    metadata?: Record<string, any>,
  ): Promise<void> {
    try {
      const html = this.renderAdminNotificationEmail({
        subject,
        message,
        metadata,
        dashboardUrl: `${this.siteUrl}/admin`,
        siteUrl: this.siteUrl,
      });

      await mailService.sendEmail(this.adminEmail, subject, html);

      logger.info('Admin notification sent', { subject, adminEmail: this.adminEmail });
    } catch (error) {
      logger.error('Failed to send admin notification', { subject, error });
      // Don't throw - notification failures shouldn't break the main flow
    }
  }

  /**
   * Notify about new comment
   */
  async notifyNewComment(comment: Comment, postTitle: string): Promise<void> {
    const subject = '[FinancialCalcPro] Yeni Yorum Bildirimi';
    const message = `
      <p><strong>Yeni bir yorum eklendi!</strong></p>
      <p><strong>Yazan:</strong> ${comment.username}</p>
      <p><strong>Gönderi:</strong> ${postTitle}</p>
      <p><strong>Yorum:</strong> ${comment.content.substring(0, 200)}${comment.content.length > 200 ? '...' : ''}</p>
      <p><strong>Tarih:</strong> ${new Date(comment.created_at).toLocaleString('tr-TR')}</p>
    `;

    await this.sendAdminNotification(subject, message, {
      type: 'comment',
      commentId: comment.id,
      userId: comment.user_id,
      postId: comment.post_id,
    });
  }

  /**
   * Notify about new message
   */
  async notifyNewMessage(message: Message): Promise<void> {
    const subject = '[FinancialCalcPro] Yeni Mesaj Bildirimi';
    const messageText = `
      <p><strong>Yeni bir mesaj aldınız!</strong></p>
      <p><strong>Gönderen:</strong> ${message.sender_name} (${message.sender_email})</p>
      <p><strong>Konu:</strong> ${message.subject}</p>
      <p><strong>İçerik:</strong></p>
      <p>${message.content}</p>
      <p><strong>Tarih:</strong> ${new Date(message.created_at).toLocaleString('tr-TR')}</p>
    `;

    await this.sendAdminNotification(subject, messageText, {
      type: 'message',
      messageId: message.id,
      senderId: message.sender_id,
    });
  }

  /**
   * Notify about new calculation
   */
  async notifyNewCalculation(calculation: Calculation): Promise<void> {
    const subject = '[FinancialCalcPro] Yeni Hesaplama Bildirimi';
    const messageText = `
      <p><strong>Yeni bir hesaplama oluşturuldu!</strong></p>
      <p><strong>Kullanıcı ID:</strong> ${calculation.user_id}</p>
      <p><strong>Hesaplama Türü:</strong> ${calculation.type}</p>
      <p><strong>Hesaplama Adı:</strong> ${calculation.name}</p>
      <p><strong>Tarih:</strong> ${new Date(calculation.created_at).toLocaleString('tr-TR')}</p>
    `;

    await this.sendAdminNotification(subject, messageText, {
      type: 'calculation',
      calculationId: calculation.id,
      userId: calculation.user_id,
      calculationType: calculation.type,
    });
  }

  /**
   * Notify about new blog post
   */
  async notifyNewBlogPost(post: BlogPost): Promise<void> {
    const subject = '[FinancialCalcPro] Yeni Blog Yazısı Bildirimi';
    const messageText = `
      <p><strong>Yeni bir blog yazısı eklendi!</strong></p>
      <p><strong>Başlık:</strong> ${post.title}</p>
      <p><strong>Yazar:</strong> ${post.author}</p>
      <p><strong>Slug:</strong> ${post.slug}</p>
      <p><strong>Tarih:</strong> ${new Date(post.created_at).toLocaleString('tr-TR')}</p>
      <p><strong>Link:</strong> <a href="${this.siteUrl}/blog/${post.slug}">${this.siteUrl}/blog/${post.slug}</a></p>
    `;

    await this.sendAdminNotification(subject, messageText, {
      type: 'blog',
      postId: post.id,
      slug: post.slug,
    });
  }

  /**
   * Notify about category change
   */
  async notifyCategoryChange(action: 'created' | 'deleted', category: Category): Promise<void> {
    const actionText = action === 'created' ? 'eklendi' : 'silindi';
    const subject = `[FinancialCalcPro] Kategori ${action === 'created' ? 'Eklendi' : 'Silindi'}`;
    const messageText = `
      <p><strong>Bir kategori ${actionText}!</strong></p>
      <p><strong>Kategori Adı:</strong> ${category.name}</p>
      <p><strong>Slug:</strong> ${category.slug}</p>
      <p><strong>Tarih:</strong> ${new Date().toLocaleString('tr-TR')}</p>
    `;

    await this.sendAdminNotification(subject, messageText, {
      type: 'category',
      action,
      categoryId: category.id,
      categoryName: category.name,
    });
  }

  /**
   * Notify about settings change
   */
  async notifySettingsChange(adminUser: User, changes: Record<string, any>): Promise<void> {
    const changesList = Object.entries(changes)
      .map(([key, value]) => `<li><strong>${key}:</strong> ${JSON.stringify(value)}</li>`)
      .join('');

    const subject = '[FinancialCalcPro] Site Ayarları Değiştirildi';
    const messageText = `
      <p><strong>Site ayarları değiştirildi!</strong></p>
      <p><strong>Yapan Admin:</strong> ${adminUser.username} (${adminUser.email})</p>
      <p><strong>Değişiklikler:</strong></p>
      <ul>${changesList}</ul>
      <p><strong>Tarih:</strong> ${new Date().toLocaleString('tr-TR')}</p>
    `;

    await this.sendAdminNotification(subject, messageText, {
      type: 'settings',
      adminUserId: adminUser.id,
      changes,
    });
  }

  /**
   * Handle any admin notification event
   */
  async handleEvent(event: AdminNotificationEvent): Promise<void> {
    switch (event.type) {
      case 'comment_created':
        await this.notifyNewComment(event.comment, event.postTitle);
        break;
      case 'message_received':
        await this.notifyNewMessage(event.message);
        break;
      case 'calculation_created':
        await this.notifyNewCalculation(event.calculation);
        break;
      case 'blog_created':
        await this.notifyNewBlogPost(event.post);
        break;
      case 'category_changed':
        await this.notifyCategoryChange(event.action, event.category);
        break;
      case 'settings_changed':
        await this.notifySettingsChange(event.adminUser, event.changes);
        break;
      default:
        logger.warn('Unknown notification event type', { event });
    }
  }

  /**
   * Render admin notification email HTML
   */
  private renderAdminNotificationEmail(params: {
    subject: string;
    message: string;
    metadata?: Record<string, any>;
    dashboardUrl: string;
    siteUrl: string;
  }): string {
    const { subject, message, metadata, dashboardUrl, siteUrl } = params;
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
            <td style="background: linear-gradient(135deg, #dc2626 0%, #b91c1c 100%); padding: 30px; text-align: center;">
              <h1 style="color: #ffffff; margin: 0; font-size: 24px;">🚨 Admin Bildirimi</h1>
            </td>
          </tr>
        </table>

        <!-- Content -->
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
          <tr>
            <td style="padding: 30px;">
              <h2 style="color: #1f2937; font-size: 20px; margin: 0 0 20px 0;">${subject}</h2>
              <div style="color: #374151; font-size: 16px; line-height: 1.6;">
                ${message}
              </div>
              
              ${
                metadata
                  ? `
              <div style="background-color: #f3f4f6; border-radius: 8px; padding: 15px; margin: 20px 0;">
                <p style="color: #6b7280; font-size: 12px; margin: 0 0 10px 0;"><strong>Metadata:</strong></p>
                <pre style="color: #374151; font-size: 12px; margin: 0; overflow-x: auto;">${JSON.stringify(metadata, null, 2)}</pre>
              </div>
              `
                  : ''
              }
            </td>
          </tr>
        </table>

        <!-- Action Button -->
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
          <tr>
            <td style="text-align: center; padding: 0 30px 30px;">
              <a href="${dashboardUrl}" style="display: inline-block; background-color: #dc2626; color: #ffffff; padding: 14px 28px; text-decoration: none; border-radius: 6px; font-weight: 600; font-size: 16px;">
                Admin Paneline Git
              </a>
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
                <a href="${siteUrl}" style="color: #dc2626; text-decoration: none;">Web Sitemiz</a> | 
                <a href="${dashboardUrl}" style="color: #dc2626; text-decoration: none;">Admin Panel</a>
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
}

export const notificationService = new NotificationService();
