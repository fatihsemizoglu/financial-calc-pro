import { Response } from 'express';
import { z } from 'zod';
import { mailService } from '../services/mail.service.js';
import { templatesService } from '../services/templates.service.js';
import {
  authMiddleware,
  type AuthenticatedRequest,
} from '../../auth/middlewares/auth.middleware.js';
import { roleGuard } from '../../auth/middlewares/role.guard.js';
import { UserRole } from '../../../database/drizzle/schema/index.js';
import {
  sendWelcomeEmailSchema,
  sendPasswordResetEmailSchema,
  sendPasswordChangedEmailSchema,
  sendNewsletterConfirmSchema,
  testEmailSchema,
} from '../dto/mail.dto.js';

/**
 * Mail Controller
 */
export interface MailController {
  testEmail: (req: AuthenticatedRequest, res: Response) => Promise<void>;
  sendWelcomeEmail: (req: AuthenticatedRequest, res: Response) => Promise<void>;
  sendPasswordResetEmail: (req: AuthenticatedRequest, res: Response) => Promise<void>;
  sendPasswordChangedEmail: (req: AuthenticatedRequest, res: Response) => Promise<void>;
  sendNewsletterConfirm: (req: AuthenticatedRequest, res: Response) => Promise<void>;
  previewWelcomeTemplate: (req: AuthenticatedRequest, res: Response) => Promise<void>;
  previewPasswordResetTemplate: (req: AuthenticatedRequest, res: Response) => Promise<void>;
  previewPasswordChangedTemplate: (req: AuthenticatedRequest, res: Response) => Promise<void>;
  previewNewsletterConfirmTemplate: (req: AuthenticatedRequest, res: Response) => Promise<void>;
}

export class MailControllerImpl implements MailController {
  /**
   * POST /mail/test
   * Test email sending (admin only)
   */
  async testEmail(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const validated = testEmailSchema.safeParse(req.body);

      if (!validated.success) {
        res.status(400).json({
          error: 'Validation failed',
          details: validated.error.errors,
        });
        return;
      }

      const { to, subject } = validated.data;

      const result = await mailService.sendEmail(
        to,
        subject,
        '<h1>Test Email</h1><p>This is a test email from FinancialCalcPro</p>',
        'This is a test email from FinancialCalcPro',
      );

      if (result.success) {
        res.status(200).json({
          success: true,
          messageId: result.messageId,
          message: 'Test email sent successfully',
        });
      } else {
        res.status(500).json({
          success: false,
          error: result.error,
        });
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to send test email';
      res.status(500).json({ error: message });
    }
  }

  /**
   * POST /mail/welcome
   * Send welcome email (admin only)
   */
  async sendWelcomeEmail(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const validated = sendWelcomeEmailSchema.safeParse(req.body);

      if (!validated.success) {
        res.status(400).json({
          error: 'Validation failed',
          details: validated.error.errors,
        });
        return;
      }

      const { email, username, firstName } = validated.data;

      const result = await mailService.sendWelcomeEmail({
        id: 0,
        email,
        username,
        firstName,
      });

      if (result.success) {
        res.status(200).json({
          success: true,
          messageId: result.messageId,
          message: 'Welcome email sent successfully',
        });
      } else {
        res.status(500).json({
          success: false,
          error: result.error,
        });
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to send welcome email';
      res.status(500).json({ error: message });
    }
  }

