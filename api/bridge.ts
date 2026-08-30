/**
 * Vercel serverless bridge — wraps the full Express application
 * (server/app.ts: helmet, CORS, CSRF, rate limiting, RLS binding, and ALL
 * registered routes) with serverless-http.
 *
 * ⚠️ ACTIVATION: this handler is prepared but NOT active by default. To
 * migrate /api traffic from the hand-written handler (api/index.ts) to the
 * Express app, change vercel.json:
 *   { "source": "/api/(.*)", "destination": "/api/bridge" }
 * Test on a Vercel preview deployment before enabling in production.
 */
import type { VercelRequest, VercelResponse } from '@vercel/node';
import serverless from 'serverless-http';
import { getAppWithRoutes } from '../server/app.js';

type BridgeHandler = (req: VercelRequest, res: VercelResponse) => Promise<void>;

let bridge: BridgeHandler | null = null;

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (!bridge) {
    const expressApp = await getAppWithRoutes();
    bridge = serverless(expressApp, {
      // Express body was already parsed by its own middleware; give
      // serverless-http the raw stream handling it expects.
      request: (request: any) => {
        if (req.body !== undefined && !request.body) {
          request.body = req.body;
        }
        return request;
      },
    }) as unknown as BridgeHandler;
  }
  return bridge(req, res);
}
