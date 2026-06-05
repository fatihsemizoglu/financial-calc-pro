// ============================================================================
// Mail Service
// Resend.com integration for transactional emails
// ============================================================================

import { Resend } from 'resend';
import { config } from '../../config/index.js';
import { logger } from '../../shared/logger.js';

// Initialize Resend
const resend = new Resend(config.email.apiKey);

// Types
export interface EmailOptions {
  to: string | string[];
  subject: string;
  html: string;
  text?: string;
  replyTo?: string;
  cc?: string | string[];
  bcc?: string | string[];
  attachments?: Array<{
    filename: string;
    content: Buffer | string;
    path?: string;
  }>;
}

export interface EmailTemplate {
  subject: string;
  html: string;
  text: string;
}

// Email Templates
export const emailTemplates = {
  // Welcome Email
  welcome: (data: { username: string; email: string }): EmailTemplate => ({
    subject: "FinancialCalcPro'e Hoş Geldiniz! 🎉",
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
      </head>
      <body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
        <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px; text-align: center; border-radius: 10px 10px 0 0;">
          <h1 style="color: white; margin: 0;">FinancialCalcPro</h1>
          <p style="color: rgba(255,255,255,0.9); margin: 10px 0 0;">Finansal Hesaplama Platformu</p>
        </div>
        <div style="background: #f8f9fa; padding: 30px; border-radius: 0 0 10px 10px;">
          <h2>Merhaba ${data.username}!</h2>
          <p>FinancialCalcPro ailesine katıldığınız için teşekkür ederiz. Artık tüm finansal hesaplama araçlarına erişiminiz var.</p>
          <div style="background: #fff; padding: 20px; border-radius: 8px; border-left: 4px solid #667eea; margin: 20px 0;">
            <p style="margin: 0; color: #666;">Hesap bilgileriniz:</p>
            <p style="margin: 5px 0 0; font-weight: bold;">E-posta: ${data.email}</p>
          </div>
          <p>Hesaplama araçlarımızı keşfetmek için <a href="${config.email.frontendUrl}" style="color: #667eea;">web sitemizi</a> ziyaret edebilirsiniz.</p>
          <hr style="border: none; border-top: 1px solid #eee; margin: 20px 0;">
          <p style="color: #888; font-size: 12px;">Bu e-posta otomatik olarak gönderilmiştir. Lütfen yanıtlamayın.</p>
        </div>
      </body>
      </html>
    `,
    text: `Merhaba ${data.username}!\n\nFinancialCalcPro'e hoş geldiniz!\n\nHesap bilgileriniz:\nE-posta: ${data.email}\n\nHesaplama araçlarımızı keşfetmek için ${config.email.frontendUrl} adresini ziyaret edebilirsiniz.`,
  }),

  // Password Reset Email
  passwordReset: (data: {
    username: string;
    resetUrl: string;
    expiresIn: string;
  }): EmailTemplate => ({
    subject: 'Şifre Sıfırlama Talebi 🔐',
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
      </head>
      <body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
        <div style="background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%); padding: 30px; text-align: center; border-radius: 10px 10px 0 0;">
          <h1 style="color: white; margin: 0;">Şifre Sıfırlama</h1>
        </div>
        <div style="background: #f8f9fa; padding: 30px; border-radius: 0 0 10px 10px;">
          <h2>Merhaba ${data.username}!</h2>
          <p>Şifrenizi sıfırlamak için bir talep aldık. Aşağıdaki bağlantıya tıklayarak yeni şifrenizi belirleyebilirsiniz.</p>
          <div style="text-align: center; margin: 30px 0;">
            <a href="${data.resetUrl}" style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 15px 30px; text-decoration: none; border-radius: 8px; display: inline-block; font-weight: bold;">Şifremi Sıfırla</a>
          </div>
          <p style="color: #666; font-size: 14px;">Bu bağlantı <strong>${data.expiresIn}</strong> süre geçerlidir.</p>
          <p style="color: #dc3545; font-size: 14px;">Bu talebi siz yapmadıysanız, bu e-postayı görmezden gelebilirsiniz.</p>
          <hr style="border: none; border-top: 1px solid #eee; margin: 20px 0;">
          <p style="color: #888; font-size: 12px;">Bu e-posta otomatik olarak gönderilmiştir.</p>
        </div>
      </body>
      </html>
    `,
    text: `Merhaba ${data.username}!\n\nŞifrenizi sıfırlamak için bir talep aldınız.\n\nŞifrenizi sıfırlamak için: ${data.resetUrl}\n\nBu bağlantı ${data.expiresIn} süre geçerlidir.\n\nBu talebi siz yapmadıysanız, bu e-postayı görmezden gelebilirsiniz.`,
  }),

  // Password Changed Notification
  passwordChanged: (data: {
    username: string;
    email: string;
    time: string;
    ip: string;
  }): EmailTemplate => ({
    subject: 'Şifreniz Değiştirildi ✅',
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
      </head>
      <body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
        <div style="background: linear-gradient(135deg, #11998e 0%, #38ef7d 100%); padding: 30px; text-align: center; border-radius: 10px 10px 0 0;">
          <h1 style="color: white; margin: 0;">Güvenlik Bildirimi</h1>
        </div>
        <div style="background: #f8f9fa; padding: 30px; border-radius: 0 0 10px 10px;">
          <h2>Merhaba ${data.username}!</h2>
          <p>Hesabınızın şifresi başarıyla değiştirildi.</p>
          <div style="background: #fff; padding: 20px; border-radius: 8px; margin: 20px 0;">
            <p style="margin: 5px 0;"><strong>Zaman:</strong> ${data.time}</p>
            <p style="margin: 5px 0;"><strong>IP Adresi:</strong> ${data.ip}</p>
          </div>
          <p style="color: #dc3545; font-size: 14px;">Bu değişikliği siz yapmadıysanız, hemen destek ekibimizle iletişime geçin.</p>
        </div>
      </body>
      </html>
    `,
    text: `Merhaba ${data.username}!\n\nHesabınızın şifresi başarıyla değiştirildi.\n\nZaman: ${data.time}\nIP Adresi: ${data.ip}\n\nBu değişikliği siz yapmadıysanız, hemen destek ekibimizle iletişime geçin.`,
  }),

  // Newsletter Confirmation
  newsletterConfirmation: (data: { email: string; confirmUrl: string }): EmailTemplate => ({
    subject: 'Bülten Aboneliğini Onaylayın 📧',
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
      </head>
      <body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
        <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px; text-align: center; border-radius: 10px 10px 0 0;">
          <h1 style="color: white; margin: 0;">📬 Bülten Aboneliği</h1>
        </div>
        <div style="background: #f8f9fa; padding: 30px; border-radius: 0 0 10px 10px;">
          <p>FinansalCalcPro bültenine abone olmak için son adımı tamamlayın.</p>
          <div style="text-align: center; margin: 30px 0;">
            <a href="${data.confirmUrl}" style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 15px 30px; text-decoration: none; border-radius: 8px; display: inline-block; font-weight: bold;">Aboneliği Onayla</a>
          </div>
          <p style="color: #888; font-size: 12px;">Bu bağlantı 24 saat geçerlidir.</p>
        </div>
      </body>
      </html>
    `,
    text: `FinancialCalcPro bültenine abone olmak için son adımı tamamlayın.\n\nAboneliği onaylamak için: ${data.confirmUrl}\n\nBu bağlantı 24 saat geçerlidir.`,
  }),

  // Admin Notification Template
  adminNotification: (data: {
    type: string;
    title: string;
    message: string;
    details?: Record<string, unknown>;
  }): EmailTemplate => ({
    subject: `[Admin Bildirimi] ${data.title}`,
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
      </head>
      <body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
        <div style="background: linear-gradient(135deg, #ff6b6b 0%, #feca57 100%); padding: 30px; text-align: center; border-radius: 10px 10px 0 0;">
          <h1 style="color: white; margin: 0;">⚠️ Admin Bildirimi</h1>
          <p style="color: rgba(255,255,255,0.9); margin: 10px 0 0;">${data.type}</p>
        </div>
        <div style="background: #f8f9fa; padding: 30px; border-radius: 0 0 10px 10px;">
          <h2>${data.title}</h2>
          <p>${data.message}</p>
          ${
            data.details
              ? `
          <div style="background: #fff; padding: 20px; border-radius: 8px; margin: 20px 0; font-family: monospace; font-size: 12px;">
            <pre style="margin: 0; white-space: pre-wrap;">${JSON.stringify(data.details, null, 2)}</pre>
          </div>
          `
              : ''
          }
          <p style="color: #888; font-size: 12px;">Otomatik bildirim - FinancialCalcPro</p>
        </div>
      </body>
      </html>
    `,
    text: `[Admin Bildirimi] ${data.type}\n\n${data.title}\n\n${data.message}\n${data.details ? JSON.stringify(data.details, null, 2) : ''}`,
  }),
};

