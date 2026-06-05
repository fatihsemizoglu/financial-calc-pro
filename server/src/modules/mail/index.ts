// Mail Module Index
// ============================================

// Types
export * from './types/mail.types.js';

// DTOs
export * from './dto/mail.dto.js';

// Services
export { mailService, MailService } from './services/mail.service.js';
export { templatesService, TemplatesService } from './services/templates.service.js';

// Controller
export {
  mailController,
  MailController,
  MailControllerImpl,
} from './controllers/mail.controller.js';

// Route handlers
export {
  testEmailHandler,
  sendWelcomeEmailHandler,
  sendPasswordResetEmailHandler,
  sendPasswordChangedEmailHandler,
  sendNewsletterConfirmHandler,
  previewWelcomeTemplateHandler,
  previewPasswordResetTemplateHandler,
  previewPasswordChangedTemplateHandler,
  previewNewsletterConfirmTemplateHandler,
} from './controllers/mail.controller.js';
