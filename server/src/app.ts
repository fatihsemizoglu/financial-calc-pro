import express, { Express, Request, Response, NextFunction } from 'express';
import cookieParser from 'cookie-parser';
import path from 'path';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import config from './config/index.js';
import { logger } from './shared/utils/logger.js';
import { authController, authMiddleware } from './modules/auth/controllers/auth.controller.js';
import { roleGuard } from './modules/auth/middlewares/role.guard.js';
import { UserRole } from './database/drizzle/schema/index.js';
import { mailController } from './modules/mail/controllers/mail.controller.js';
import { mailService } from './modules/mail/services/mail.service.js';
import { templatesService } from './modules/mail/services/templates.service.js';
import {
  googleAuth,
  googleCallback,
  githubAuth,
  githubCallback,
  getConnectedAccounts,
  disconnectSocialAccount,
} from './modules/social-auth/controllers/social-auth.controller.js';

// Initialize mail service
mailService.initialize();
templatesService.initialize();
logger.info('Mail module initialized');

// Static files for uploads
express.static(path.join(process.cwd(), 'uploads'));

// Create Express app
export const app: Express = express();

// Security: Helmet for HTTP headers
app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        styleSrc: [
          "'self'",
          "'unsafe-inline'",
          'https://fonts.googleapis.com',
          'https://cdn.jsdelivr.net',
        ],
        fontSrc: ["'self'", 'https://fonts.gstatic.com', 'data:'],
        imgSrc: ["'self'", 'data:', 'https:'],
        scriptSrc: ["'self'"],
        connectSrc: ["'self'", 'https://financialcalcpro.vercel.app'],
      },
    },
    crossOriginEmbedderPolicy: false,
  }),
);

// Rate Limiting: General API
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 1000, // Limit each IP to 1000 requests per windowMs
  message: { error: 'Too many requests, please try again later.' },
  standardHeaders: true,
  legacyHeaders: false,
});

// Rate Limiting: Auth endpoints (stricter)
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 20, // Limit each IP to 20 login attempts per windowMs
  message: { error: 'Too many login attempts, please try again after 15 minutes.' },
  standardHeaders: true,
  legacyHeaders: false,
});

// Rate Limiting: Admin panel (stricter)
const adminLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 50, // Limit each IP to 50 admin requests per windowMs
  message: { error: 'Admin panel rate limit exceeded.' },
  standardHeaders: true,
  legacyHeaders: false,
});

// Apply rate limiters to all routes
app.use('/api', apiLimiter);
app.use('/auth/login', authLimiter);
app.use('/auth/register', authLimiter);

// Middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(cookieParser());

// Request logging
app.use((req: Request, _res: Response, next: NextFunction) => {
  logger.info(`${req.method} ${req.url}`, {
    ip: req.ip,
    userAgent: req.get('user-agent'),
  });
  next();
});

// Health check endpoint
app.get('/health', (_req: Request, res: Response) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Auth routes
const authRouter = express.Router();

authRouter.post('/login', authController.login.bind(authController));
authRouter.post('/register', authController.register.bind(authController));
authRouter.post('/refresh', authController.refresh.bind(authController));
authRouter.post('/logout', authMiddleware, authController.logout.bind(authController));
authRouter.get('/me', authMiddleware, authController.me.bind(authController));

app.use('/auth', authRouter);

// Social Auth routes
const socialAuthRouter = express.Router();

socialAuthRouter.get('/google', googleAuth);
socialAuthRouter.get('/google/callback', googleCallback);
socialAuthRouter.get('/github', githubAuth);
socialAuthRouter.get('/github/callback', githubCallback);
socialAuthRouter.get('/social/accounts', authMiddleware, getConnectedAccounts);
socialAuthRouter.post('/social/disconnect/:provider', authMiddleware, disconnectSocialAccount);

app.use('/', socialAuthRouter);

// Protected route example (admin only) - DISABLED since routes are in routes.ts
// The adminRouter was blocking all /api routes including public ones like /api/feedback
// const adminRouter = express.Router();
// adminRouter.use(authMiddleware);
// adminRouter.use(roleGuard(UserRole.ADMIN));
// adminRouter.get('/admin-only', (_req: Request, res: Response) => {
//   res.json({ message: 'This is an admin-only route' });
// });
// app.use('/api', adminRouter);

// Mail routes (admin only)
const mailRouter = express.Router();
mailRouter.use(authMiddleware);
mailRouter.use(roleGuard(UserRole.ADMIN));

// Email sending endpoints
mailRouter.post('/test', mailController.testEmail.bind(mailController));
mailRouter.post('/welcome', mailController.sendWelcomeEmail.bind(mailController));
mailRouter.post('/password-reset', mailController.sendPasswordResetEmail.bind(mailController));
mailRouter.post('/password-changed', mailController.sendPasswordChangedEmail.bind(mailController));
mailRouter.post('/newsletter-confirm', mailController.sendNewsletterConfirm.bind(mailController));

// Template preview endpoints
mailRouter.get('/templates/welcome', mailController.previewWelcomeTemplate.bind(mailController));
mailRouter.get(
  '/templates/password-reset',
  mailController.previewPasswordResetTemplate.bind(mailController),
);
mailRouter.get(
  '/templates/password-changed',
  mailController.previewPasswordChangedTemplate.bind(mailController),
);
mailRouter.get(
  '/templates/newsletter-confirm',
  mailController.previewNewsletterConfirmTemplate.bind(mailController),
);

app.use('/mail', mailRouter);

// Upload routes (admin only)
const uploadRouter = express.Router();
uploadRouter.use(authMiddleware);
uploadRouter.use(roleGuard(UserRole.ADMIN));

import { upload, uploadController } from './modules/upload/controllers/upload.controller.js';

uploadRouter.post(
  '/upload/image',
  upload.single('image'),
  uploadController.uploadImage.bind(uploadController),
);
uploadRouter.delete('/upload/image/:filename', uploadController.deleteImage.bind(uploadController));

// Calculation image management routes
import { calculationImagesController } from './modules/upload/controllers/calculation-images.controller.ts';

uploadRouter.post(
  '/media/calculation/upload',
  upload.single('image'),
  calculationImagesController.uploadImage.bind(calculationImagesController),
);
uploadRouter.post(
  '/media/calculation/upload-url',
  calculationImagesController.uploadFromUrl.bind(calculationImagesController),
);
uploadRouter.get(
  '/media/calculation/:calculationId',
  calculationImagesController.getImages.bind(calculationImagesController),
);
uploadRouter.delete(
  '/media/calculation/:id',
  calculationImagesController.deleteImage.bind(calculationImagesController),
);
uploadRouter.put(
  '/media/calculation/:id/main',
  calculationImagesController.setMainImage.bind(calculationImagesController),
);
uploadRouter.put(
  '/media/calculation/:id/alt',
  calculationImagesController.updateAltText.bind(calculationImagesController),
);
uploadRouter.put(
  '/media/calculation/reorder',
  calculationImagesController.reorderImages.bind(calculationImagesController),
);

app.use('/api', uploadRouter);

// 404 handler
app.use((_req: Request, res: Response) => {
  res.status(404).json({ error: 'Not found' });
});

// Error handler
app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
  logger.error('Unhandled error:', { error: err.message, stack: err.stack });
  res.status(500).json({ error: 'Internal server error' });
});

export default app;
