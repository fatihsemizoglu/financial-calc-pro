import type { VercelRequest, VercelResponse } from '@vercel/node';

export default function handler(req: VercelRequest, res: VercelResponse) {
  res.json({
    status: 'ok',
    path: req.path,
    method: req.method,
    hasSupabaseUrl: !!process.env.SUPABASE_URL,
    timestamp: new Date().toISOString(),
  });
}
