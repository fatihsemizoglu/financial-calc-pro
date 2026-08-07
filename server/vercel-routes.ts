import { type Express } from 'express';
import { storageReady } from './storage';
import { registerHealthRoutes } from './routes/health.js';
import { registerSitemapRoute } from './sitemap.js';
import { setupSwagger } from './lib/swagger.js';
import { registerCategoryRoutes } from './routes/categories.js';
import { registerCalculationRoutes } from './routes/calculations.js';
import { registerBlogRoutes } from './routes/blog.js';
import { registerCommentRoutes } from './routes/comments.js';
import { registerAuthRoutes } from './routes/auth.js';
import { registerFeedbackRoutes } from './routes/feedback.js';
import { registerNewsletterRoutes } from './routes/newsletter.js';
import { registerMediaRoutes } from './routes/media.js';
import { registerAdminRoutes } from './routes/admin.js';
import { registerNotificationRoutes } from './routes/notifications.js';
import { registerCalculationResultsRoutes } from './routes/calculation-results.js';
import { registerResmiGazeteRoutes } from './routes/resmi-gazete.js';
import { registerTcmbEvdsRoutes } from './routes/tcmb-evds.js';
import { registerPublicRoutes } from './routes/public.js';
import { registerLegalUpdateRoutes } from './routes/legal-updates.js';
import { registerTuikRoutes } from './routes/tuik.js';
import { registerSearchRoutes } from './routes/search.js';

export async function registerApiRoutes(app: Express): Promise<void> {
  await storageReady;

  registerHealthRoutes(app);
  registerSitemapRoute(app);
  setupSwagger(app);

  registerCategoryRoutes(app);
  registerCalculationRoutes(app);
  registerBlogRoutes(app);
  registerCommentRoutes(app);
  registerAuthRoutes(app);
  registerFeedbackRoutes(app);
  registerNewsletterRoutes(app);
  registerMediaRoutes(app);
  registerNotificationRoutes(app);
  registerCalculationResultsRoutes(app);
  registerResmiGazeteRoutes(app);
  registerTcmbEvdsRoutes(app);
  registerPublicRoutes(app);
  registerLegalUpdateRoutes(app);
  registerTuikRoutes(app);
  registerSearchRoutes(app);

  // Admin routes (with auth)
  const { requireAuth, requireRole } = await import('./lib/authMiddleware.js');
  app.use('/api/admin', requireAuth, requireRole('admin'));
  registerAdminRoutes(app);
}