// Send email function
export async function sendEmail(
  options: EmailOptions,
): Promise<{ success: boolean; error?: string }> {
  try {
    const response = await resend.emails.send({
      from: `${config.email.fromName} <${config.email.fromEmail}>`,
      to: Array.isArray(options.to) ? options.to : [options.to],
      subject: options.subject,
      html: options.html,
      text: options.text,
      replyTo: options.replyTo,
      cc: options.cc ? (Array.isArray(options.cc) ? options.cc.join(',') : options.cc) : undefined,
      bcc: options.bcc
        ? Array.isArray(options.bcc)
          ? options.bcc.join(',')
          : options.bcc
        : undefined,
    });

    if (response.error) {
      logger.error('Failed to send email', { error: response.error, to: options.to });
      return { success: false, error: response.error.message };
    }

    logger.info('Email sent successfully', { messageId: response.data?.id, to: options.to });
    return { success: true };
  } catch (error) {
    logger.error('Email send error', { error, to: options.to });
    return { success: false, error: String(error) };
  }
}

// Send welcome email
export async function sendWelcomeEmail(username: string, email: string): Promise<void> {
  const template = emailTemplates.welcome({ username, email });
  await sendEmail({ to: email, ...template });
}

// Send password reset email
export async function sendPasswordResetEmail(
  username: string,
  email: string,
  resetToken: string,
): Promise<void> {
  const resetUrl = `${config.email.frontendUrl}/reset-password?token=${resetToken}`;
  const template = emailTemplates.passwordReset({
    username,
    resetUrl,
    expiresIn: '1 saat',
  });
  await sendEmail({ to: email, ...template });
}

// Send password changed notification
export async function sendPasswordChangedNotification(
  username: string,
  email: string,
): Promise<void> {
  const template = emailTemplates.passwordChanged({
    username,
    email,
    time: new Date().toLocaleString('tr-TR'),
    ip: 'Unknown', // IP will be captured from request
  });
  await sendEmail({ to: email, ...template });
}

// Send newsletter confirmation
export async function sendNewsletterConfirmation(email: string, token: string): Promise<void> {
  const confirmUrl = `${config.email.frontendUrl}/newsletter/confirm?token=${token}`;
  const template = emailTemplates.newsletterConfirmation({ email, confirmUrl });
  await sendEmail({ to: email, ...template });
}

// Send admin notification
export async function sendAdminNotification(
  type: string,
  title: string,
  message: string,
  details?: Record<string, unknown>,
): Promise<void> {
  const template = emailTemplates.adminNotification({ type, title, message, details });
  await sendEmail({ to: config.email.adminEmail, ...template });
}

export const mailService = {
  sendEmail,
  sendWelcomeEmail,
  sendPasswordResetEmail,
  sendPasswordChangedNotification,
  sendNewsletterConfirmation,
  sendAdminNotification,
  templates: emailTemplates,
};

export default mailService;
