import { type Express, type Request, type Response } from 'express';
import { requireAuth, type AuthenticatedRequest } from '../lib/authMiddleware';
import { rateLimiter } from '../lib/rateLimiter';
import { sendNewsletterConfirmation } from '../lib/email';
import { getSupabase } from '../database';
import { randomUUID } from 'crypto';
import { logger } from '../lib/logger.js';
import { asyncHandler, ValidationError } from '../lib/error-handler';
import { validate } from '../lib/validation';
import { z } from 'zod';

const newsletterSchema = z.object({
  email: z.string().email('Geçerli bir e-posta adresi giriniz'),
});

export function registerNewsletterRoutes(app: Express) {
  app.post(
    '/api/newsletter',
    rateLimiter('api'),
    validate(newsletterSchema),
    asyncHandler(async (req, res) => {
      const { email } = req.body;

      const sb = getSupabase();

      const { data: existing } = await sb
        .from('newsletter')
        .select('id')
        .eq('email', email)
        .single();

      if (existing) {
        return res.status(200).json({ message: 'Zaten abone oldunuz!', alreadySubscribed: true });
      }

      const id = randomUUID();
      await sb.from('newsletter').insert({ id, email, active: true });

      await sendNewsletterConfirmation(email);

      return res.status(201).json({ message: 'Bültene başarıyla abone oldunuz!' });
    }),
  );
}
