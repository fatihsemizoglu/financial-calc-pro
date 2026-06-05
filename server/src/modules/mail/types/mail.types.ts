// Mail Module Types
// ============================================

/**
 * Email address interface
 */
export interface EmailAddress {
  email: string;
  name?: string;
}

/**
 * Email content interface
 */
export interface EmailContent {
  to: EmailAddress | EmailAddress[];
  subject: string;
  html: string;
  text?: string;
  replyTo?: EmailAddress;
}

/**
 * User type for email templates
 */
export interface MailUser {
  id: number;
  email: string;
  username: string;
  firstName?: string;
  lastName?: string;
}

/**
 * Newsletter subscriber type
 */
export interface NewsletterSubscriber {
  id?: number;
  email: string;
  name?: string;
  token: string;
  subscribedAt?: Date;
  confirmedAt?: Date;
  isActive?: boolean;
}

/**
 * Password reset data
 */
export interface PasswordResetData {
  user: MailUser;
  resetToken: string;
  expiresIn: number; // minutes
}

/**
 * Email template variables
 */
export interface WelcomeTemplateVars {
  userName: string;
  siteUrl: string;
  features: string[];
  year: number;
}

export interface PasswordResetTemplateVars {
  userName: string;
  resetUrl: string;
  expiresIn: number;
  siteUrl: string;
  year: number;
}

export interface PasswordChangedTemplateVars {
  userName: string;
  changedAt: string;
  siteUrl: string;
  securityTips: string[];
  year: number;
}

export interface NewsletterConfirmTemplateVars {
  subscriberName?: string;
  confirmUrl: string;
  benefits: string[];
  siteUrl: string;
  year: number;
}

/**
 * Resend API response
 */
export interface ResendResponse {
  id?: string;
  object: 'email';
  to: string[];
  from: string;
  created_at: string;
}

/**
 * Send email result
 */
export interface SendEmailResult {
  success: boolean;
  messageId?: string;
  error?: string;
}
