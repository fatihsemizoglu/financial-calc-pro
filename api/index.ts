import type { VercelRequest, VercelResponse } from '@vercel/node';
import { app } from '../server/app';

let initialized = false;

async function initialize() {
  if (initialized) return;
  initialized = true;

  const { registerApiRoutes } = await import('../server/vercel-routes');
  await registerApiRoutes(app);
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  await initialize();
  return app(req, res);
}
