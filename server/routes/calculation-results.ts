import { type Express } from 'express';
import { asyncHandler, errorResponse } from '../lib/error-handler';
import { logger } from '../lib/logger';

export function registerCalculationResultsRoutes(app: Express): void {
  /**
   * POST /api/calculation-results
   * Receives user calculation results (from offline sync queue or direct save).
   * Does NOT require auth — calculation results are anonymized usage data.
   */
  app.post(
    '/api/calculation-results',
    asyncHandler(async (req, res) => {
      const { slug, title, category, formData: _formData, results, timestamp } = req.body;

      if (!slug || !title) {
        return res
          .status(400)
          .json(errorResponse('MISSING_REQUIRED_FIELDS', 'slug and title are required'));
      }

      logger.info('[CalculationResults] Received result:', {
        slug,
        title,
        category: category || 'none',
        resultKeys: results ? Object.keys(results).join(', ') : 'none',
        timestamp: timestamp || Date.now(),
      });

      return res.status(201).json({ success: true });
    }),
  );

  /**
   * GET /api/calculation-results/batch
   * Returns queued results for batch sync (future use).
   */
  app.get(
    '/api/calculation-results/batch',
    asyncHandler(async (_req, res) => {
      return res.json({ results: [] });
    }),
  );
}
