// Mail Service - Resend.com Integration
// ============================================

import { Resend } from 'resend';
import config from '../../../config/index.js';
import { logger } from '../../../shared/utils/logger.js';
import { templatesService } from './templates.service.js';
import type {
  MailUser,
  NewsletterSubscriber,
  SendEmailResult,
  WelcomeTemplateVars,
  PasswordResetTemplateVars,
  PasswordChangedTemplateVars,
  NewsletterConfirmTemplateVars,
} from '../types/mail.types.js';

/**
 * Mail Service - Main email sending service using Resend.com
 */
export class MailService {
  private resend: Resend | null = null;
  private readonly fromEmail: string;
  private readonly fromName: string;
  private readonly siteUrl: string;
  private readonly adminEmail: string;

  constructor() {
    this.fromEmail = config.MAIL_FROM || 'noreply@financialcalcpro.com';
    this.fromName = config.MAIL_FROM_NAME || 'FinancialCalcPro';
    this.siteUrl = config.SITE_URL || 'https://financialcalcpro.vercel.app';
    this.adminEmail = config.ADMIN_EMAIL || 'admin@financialcalcpro.com';
  }

  /**
   * Initialize Resend client
   */
  initialize(): void {
    if (!config.RESEND_API_KEY) {
      logger.warn('RESEND_API_KEY not configured. Email sending will be simulated.');
      this.resend = null;
      return;
    }

    this.resend = new Resend(config.RESEND_API_KEY);
    logger.info('Mail service initialized with Resend');
  }

  /**
   * Get the Resend client (or mock if not configured)
   */
  private getClient(): Resend | null {
    return this.resend;
  }

  /**
   * Send email using Resend
   */
  async sendEmail(
    to: string | string[],
    subject: string,
    html: string,
    text?: string,
  ): Promise<SendEmailResult> {
    try {
      const toAddresses = Array.isArray(to) ? to : [to];

      logger.info('Sending email', {
        to: toAddresses,
        subject,
        from: this.fromEmail,
      });

      // Check if Resend is configured
      if (!this.getClient()) {
        // Simulation mode - log email details
        logger.warn('Email sending simulated (no API key)', {
          to: toAddresses,
          subject,
          htmlLength: html.length,
        });
        return {
          success: true,
          messageId: `simulated_${Date.now()}`,
        };
      }

      // Send via Resend
      const result = await this.resend!.emails.send({
        from: `${this.fromName} <${this.fromEmail}>`,
        to: toAddresses,
        subject,
        html,
        text,
        replyTo: this.adminEmail,
      });

      if (result.error) {
        logger.error('Resend API error', {
          error: result.error.message,
        });
        return {
          success: false,
          error: result.error.message,
        };
      }

      logger.info('Email sent successfully', {
        messageId: result.data?.id,
        to: toAddresses,
        subject,
      });

      return {
        success: true,
        messageId: result.data?.id,
      };
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      logger.error('Failed to send email', {
        error: errorMessage,
        to,
        subject,
      });
      return {
        success: false,
        error: errorMessage,
      };
    }
  }

  /**
   * Send welcome email to new user
   */
  async sendWelcomeEmail(user: MailUser): Promise<SendEmailResult> {
    const userName = user.firstName || user.username;

    const html = templatesService.renderWelcomeEmail({
      userName,
      siteUrl: this.siteUrl,
      features: [
        'Finansal Hesaplama Araçları',
        'Kişisel Dashboard',
        'Hesap Geçmişi',
        'Güvenli Şifre Yönetimi',
      ],
      year: new Date().getFullYear(),
    });

    const text = templatesService.renderWelcomeEmailText({
      userName,
      siteUrl: this.siteUrl,
      features: [
        'Finansal Hesaplama Araçları',
        'Kişisel Dashboard',
        'Hesap Geçmişi',
        'Güvenli Şifre Yönetimi',
      ],
      year: new Date().getFullYear(),
    });

    return this.sendEmail(user.email, "FinancialCalcPro'ya Hoş Geldiniz!", html, text);
  }

