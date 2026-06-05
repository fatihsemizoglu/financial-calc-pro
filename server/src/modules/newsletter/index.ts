// Newsletter Module Exports
// =========================

export { newsletterService } from './services/newsletter.service.js';
export { newsletterRepository } from './repositories/newsletter.repository.js';
export {
  newsletterController,
  NewsletterControllerImpl,
  subscribeHandler,
  confirmHandler,
  unsubscribeHandler,
  statsHandler,
  campaignHandler,
} from './controllers/newsletter.controller.js';

export type { NewsletterSubscriber, NewsletterStats } from './types/newsletter.types.js';
