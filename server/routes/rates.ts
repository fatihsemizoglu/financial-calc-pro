import { type Express } from 'express';
import { asyncHandler } from '../lib/error-handler';
import { requireAuth } from '../lib/authMiddleware';
import { getCurrentRates, fetchAndStoreRates } from '../lib/rate-fetcher';

export function registerRateRoutes(app: Express): void {
  app.get(
    '/api/rates',
    asyncHandler(async (_req, res) => {
      const data = await getCurrentRates();
      res.json(data);
    }),
  );

  app.get(
    '/api/rates/last-update',
    asyncHandler(async (_req, res) => {
      const { lastUpdate, source } = await getCurrentRates();
      res.json({ lastUpdate, source });
    }),
  );

  app.get(
    '/api/rates/exchange',
    asyncHandler(async (_req, res) => {
      const { exchangeRates, lastUpdate, source } = await getCurrentRates();
      res.json({ lastUpdate, source, exchangeRates });
    }),
  );

  app.get(
    '/api/rates/gold',
    asyncHandler(async (_req, res) => {
      const { goldPrices, lastUpdate, source } = await getCurrentRates();
      res.json({ lastUpdate, source, goldPrices });
    }),
  );

  app.get(
    '/api/rates/interest',
    asyncHandler(async (_req, res) => {
      const { interestRates, lastUpdate, source } = await getCurrentRates();
      res.json({ lastUpdate, source, interestRates });
    }),
  );

  app.post(
    '/api/rates/refresh',
    requireAuth,
    asyncHandler(async (_req, res) => {
      const result = await fetchAndStoreRates();
      res.json(result);
    }),
  );
}