  /**
   * Send password reset email
   */
  async sendPasswordResetEmail(
    user: MailUser,
    resetToken: string,
    expiresInMinutes: number = 15,
  ): Promise<SendEmailResult> {
    const userName = user.firstName || user.username;
    const resetUrl = `${this.siteUrl}/auth/reset-password?token=${resetToken}`;

    const html = templatesService.renderPasswordResetEmail({
      userName,
      resetUrl,
      expiresIn: expiresInMinutes,
      siteUrl: this.siteUrl,
      year: new Date().getFullYear(),
    });

    const text = templatesService.renderPasswordResetEmailText({
      userName,
      resetUrl,
      expiresIn: expiresInMinutes,
      siteUrl: this.siteUrl,
      year: new Date().getFullYear(),
    });

    return this.sendEmail(user.email, 'Şifre Sıfırlama Talebi', html, text);
  }

  /**
   * Send password changed notification email
   */
  async sendPasswordChangedEmail(user: MailUser): Promise<SendEmailResult> {
    const userName = user.firstName || user.username;
    const changedAt = new Date().toLocaleString('tr-TR');

    const html = templatesService.renderPasswordChangedEmail({
      userName,
      changedAt,
      siteUrl: this.siteUrl,
      securityTips: [
        'Güçlü ve benzersiz bir şifre kullanın',
        'Şifrenizi düzenli olarak değiştirin',
        'Aynı şifreyi farklı sitelerde kullanmayın',
        'Şüpheli e-postalara tıklamayın',
      ],
      year: new Date().getFullYear(),
    });

    const text = templatesService.renderPasswordChangedEmailText({
      userName,
      changedAt,
      siteUrl: this.siteUrl,
      securityTips: [
        'Güçlü ve benzersiz bir şifre kullanın',
        'Şifrenizi düzenli olarak değiştirin',
        'Aynı şifreyi farklı sitelerde kullanmayın',
        'Şüpheli e-postalara tıklamayın',
      ],
      year: new Date().getFullYear(),
    });

    return this.sendEmail(user.email, 'Şifreniz Değiştirildi', html, text);
  }

  /**
   * Send newsletter confirmation email
   */
  async sendNewsletterConfirmationEmail(
    subscriber: NewsletterSubscriber,
  ): Promise<SendEmailResult> {
    const confirmUrl = `${this.siteUrl}/newsletter/confirm?token=${subscriber.token}`;

    const html = templatesService.renderNewsletterConfirmEmail({
      subscriberName: subscriber.name,
      confirmUrl,
      benefits: [
        'Finansal ipuçları ve stratejiler',
        'Yeni hesaplama araçları duyuruları',
        'Özel teklifler ve indirimler',
        'Haftalık finansal özet',
      ],
      siteUrl: this.siteUrl,
      year: new Date().getFullYear(),
    });

    const text = templatesService.renderNewsletterConfirmEmailText({
      subscriberName: subscriber.name,
      confirmUrl,
      benefits: [
        'Finansal ipuçları ve stratejiler',
        'Yeni hesaplama araçları duyuruları',
        'Özel teklifler ve indirimler',
        'Haftalık finansal özet',
      ],
      siteUrl: this.siteUrl,
      year: new Date().getFullYear(),
    });

    return this.sendEmail(subscriber.email, 'Mail Bülteni Aboneliğini Onaylayın', html, text);
  }