  /**
   * POST /mail/password-reset
   * Send password reset email (admin only)
   */
  async sendPasswordResetEmail(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const validated = sendPasswordResetEmailSchema.safeParse(req.body);

      if (!validated.success) {
        res.status(400).json({
          error: 'Validation failed',
          details: validated.error.errors,
        });
        return;
      }

      const { email, resetToken } = validated.data;

      const result = await mailService.sendPasswordResetEmail(
        {
          id: 0,
          email,
          username: 'User',
        },
        resetToken,
      );

      if (result.success) {
        res.status(200).json({
          success: true,
          messageId: result.messageId,
          message: 'Password reset email sent successfully',
        });
      } else {
        res.status(500).json({
          success: false,
          error: result.error,
        });
      }
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Failed to send password reset email';
      res.status(500).json({ error: message });
    }
  }

  /**
   * POST /mail/password-changed
   * Send password changed notification email (admin only)
   */
  async sendPasswordChangedEmail(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const validated = sendPasswordChangedEmailSchema.safeParse(req.body);

      if (!validated.success) {
        res.status(400).json({
          error: 'Validation failed',
          details: validated.error.errors,
        });
        return;
      }

      const { email, username } = validated.data;

      const result = await mailService.sendPasswordChangedEmail({
        id: 0,
        email,
        username,
      });

      if (result.success) {
        res.status(200).json({
          success: true,
          messageId: result.messageId,
          message: 'Password changed notification email sent successfully',
        });
      } else {
        res.status(500).json({
          success: false,
          error: result.error,
        });
      }
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Failed to send password changed email';
      res.status(500).json({ error: message });
    }
  }

  /**
   * POST /mail/newsletter-confirm
   * Send newsletter confirmation email (admin only)
   */
  async sendNewsletterConfirm(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const validated = sendNewsletterConfirmSchema.safeParse(req.body);

      if (!validated.success) {
        res.status(400).json({
          error: 'Validation failed',
          details: validated.error.errors,
        });
        return;
      }

      const { email, name, confirmToken } = validated.data;

      const result = await mailService.sendNewsletterConfirmationEmail({
        email,
        name,
        token: confirmToken,
      });

      if (result.success) {
        res.status(200).json({
          success: true,
          messageId: result.messageId,
          message: 'Newsletter confirmation email sent successfully',
        });
      } else {
        res.status(500).json({
          success: false,
          error: result.error,
        });
      }
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Failed to send newsletter confirmation email';
      res.status(500).json({ error: message });
    }
  }

  /**
   * GET /mail/templates/welcome
   * Preview welcome email template (admin only)
   */
  async previewWelcomeTemplate(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const siteUrl = process.env.SITE_URL || 'https://financialcalcpro.vercel.app';
      const html = templatesService.renderWelcomeEmail({
        userName: (req.query.name as string) || 'Test Kullanıcı',
        siteUrl,
        features: [
          'Finansal Hesaplama Araçları',
          'Kişisel Dashboard',
          'Hesap Geçmişi',
          'Güvenli Şifre Yönetimi',
        ],
        year: new Date().getFullYear(),
      });

      res.setHeader('Content-Type', 'text/html');
      res.status(200).send(html);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to render template';
      res.status(500).json({ error: message });
    }
  }

  /**
   * GET /mail/templates/password-reset
   * Preview password reset email template (admin only)
   */
  async previewPasswordResetTemplate(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const siteUrl = process.env.SITE_URL || 'https://financialcalcpro.vercel.app';
      const resetToken = (req.query.token as string) || 'test-reset-token';

      const html = templatesService.renderPasswordResetEmail({
        userName: (req.query.name as string) || 'Test Kullanıcı',
        resetUrl: `${siteUrl}/auth/reset-password?token=${resetToken}`,
        expiresIn: 15,
        siteUrl,
        year: new Date().getFullYear(),
      });

      res.setHeader('Content-Type', 'text/html');
      res.status(200).send(html);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to render template';
      res.status(500).json({ error: message });
    }
  }

  /**
   * GET /mail/templates/password-changed
   * Preview password changed email template (admin only)
   */
  async previewPasswordChangedTemplate(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const siteUrl = process.env.SITE_URL || 'https://financialcalcpro.vercel.app';

      const html = templatesService.renderPasswordChangedEmail({
        userName: (req.query.name as string) || 'Test Kullanıcı',
        changedAt: new Date().toLocaleString('tr-TR'),
        siteUrl,
        securityTips: [
          'Güçlü ve benzersiz bir şifre kullanın',
          'Şifrenizi düzenli olarak değiştirin',
          'Aynı şifreyi farklı sitelerde kullanmayın',
          'Şüpheli e-postalara tıklamayın',
        ],
        year: new Date().getFullYear(),
      });

      res.setHeader('Content-Type', 'text/html');
      res.status(200).send(html);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to render template';
      res.status(500).json({ error: message });
    }
  }

  /**
   * GET /mail/templates/newsletter-confirm
   * Preview newsletter confirmation email template (admin only)
   */
  async previewNewsletterConfirmTemplate(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const siteUrl = process.env.SITE_URL || 'https://financialcalcpro.vercel.app';
      const confirmToken = (req.query.token as string) || 'test-confirm-token';

      const html = templatesService.renderNewsletterConfirmEmail({
        subscriberName: (req.query.name as string) || 'Test Abone',
        confirmUrl: `${siteUrl}/newsletter/confirm?token=${confirmToken}`,
        benefits: [
          'Finansal ipuçları ve stratejiler',
          'Yeni hesaplama araçları duyuruları',
          'Özel teklifler ve indirimler',
          'Haftalık finansal özet',
        ],
        siteUrl,
        year: new Date().getFullYear(),
      });

      res.setHeader('Content-Type', 'text/html');
      res.status(200).send(html);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to render template';
      res.status(500).json({ error: message });
    }
  }
}

export const mailController = new MailControllerImpl();

// Route handler functions
export const testEmailHandler = mailController.testEmail.bind(mailController);
export const sendWelcomeEmailHandler = mailController.sendWelcomeEmail.bind(mailController);
export const sendPasswordResetEmailHandler =
  mailController.sendPasswordResetEmail.bind(mailController);
export const sendPasswordChangedEmailHandler =
  mailController.sendPasswordChangedEmail.bind(mailController);
export const sendNewsletterConfirmHandler =
  mailController.sendNewsletterConfirm.bind(mailController);
export const previewWelcomeTemplateHandler =
  mailController.previewWelcomeTemplate.bind(mailController);
export const previewPasswordResetTemplateHandler =
  mailController.previewPasswordResetTemplate.bind(mailController);
export const previewPasswordChangedTemplateHandler =
  mailController.previewPasswordChangedTemplate.bind(mailController);
export const previewNewsletterConfirmTemplateHandler =
  mailController.previewNewsletterConfirmTemplate.bind(mailController);

export default mailController;
