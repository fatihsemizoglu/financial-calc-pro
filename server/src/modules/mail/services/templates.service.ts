import fs from 'fs';
import path from 'path';
import handlebars from 'handlebars';
import { logger } from '../../shared/utils/logger.js';
import type {
  WelcomeTemplateVars,
  PasswordResetTemplateVars,
  PasswordChangedTemplateVars,
  NewsletterConfirmTemplateVars,
} from '../types/mail.types.js';

/**
 * Template Service - Handlebars template management
 */
export class TemplatesService {
  private templatesPath: string;
  private compiledTemplates: Map<string, handlebars.TemplateDelegate> = new Map();

  constructor() {
    this.templatesPath = path.join(process.cwd(), 'server/src/modules/mail/templates');
  }

  /**
   * Register a partial template
   */
  private registerPartial(name: string, source: string): void {
    try {
      const template = handlebars.compile(source);
      handlebars.registerPartial(name, template);
      logger.debug(`Registered partial: ${name}`);
    } catch (error) {
      logger.error(`Failed to register partial ${name}:`, { error });
    }
  }

  /**
   * Load and register all partials
   */
  private loadPartials(): void {
    const partialsDir = path.join(this.templatesPath, 'partials');

    if (!fs.existsSync(partialsDir)) {
      logger.warn('Partials directory not found, skipping partial registration');
      return;
    }

    const files = fs.readdirSync(partialsDir).filter((f) => f.endsWith('.hbs'));

    for (const file of files) {
      const name = file.replace('.hbs', '');
      const filePath = path.join(partialsDir, file);
      const source = fs.readFileSync(filePath, 'utf-8');
      this.registerPartial(name, source);
    }
  }

  /**
   * Load template from file
   */
  private loadTemplate(templateName: string): string {
    const templatePath = path.join(this.templatesPath, `${templateName}.hbs`);

    if (!fs.existsSync(templatePath)) {
      throw new Error(`Template not found: ${templateName}`);
    }

    return fs.readFileSync(templatePath, 'utf-8');
  }

  /**
   * Compile template
   */
  private compileTemplate<T>(templateName: string, variables: T): string {
    let compiled = this.compiledTemplates.get(templateName);

    if (!compiled) {
      const source = this.loadTemplate(templateName);
      compiled = handlebars.compile(source, {
        noEscape: false, // Allow HTML in templates
      });
      this.compiledTemplates.set(templateName, compiled);
    }

    return compiled(variables);
  }

  /**
   * Initialize templates service
   */
  initialize(): void {
    this.loadPartials();
    logger.info('Templates service initialized');
  }

  /**
   * Render welcome email template
   */
  renderWelcomeEmail(vars: WelcomeTemplateVars): string {
    return this.compileTemplate('welcome', vars);
  }

  /**
   * Render password reset email template
   */
  renderPasswordResetEmail(vars: PasswordResetTemplateVars): string {
    return this.compileTemplate('password-reset', vars);
  }

  /**
   * Render password changed email template
   */
  renderPasswordChangedEmail(vars: PasswordChangedTemplateVars): string {
    return this.compileTemplate('password-changed', vars);
  }

  /**
   * Render newsletter confirmation email template
   */
  renderNewsletterConfirmEmail(vars: NewsletterConfirmTemplateVars): string {
    return this.compileTemplate('newsletter-confirm', vars);
  }

  /**
   * Get plain text version of welcome email
   */
  renderWelcomeEmailText(vars: WelcomeTemplateVars): string {
    return `
FinancialCalcPro'ya Hoş Geldiniz!

Merhaba ${vars.userName},

FinancialCalcPro ailesine katıldığınız için teşekkür ederiz! Artık tüm finansal hesaplama araçlarımıza erişebilirsiniz.

Öne Çıkan Özellikler:
${vars.features.map((f) => `- ${f}`).join('\n')}

Hesabınızı oluşturduğunuza göre, hemen kullanmaya başlayabilirsiniz. Herhangi bir sorunuz olursa, destek ekibimiz size yardımcı olmaktan mutluluk duyacaktır.

Saygılarımızla,
FinancialCalcPro Ekibi

---
${vars.year} FinancialCalcPro. Tüm hakları saklıdır.
Sitemizi ziyaret edin: ${vars.siteUrl}
    `.trim();
  }

  /**
   * Get plain text version of password reset email
   */
  renderPasswordResetEmailText(vars: PasswordResetTemplateVars): string {
    return `
Şifre Sıfırlama Talebi

Merhaba ${vars.userName},

Şifrenizi sıfırlamak için bir talepte bulundunuz. Aşağıdaki bağlantıyı kullanarak yeni şifrenizi oluşturabilirsiniz:

${vars.resetUrl}

Bu bağlantı ${vars.expiresIn} dakika geçerliliklidir.

Güvenlik Uyarısı:
- Bu talebi siz yapmadıysanız, bu e-postayı dikkate almayabilirsiniz.
- Şifrenizi kimseyle paylaşmayın.
- Şüpheli bir aktivite fark ederseniz, bizimle iletişime geçin.

Saygılarımızla,
FinancialCalcPro Ekibi

---
${vars.year} FinancialCalcPro. Tüm hakları saklıdır.
Sitemizi ziyaret edin: ${vars.siteUrl}
    `.trim();
  }

  /**
   * Get plain text version of password changed email
   */
  renderPasswordChangedEmailText(vars: PasswordChangedTemplateVars): string {
    return `
Şifreniz Değiştirildi

Merhaba ${vars.userName},

Hesabınızın şifresi ${vars.changedAt} tarihinde değiştirildi.

Güvenlik Önerileri:
${vars.securityTips.map((tip) => `- ${tip}`).join('\n')}

Bu değişikliği siz yapmadıysanız, hemen şifrenizi sıfırlayın ve bizimle iletişime geçin.

Saygılarımızla,
FinancialCalcPro Ekibi

---
${vars.year} FinancialCalcPro. Tüm hakları saklıdır.
Sitemizi ziyaret edin: ${vars.siteUrl}
    `.trim();
  }

  /**
   * Get plain text version of newsletter confirmation email
   */
  renderNewsletterConfirmEmailText(vars: NewsletterConfirmTemplateVars): string {
    return `
Mail Bülteni Aboneliğini Onaylayın

Merhaba ${vars.subscriberName || 'Abone'},

Mail bültenimize abone olduğunuz için teşekkürler! Aboneliğinizi tamamlamak için aşağıdaki bağlantıyı tıklayın:

${vars.confirmUrl}

Bülten Avantajları:
${vars.benefits.map((b) => `- ${b}`).join('\n')}

Saygılarımızla,
FinancialCalcPro Ekibi

---
${vars.year} FinancialCalcPro. Tüm hakları saklıdır.
Sitemizi ziyaret edin: ${vars.siteUrl}
    `.trim();
  }
}

export const templatesService = new TemplatesService();