  /**
   * Send newsletter welcome email (after confirmation)
   */
  async sendNewsletterWelcomeEmail(email: string, name?: string): Promise<SendEmailResult> {
    const userName = name || 'Değerli Abonemiz';

    const html = `
<!DOCTYPE html>
<html lang="tr">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Bülten Aboneliğiniz Aktif</title>
</head>
<body style="margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; background-color: #f4f4f4;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width: 600px; margin: 0 auto; padding: 20px;">
    <tr>
      <td style="background-color: #ffffff; border-radius: 8px; overflow: hidden; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
        <!-- Header -->
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
          <tr>
            <td style="background: linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%); padding: 30px; text-align: center;">
              <h1 style="color: #ffffff; margin: 0; font-size: 24px;">🎉 Aboneliğiniz Aktif!</h1>
            </td>
          </tr>
        </table>

        <!-- Content -->
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
          <tr>
            <td style="padding: 30px;">
              <p style="color: #374151; font-size: 16px; line-height: 1.6; margin: 0 0 20px 0;">
                Merhaba <strong>${userName}</strong>,
              </p>
              <p style="color: #374151; font-size: 16px; line-height: 1.6; margin: 0 0 20px 0;">
                Mail bülteni aboneliğiniz başarıyla onaylandı! Artık düzenli olarak en güncel finansal içeriklerimizi, hesaplama araçlarımızdaki yenilikleri ve özel tekliflerimizi size ileteceğiz.
              </p>
              
              <div style="background-color: #f3f4f6; border-radius: 8px; padding: 20px; margin: 20px 0;">
                <p style="color: #374151; font-size: 14px; line-height: 1.6; margin: 0 0 10px 0;">
                  <strong>Bültenimizden Bekleyebilecekleriniz:</strong>
                </p>
                <ul style="color: #374151; font-size: 14px; line-height: 1.8; margin: 0; padding-left: 20px;">
                  <li>Finansal planlama ve yatırım stratejileri</li>
                  <li>Yeni hesaplama araçları ve özellikler</li>
                  <li>Uzman finansal tavsiyeleri</li>
                  <li>Özel indirimler ve kampanyalar</li>
                </ul>
              </div>

              <p style="color: #374151; font-size: 16px; line-height: 1.6; margin: 0 0 20px 0;">
                Herhangi bir zamanda aboneliğinizi iptal etmek için e-postalarımızdaki bağlantıyı kullanabilirsiniz.
              </p>

              <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
                <tr>
                  <td style="text-align: center; padding: 10px 0;">
                    <a href="${this.siteUrl}" style="display: inline-block; background-color: #2563eb; color: #ffffff; padding: 14px 28px; text-decoration: none; border-radius: 6px; font-weight: 600; font-size: 16px;">
                      Sitemizi Ziyaret Edin
                    </a>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
        </table>

        <!-- Footer -->
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
          <tr>
            <td style="background-color: #f9fafb; padding: 20px; text-align: center; border-top: 1px solid #e5e7eb;">
              <p style="color: #6b7280; font-size: 12px; margin: 0 0 10px 0;">
                © ${new Date().getFullYear()} FinancialCalcPro. Tüm hakları saklıdır.
              </p>
              <p style="color: #6b7280; font-size: 12px; margin: 0;">
                <a href="${this.siteUrl}" style="color: #2563eb; text-decoration: none;">Web Sitemiz</a> | 
                <a href="${this.siteUrl}/privacy" style="color: #2563eb; text-decoration: none;">Gizlilik Politikası</a> | 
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

    const text = `
Bülten Aboneliğiniz Aktif!

Merhaba ${userName},

Mail bülteni aboneliğiniz başarıyla onaylandı! Artık düzenli olarak en güncel finansal içeriklerimizi, hesaplama araçlarımızdaki yenilikleri ve özel tekliflerimizi size ileteceğiz.

Bültenimizden Bekleyebilecekleriniz:
- Finansal planlama ve yatırım stratejileri
- Yeni hesaplama araçları ve özellikler
- Uzman finansal tavsiyeleri
- Özel indirimler ve kampanyalar

Herhangi bir zamanda aboneliğinizi iptal etmek için e-postalarımızdaki bağlantıyı kullanabilirsiniz.

Saygılarımızla,
FinancialCalcPro Ekibi

---
${new Date().getFullYear()} FinancialCalcPro. Tüm hakları saklıdır.
Sitemizi ziyaret edin: ${this.siteUrl}
    `.trim();

    return this.sendEmail(email, 'Mail Bülteni Aboneliğiniz Aktif!', html, text);
  }
}

export const mailService = new MailService();
