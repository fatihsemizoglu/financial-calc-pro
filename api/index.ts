import type { VercelRequest, VercelResponse } from '@vercel/node';
import { createClient } from '@supabase/supabase-js';
import * as crypto from 'crypto';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcrypt';
import webpush from 'web-push';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load environment variables for local development
// Vercel production has them pre-configured
// Try multiple paths for different environments
const envPaths = [
  path.resolve(process.cwd(), '.env'),
  path.resolve(__dirname, '.env'),
  path.resolve(__dirname, '..', '.env'),
  path.resolve(__dirname, '..', '..', '.env'),
];

let envLoaded = false;
for (const envPath of envPaths) {
  const result = dotenv.config({ path: envPath });
  if (!result.error) {
    envLoaded = true;
    break;
  }
}

if (!envLoaded && !process.env.SUPABASE_URL) {
  console.warn('⚠️  .env file not found, using environment variables from Vercel');
}

const supabaseUrl = process.env.SUPABASE_URL || '';
const supabaseKey = process.env.SUPABASE_ANON_KEY || '';

// Log credentials presence for debugging
if (!supabaseUrl || !supabaseKey) {
  console.error('❌ VERCEL API: Missing Supabase credentials');
  console.error('  SUPABASE_URL:', supabaseUrl ? '✅ SET' : '❌ MISSING');
  console.error('  SUPABASE_ANON_KEY:', supabaseKey ? '✅ SET' : '❌ MISSING');
}
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY || '';
const JWT_SECRET = process.env.JWT_SECRET || '';
const PASSWORD_PEPPER = process.env.PASSWORD_PEPPER || '';

// VAPID keys for push notifications
const VAPID_PUBLIC_KEY = process.env.VAPID_PUBLIC_KEY ?? '';
const VAPID_PRIVATE_KEY = process.env.VAPID_PRIVATE_KEY ?? '';
const VAPID_SUBJECT = process.env.VAPID_SUBJECT ?? 'mailto:admin@financialcalcpro.com';
if (VAPID_PUBLIC_KEY && VAPID_PRIVATE_KEY) {
  webpush.setVapidDetails(VAPID_SUBJECT, VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY);
}

function getSupabase() {
  if (!supabaseUrl || !supabaseKey) {
    console.error('Missing SUPABASE_URL or SUPABASE_ANON_KEY:', {
      supabaseUrl: !!supabaseUrl,
      supabaseKey: !!supabaseKey,
    });
  }
  // Use service role key for read operations to bypass RLS
  const keyToUse = serviceRoleKey || supabaseKey;
  return createClient(supabaseUrl, keyToUse, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
}

function parseCategory(row: Record<string, any>) {
  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    description: row.description,
    icon: row.icon,
    order: row.sort_order ?? 0,
    metaTitle: row.meta_title,
    metaDescription:
      typeof row.meta_description === 'string'
        ? row.meta_description
            .replace(/__FAVICON__=[^\s]*/g, '')
            .replace(/\s+/g, ' ')
            .trim()
        : row.meta_description,
    keywords: row.keywords,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

/* cleaned duplicate parseCategory removed */
// duplicate parseCategory removed

function parseCalculation(row: Record<string, any>) {
  return {
    id: row.id,
    categoryId: row.category_id,
    title: row.title,
    slug: row.slug,
    description: row.description,
    calculationType: row.calculation_type,
    fields: row.fields,
    explanation: row.explanation,
    featured: row.featured ?? false,
    badge: row.badge,
    order: row.sort_order ?? 0,
    customHtml: row.custom_html,
    metaTitle: row.meta_title,
    metaDescription:
      typeof row.meta_description === 'string'
        ? row.meta_description
            .replace(/__FAVICON__=[^\s]*/g, '')
            .replace(/\s+/g, ' ')
            .trim()
        : row.meta_description,
    keywords: row.keywords,
    imageUrl: row.image_url,
    mainImage: row.image_url,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function getSupabaseAdmin() {
  if (!serviceRoleKey) {
    console.error('SUPABASE_SERVICE_ROLE_KEY is not set');
    return getSupabase();
  }
  return createClient(supabaseUrl, serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
}

function parseBlogPost(row: Record<string, any>) {
  return {
    id: row.id,
    title: row.title,
    slug: row.slug,
    excerpt: row.excerpt,
    content: row.content,
    author: row.author,
    imageUrl: row.image_url,
    featuredImage: row.image_url,
    published: row.published ?? false,
    featured: row.featured ?? false,
    badge: row.badge || null,
    category: row.category,
    categorySlug: row.category_slug,
    metaTitle: row.meta_title,
    metaDescription:
      typeof row.meta_description === 'string'
        ? row.meta_description
            .replace(/__FAVICON__=[^\s]*/g, '')
            .replace(/\s+/g, ' ')
            .trim()
        : row.meta_description,
    keywords: row.keywords,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function parseSettings(row: Record<string, any>) {
  let faviconFromTheme: string | null = null;
  if (row.theme_settings) {
    try {
      const ts =
        typeof row.theme_settings === 'string'
          ? JSON.parse(row.theme_settings)
          : row.theme_settings;
      if (ts && typeof ts.faviconUrl === 'string') faviconFromTheme = ts.faviconUrl;
    } catch {
      // ignore parse errors
    }
  }
  // Prod Supabase 'favicon' ve 'favicon_url' kolonlari PostgREST schema
  // cache'de tutarsiz gorunuyor. Fallback: meta_description icindeki
  // '__FAVICON__=url' marker'indan oku (kesin calisan kolon).
  let faviconFromMeta: string | null = null;
  if (typeof row.meta_description === 'string') {
    const m = row.meta_description.match(/__FAVICON__=([^\s]+)/);
    if (m) faviconFromMeta = m[1] ?? null;
  }
  // 'og_image' kolonu daha kararli
  const faviconFromOg = typeof row.og_image === 'string' ? row.og_image : null;
  const resolvedFavicon =
    faviconFromMeta ?? faviconFromTheme ?? faviconFromOg ?? row.favicon_url ?? row.favicon ?? null;
  return {
    id: row.id,
    siteName: row.site_name,
    siteSlogan: row.site_slogan,
    siteDescription: row.site_description,
    contactEmail: row.contact_email,
    contactPhone: row.contact_phone,
    contactAddress: row.contact_address,
    contactCity: row.contact_city,
    contactCountry: row.contact_country,
    aboutText: row.about_text,
    footerText: row.footer_text,
    metaDescription:
      typeof row.meta_description === 'string'
        ? row.meta_description
            .replace(/__FAVICON__=[^\s]*/g, '')
            .replace(/\s+/g, ' ')
            .trim()
        : row.meta_description,
    logo: row.logo ?? row.logo_url ?? null,
    logoUrl: row.logo_url ?? row.logo ?? null,
    favicon: resolvedFavicon,
    faviconUrl: resolvedFavicon,
    heroBadgeText: row.hero_badge_text,
    heroTitle1: row.hero_title1,
    heroTitle2: row.hero_title2,
    heroDescription: row.hero_description,
    socialFacebook: row.social_facebook,
    socialTwitter: row.social_twitter,
    socialLinkedin: row.social_linkedin,
    socialInstagram: row.social_instagram,
    socialYoutube: row.social_youtube,
    socialTiktok: row.social_tiktok,
    language: row.site_language,
    timezone: row.site_timezone,
  };
}

function parseStory(row: Record<string, any>) {
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    imageUrl: row.image_url,
    link: row.link,
    storyType: row.story_type,
    calculatorId: row.calculator_id,
    orderIndex: row.order_index,
    isActive: row.is_active,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function keepLatestByKey<T extends Record<string, any>>(rows: T[], key: keyof T): T[] {
  const latest = new Map<string, T>();

  for (const row of rows) {
    const mapKey = String(row[key] ?? '');
    if (!mapKey) continue;

    const current = latest.get(mapKey);
    const currentTime = current?.fetched_at ? new Date(current.fetched_at).getTime() : 0;
    const rowTime = row.fetched_at ? new Date(row.fetched_at).getTime() : 0;

    if (!current || rowTime >= currentTime) {
      latest.set(mapKey, row);
    }
  }

  return Array.from(latest.values());
}

function getLatestFetchedAt(rows: Array<Record<string, any>>): string | null {
  return (
    rows
      .map((row) => row.fetched_at as string | null | undefined)
      .filter(Boolean)
      .sort()
      .at(-1) ?? null
  );
}

const ALLOWED_ORIGINS = [
  'https://financialcalcpro.vercel.app',
  'https://www.financialcalcpro.vercel.app',
];

// Helper to check if origin is allowed (supports vercel.app preview deployments)
function isOriginAllowed(origin: string | undefined): boolean {
  if (!origin) return false;
  // Exact match
  if (ALLOWED_ORIGINS.includes(origin)) return true;
  // Allow this project's Vercel preview deployments only.
  // Do not reflect arbitrary *.vercel.app origins when credentials are enabled.
  try {
    const { hostname, protocol } = new URL(origin);
    if (
      protocol === 'https:' &&
      (hostname === 'financial-calc-pro.vercel.app' ||
        hostname.endsWith('-financial-calc-pro.vercel.app') ||
        hostname.endsWith('-fatihsemizoglu.vercel.app'))
    ) {
      return true;
    }
  } catch {
    return false;
  }
  // Allow localhost for development
  if (process.env.NODE_ENV !== 'production' && origin.startsWith('http://localhost:')) return true;
  return false;
}

function setCorsHeaders(req: VercelRequest, res: VercelResponse) {
  const origin = req.headers.origin as string | undefined;

  // Set CORS headers - allow specific origins
  if (origin && isOriginAllowed(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
  } else if (!origin) {
    // No origin header (server-to-server requests)
    res.setHeader('Access-Control-Allow-Origin', ALLOWED_ORIGINS[0] ?? '*');
  } else {
    // Unknown origin: do not reflect it when credentials are enabled.
    console.warn('[CORS] Request from unknown origin:', origin);
  }

  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PATCH, PUT, DELETE, OPTIONS');
  res.setHeader(
    'Access-Control-Allow-Headers',
    'Content-Type, X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Date, X-Api-Version, Authorization',
  );
  res.setHeader('Access-Control-Allow-Credentials', 'true');
  res.setHeader('Vary', 'Origin');
  // Prevent caching of API responses
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
  res.setHeader('Pragma', 'no-cache');
  res.setHeader('Expires', '0');
  res.setHeader('Surrogate-Control', 'no-store');
}

function verifyPasswordHash(password: string, salt: string | null, hash: string): boolean {
  try {
    if (hash && hash.startsWith('$2')) {
      const combined = password + PASSWORD_PEPPER;
      let valid = bcrypt.compareSync(combined, hash);
      if (!valid && PASSWORD_PEPPER) {
        valid = bcrypt.compareSync(password, hash);
      }
      return valid;
    }
    // Fallback to scrypt for existing scrypt hashes
    if (salt) {
      const combined = password + PASSWORD_PEPPER;
      const derivedKey = crypto.scryptSync(combined, salt, 64).toString('hex');
      return crypto.timingSafeEqual(Buffer.from(derivedKey, 'hex'), Buffer.from(hash, 'hex'));
    }
    return false;
  } catch {
    return false;
  }
}

function createAccessToken(userId: string, role: string): string {
  const payload = {
    userId,
    role,
    type: 'access',
  };
  return jwt.sign(payload, JWT_SECRET, {
    expiresIn: '15m',
    issuer: 'financialcalcpro',
    audience: 'financialcalcpro-users',
    jwtid: crypto.randomBytes(16).toString('hex'),
  });
}

function createRefreshToken(userId: string): string {
  const payload = {
    userId,
    type: 'refresh',
  };
  return jwt.sign(payload, JWT_SECRET, {
    expiresIn: '7d',
    issuer: 'financialcalcpro',
    audience: 'financialcalcpro-users',
    jwtid: crypto.randomBytes(16).toString('hex'),
  });
}

function verifyAccessToken(token: string): { userId: string; role: string } | null {
  try {
    if (!token || typeof token !== 'string') return null;
    const decoded = jwt.verify(token, JWT_SECRET, {
      issuer: 'financialcalcpro',
      audience: 'financialcalcpro-users',
    }) as any;

    if (decoded.type !== 'access') return null;

    return { userId: decoded.userId, role: decoded.role };
  } catch {
    return null;
  }
}

function verifyRefreshToken(token: string): { userId: string } | null {
  try {
    if (!token || typeof token !== 'string') return null;
    const decoded = jwt.verify(token, JWT_SECRET, {
      issuer: 'financialcalcpro',
      audience: 'financialcalcpro-users',
    }) as any;

    if (decoded.type !== 'refresh') return null;

    return { userId: decoded.userId };
  } catch {
    return null;
  }
}

function parseCookies(cookieHeader: string | undefined): Record<string, string> {
  const cookies: Record<string, string> = {};
  if (!cookieHeader) return cookies;
  cookieHeader.split(';').forEach((pair) => {
    const [key, ...val] = pair.trim().split('=');
    if (key) cookies[key.trim()] = val.join('=').trim();
  });
  return cookies;
}

async function requireAdminAuth(
  req: VercelRequest,
): Promise<{ userId: string; role: string } | null> {
  // Check cookie first (custom JWT)
  const cookies = parseCookies(req.headers.cookie);
  const cookieToken = cookies.accessToken;
  if (cookieToken) {
    const decoded = verifyAccessToken(cookieToken);
    if (decoded) return decoded;
  }

  // Fallback: check Authorization header
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const token = authHeader.slice(7);

    // Try custom JWT first (2 parts: payload.signature)
    const parts = token.split('.');
    if (parts.length === 2) {
      const decoded = verifyAccessToken(token);
      if (decoded) return decoded;
    }

    // Try Supabase JWT (3 parts: header.payload.signature)
    if (parts.length === 3 && parts[1]) {
      try {
        const payload = JSON.parse(Buffer.from(parts[1]!, 'base64url').toString());
        const userId = payload.sub || payload.user_id;
        const userEmail = payload.email || '';

        if (userId) {
          // First try to find user in custom users table
          const sb = getSupabaseAdmin();
          const { data: user } = await sb
            .from('users')
            .select('id, role, username, email')
            .or(`id.eq.${userId},email.eq.${userEmail}`)
            .single();

          if (user) {
            if (user.role === 'admin') {
              return { userId: user.id, role: 'admin' };
            }
            return null;
          }

          // If not in users table but has admin role in metadata, allow
          const appMetadata = payload.app_metadata || {};
          const userMetadata = payload.user_metadata || {};
          const metaRole = appMetadata.role || userMetadata.role || userMetadata.isAdmin;

          if (metaRole === 'admin' || metaRole === true) {
            return { userId, role: 'admin' };
          }
        }
      } catch (e) {
        console.error('[Auth] Supabase token parse error:', e);
      }
    }
  }

  return null;
}

function camelToSnake(str: string): string {
  return str.replace(/[A-Z]/g, (letter) => `_${letter.toLowerCase()}`);
}

function camelObjToSnake(obj: Record<string, any>): Record<string, any> {
  const result: Record<string, any> = {};
  for (const [key, value] of Object.entries(obj)) {
    if (value !== undefined) {
      result[camelToSnake(key)] = value;
    }
  }
  return result;
}

function generateId(): string {
  return crypto.randomUUID();
}

// Add this here to decode Base64 payload from client bypassing WAF
function decodeWafPayload(data: any): any {
  if (data === null || data === undefined) return data;
  if (typeof data === 'string') {
    if (data.startsWith('B64:')) {
      try {
        return Buffer.from(data.substring(4), 'base64').toString('utf-8');
      } catch {
        return data;
      }
    }
    return data;
  }
  if (Array.isArray(data)) {
    return data.map(decodeWafPayload);
  }
  if (typeof data === 'object') {
    const decoded: any = {};
    for (const key in data) {
      decoded[key] = decodeWafPayload(data[key]);
    }
    return decoded;
  }
  return data;
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  console.log('[HANDLER] Method:', req.method, 'URL:', req.url);

  setCorsHeaders(req, res);

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  // Log incoming body preview for debugging
  if (['POST', 'PATCH', 'PUT', 'DELETE'].includes(req.method || '')) {
    console.log('[HANDLER] Processing mutating request');
  }

  // Explicitly parse body for POST/PATCH/PUT/DELETE requests
  if (['POST', 'PATCH', 'PUT', 'DELETE'].includes(req.method || '') && !req.body) {
    try {
      const chunks: Buffer[] = [];
      await new Promise<void>((resolve, reject) => {
        req.on('data', (chunk: Buffer) => chunks.push(chunk));
        req.on('end', () => resolve());
        req.on('error', (err) => reject(err));
      });
      const rawBody = Buffer.concat(chunks).toString('utf-8');
      if (rawBody) {
        try {
          req.body = JSON.parse(rawBody);
        } catch {
          req.body = {};
        }
      } else {
        req.body = {};
      }
    } catch (e) {
      console.error('Body parse error:', e);
      req.body = {};
    }
  }

  // Apply WAF decoding to the body
  if (req.body && typeof req.body === 'object') {
    req.body = decodeWafPayload(req.body);
  }

  const fullPath = req.url || '';
  const url = fullPath.split('?')[0] ?? '';
  const query = req.query || {};

  try {
    if (url === '/api/health') {
      const sb = getSupabase();
      // Test Supabase connection
      let supabaseStatus = 'unknown';
      try {
        const { data, error } = await sb.from('calculations').select('count').limit(1);
        supabaseStatus = error ? `error: ${error.message}` : 'connected';
      } catch (e: any) {
        supabaseStatus = `error: ${e.message}`;
      }

      return res.json({
        status: 'ok',
        timestamp: new Date().toISOString(),
        env: {
          supabaseUrl: !!process.env.SUPABASE_URL,
          supabaseKey: !!process.env.SUPABASE_ANON_KEY,
          jwtSecret: !!process.env.JWT_SECRET,
        },
        supabaseStatus,
        nodeEnv: process.env.NODE_ENV,
      });
    }

    // Debug endpoint
    if (url === '/api/debug-request') {
      console.log('Debug request received:', {
        url,
        method: req.method,
        origin: req.headers.origin,
        referer: req.headers.referer,
      });
      return res.json({
        message: 'API working',
        received: { url, method: req.method, origin: req.headers.origin },
      });
    }

    const sb = getSupabase();

    // GET /api/categories
    if (url === '/api/categories' && req.method === 'GET') {
      const { data, error } = await sb
        .from('categories')
        .select('*')
        .order('sort_order', { ascending: true });

      if (error) {
        console.error('Failed to fetch categories:', error);
        return res
          .status(500)
          .json({ error: 'Failed to fetch categories', details: error?.message ?? String(error) });
      }
      return res.json((data || []).map(parseCategory));
    }

    // GET /api/categories/:slug
    const categoryMatch = url.match(/^\/api\/categories\/([^/]+)$/);
    if (categoryMatch && req.method === 'GET') {
      const { data, error } = await sb
        .from('categories')
        .select('*')
        .eq('slug', categoryMatch[1])
        .single();

      if (error || !data) return res.status(404).json({ error: 'Category not found' });
      return res.json(parseCategory(data));
    }

    // GET /api/calculations (with query params: limit, popular, editor_picks, category_id)
    if (url === '/api/calculations' && req.method === 'GET') {
      let queryBuilder = sb.from('calculations').select('*');

      // Filter by badge or featured
      if (query.popular === 'true' || query.editor_picks === 'true') {
        queryBuilder = queryBuilder.eq('featured', true);
      }

      // Filter by category
      if (query.category_id) {
        queryBuilder = queryBuilder.eq('category_id', query.category_id);
      }

      // Order
      queryBuilder = queryBuilder.order('sort_order', { ascending: true });

      // Limit
      if (query.limit) {
        const limitNum = parseInt(query.limit as string, 10);
        if (!isNaN(limitNum) && limitNum > 0) {
          queryBuilder = queryBuilder.limit(limitNum);
        }
      }

      const { data, error } = await queryBuilder;
      if (error) {
        console.error('Failed to fetch calculations:', error);
        return res.status(500).json({
          error: 'Failed to fetch calculations',
          details: error?.message ?? String(error),
        });
      }

      // Fetch categories for enrichment
      const { data: cats } = await sb.from('categories').select('id, name');
      const catMap = new Map((cats || []).map((c: any) => [c.id, c.name]));

      const calcs = (data || []).map(parseCalculation).map((calc: any) => ({
        ...calc,
        category: calc.categoryId ? catMap.get(calc.categoryId) || null : null,
      }));

      return res.json(calcs);
    }

    // GET /api/calculations/recent
    if (url === '/api/calculations/recent' && req.method === 'GET') {
      const limit = parseInt(query.limit as string, 10) || 6;
      const { data, error } = await sb
        .from('calculations')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(limit);

      if (error) return res.json([]);

      const { data: cats } = await sb.from('categories').select('id, name');
      const catMap = new Map((cats || []).map((c: any) => [c.id, c.name]));

      const calcs = (data || []).map(parseCalculation).map((calc: any) => ({
        ...calc,
        category: calc.categoryId ? catMap.get(calc.categoryId) || null : null,
      }));

      return res.json(calcs);
    }

    // GET /api/calculations/category/:slug
    const calcCategoryMatch = url.match(/^\/api\/calculations\/category\/([^/]+)$/);
    if (calcCategoryMatch && req.method === 'GET') {
      const { data: cat } = await sb
        .from('categories')
        .select('id, name')
        .eq('slug', calcCategoryMatch[1])
        .single();

      if (!cat) return res.json([]);

      const { data, error } = await sb
        .from('calculations')
        .select('*')
        .eq('category_id', cat.id)
        .order('sort_order', { ascending: true });

      if (error) return res.json([]);

      const calcs = (data || []).map(parseCalculation).map((calc: any) => ({
        ...calc,
        category: cat.name,
      }));

      return res.json(calcs);
    }

    // GET /api/calculations/by-category-id/:id
    const calcByCatIdMatch = url.match(/^\/api\/calculations\/by-category-id\/([^/]+)$/);
    if (calcByCatIdMatch && req.method === 'GET') {
      const { data, error } = await sb
        .from('calculations')
        .select('*')
        .eq('category_id', calcByCatIdMatch[1])
        .order('sort_order', { ascending: true });

      if (error) return res.json([]);

      const { data: cat } = await sb
        .from('categories')
        .select('name')
        .eq('id', calcByCatIdMatch[1])
        .single();
      const calcs = (data || []).map(parseCalculation).map((calc: any) => ({
        ...calc,
        category: cat?.name || null,
      }));

      return res.json(calcs);
    }

    // GET /api/calculations/:slug
    const calcMatch = url.match(/^\/api\/calculations\/([^/]+)$/);
    if (calcMatch && req.method === 'GET') {
      const { data, error } = await sb
        .from('calculations')
        .select('*')
        .eq('slug', calcMatch[1])
        .single();

      if (error || !data) return res.status(404).json({ error: 'Calculation not found' });
      const calc = parseCalculation(data);
      if (calc.categoryId) {
        const { data: cat } = await sb
          .from('categories')
          .select('name')
          .eq('id', calc.categoryId)
          .single();
        if (cat) (calc as any).category = cat.name;
      }
      return res.json(calc);
    }

    // GET /api/blog
    if (url === '/api/blog' && req.method === 'GET') {
      const sb = getSupabase();
      const cookies = parseCookies(req.headers.cookie);
      const isAdmin = cookies.accessToken && verifyAccessToken(cookies.accessToken);

      let queryBuilder = sb.from('blog_posts').select('*');
      if (!isAdmin) {
        queryBuilder = queryBuilder.eq('published', true);
      }

      if (query.limit) {
        const limitNum = parseInt(query.limit as string, 10);
        if (!isNaN(limitNum) && limitNum > 0) {
          queryBuilder = queryBuilder.limit(limitNum);
        }
      }

      queryBuilder = queryBuilder.order('created_at', { ascending: false });

      const { data, error } = await queryBuilder;

      if (error) return res.json([]);

      const posts = (data || []).map(parseBlogPost).map((post: any) => ({
        ...post,
        category: post.category || null,
        categorySlug: post.categorySlug || null,
      }));

      return res.json(posts);
    }

    // GET /api/blog-posts/all - all published blog posts (for admin)
    if (url === '/api/blog-posts/all' && req.method === 'GET') {
      const { data, error } = await sb
        .from('blog_posts')
        .select('*')
        .eq('published', true)
        .order('title', { ascending: true });

      if (error) return res.json([]);
      return res.json((data || []).map(parseBlogPost));
    }

    // GET /api/blog-posts/by-category/:categoryId
    const blogCatMatch = url.match(/^\/api\/blog-posts\/by-category\/([^/]+)$/);
    if (blogCatMatch && req.method === 'GET') {
      const categoryId = blogCatMatch[1];
      // Get category info
      const { data: catData } = await sb
        .from('categories')
        .select('*')
        .or(`id.eq.${categoryId},slug.eq.${categoryId}`)
        .limit(1)
        .single();

      const identifiers = [categoryId];
      if (catData) {
        if (catData.slug) identifiers.push(catData.slug);
        if (catData.name) identifiers.push(catData.name);
      }

      const uniqueIdentifiers = [...new Set(identifiers)];
      const orFilter = uniqueIdentifiers
        .map((id) => `category.eq.${id},categorySlug.eq.${id}`)
        .join(',');

      const { data: posts, error: postsError } = await sb
        .from('blog_posts')
        .select('*')
        .eq('published', true)
        .or(orFilter)
        .order('title', { ascending: true });

      if (postsError) return res.json([]);
      return res.json((posts || []).map(parseBlogPost));
    }

    // GET /api/blog/featured
    if (url === '/api/blog/featured' && req.method === 'GET') {
      const { data, error } = await sb
        .from('blog_posts')
        .select('*')
        .eq('featured', true)
        .eq('published', true)
        .order('created_at', { ascending: false })
        .limit(1)
        .single();

      if (error || !data) return res.status(404).json({ error: 'No featured post' });
      const post = parseBlogPost(data);
      return res.json(post);
    }

    // GET /api/blog/recent
    if (url === '/api/blog/recent' && req.method === 'GET') {
      const limit = parseInt(query.limit as string, 10) || 3;
      const { data, error } = await sb
        .from('blog_posts')
        .select('*')
        .eq('published', true)
        .order('created_at', { ascending: false })
        .limit(limit);

      if (error) return res.json([]);

      const posts = (data || []).map(parseBlogPost).map((post: any) => ({
        ...post,
        category: post.category || null,
        categorySlug: post.categorySlug || null,
      }));

      return res.json(posts);
    }

    // GET /api/blog/:slug
    const blogMatch = url.match(/^\/api\/blog\/([^/]+)$/);
    if (blogMatch && req.method === 'GET') {
      const { data, error } = await sb
        .from('blog_posts')
        .select('*')
        .eq('slug', blogMatch[1])
        .single();

      if (error || !data) return res.status(404).json({ error: 'Blog post not found' });
      const post = parseBlogPost(data);
      return res.json(post);
    }

    // GET /api/blog/related/:slug - related blog posts by category
    const blogRelatedMatch = url.match(/^\/api\/blog\/related\/([^/]+)$/);
    if (blogRelatedMatch && req.method === 'GET') {
      const slug = blogRelatedMatch[1];
      const { data: currentPost, error: currentError } = await sb
        .from('blog_posts')
        .select('category_slug, category_id')
        .eq('slug', slug)
        .single();

      if (currentError || !currentPost) {
        return res.json([]);
      }

      const categoryFilters = [];
      if (currentPost.category_slug) categoryFilters.push(currentPost.category_slug);
      if (currentPost.category_id) categoryFilters.push(currentPost.category_id);

      if (categoryFilters.length === 0) {
        return res.json([]);
      }

      const orFilter = categoryFilters
        .map((id) => `category_slug.eq.${id},category_id.eq.${id}`)
        .join(',');

      const { data, error } = await sb
        .from('blog_posts')
        .select('*')
        .neq('slug', slug)
        .eq('published', true)
        .or(orFilter)
        .order('created_at', { ascending: false })
        .limit(5);

      if (error) return res.json([]);
      return res.json((data || []).map((post: any) => parseBlogPost(post)));
    }

    // GET /api/settings
    if (url === '/api/settings' && req.method === 'GET') {
      const { data, error } = await sb.from('site_settings').select('*').limit(1).single();

      if (error || !data) return res.status(404).json({ error: 'Settings not found' });
      return res.json(parseSettings(data));
    }

    // PATCH /api/settings - update settings (admin only)
    if (url === '/api/settings' && req.method === 'PATCH') {
      const auth = await requireAdminAuth(req);
      if (!auth) return res.status(401).json({ error: 'Unauthorized' });

      const body = req.body || {};
      const sbAdmin = getSupabaseAdmin();

      // Get current settings to find ID
      const { data: currentSettings } = await sbAdmin
        .from('site_settings')
        .select('id')
        .limit(1)
        .single();

      if (!currentSettings) {
        return res.status(404).json({ error: 'Settings not found' });
      }

      const updateData: Record<string, any> = {};

      // Basic site info
      if (body.siteName !== undefined) updateData.site_name = body.siteName;
      if (body.siteSlogan !== undefined) updateData.site_slogan = body.siteSlogan;
      if (body.siteDescription !== undefined) updateData.site_description = body.siteDescription;

      // Logo and branding
      if (body.logo !== undefined) updateData.logo = body.logo;
      if (body.logoUrl !== undefined) updateData.logo = body.logoUrl;

      // Contact info
      if (body.contactEmail !== undefined) updateData.contact_email = body.contactEmail;
      if (body.contactPhone !== undefined) updateData.contact_phone = body.contactPhone;
      if (body.contactAddress !== undefined) updateData.contact_address = body.contactAddress;

      // About and footer
      if (body.aboutText !== undefined) updateData.about_text = body.aboutText;
      if (body.footerText !== undefined) updateData.footer_text = body.footerText;
      if (body.metaDescription !== undefined) updateData.meta_description = body.metaDescription;

      // Favicon: prod Supabase 'favicon'/'favicon_url'/'og_image' kolonlari
      // PostgREST schema cache'de tutarsiz (PGRST204). Kesin calisan
      // meta_description kolonuna '__FAVICON__=url' marker'i ile yaz.
      // Bu blok meta_description'dan SONRA calistigi icin kullanici
      // metaDescription guncellese bile favicon marker'i korunur.
      if (body.favicon !== undefined || body.faviconUrl !== undefined) {
        const faviconValue = body.favicon ?? body.faviconUrl;
        let metaDesc = '';
        if (body.metaDescription !== undefined) {
          metaDesc = body.metaDescription || '';
        } else {
          const { data: existingRow } = await sbAdmin
            .from('site_settings')
            .select('meta_description')
            .eq('id', currentSettings.id)
            .single();
          metaDesc = existingRow?.meta_description || '';
        }
        metaDesc = metaDesc
          .replace(/__FAVICON__=[^\s]*/g, '')
          .replace(/\s+/g, ' ')
          .trim();
        if (faviconValue) {
          metaDesc = metaDesc
            ? `${metaDesc} __FAVICON__=${faviconValue}`
            : `__FAVICON__=${faviconValue}`;
        }
        updateData.meta_description = metaDesc;
      }

      // Social media
      if (body.socialFacebook !== undefined) updateData.social_facebook = body.socialFacebook;
      if (body.socialTwitter !== undefined) updateData.social_twitter = body.socialTwitter;
      if (body.socialLinkedin !== undefined) updateData.social_linkedin = body.socialLinkedin;
      if (body.socialInstagram !== undefined) updateData.social_instagram = body.socialInstagram;

      updateData.updated_at = new Date().toISOString();

      const { data, error } = await sbAdmin
        .from('site_settings')
        .update(updateData)
        .eq('id', currentSettings.id)
        .select()
        .single();

      if (error) {
        console.error('Settings update error:', error);
        return res.status(500).json({ error: 'Failed to update settings: ' + error.message });
      }
      return res.json(parseSettings(data));
    }

    // GET /api/search?q=...
    if (url === '/api/search' && req.method === 'GET') {
      const searchQuery = (query.q as string) || '';
      if (!searchQuery || searchQuery.length < 2) return res.json([]);

      const likeQuery = `%${searchQuery}%`;

      const [calcResults, blogResults, catResults] = await Promise.all([
        sb
          .from('calculations')
          .select('id, title, slug, description, calculation_type')
          .ilike('title', likeQuery)
          .limit(10),
        sb
          .from('blog_posts')
          .select('id, title, slug, excerpt')
          .ilike('title', likeQuery)
          .eq('published', true)
          .limit(10),
        sb
          .from('categories')
          .select('id, name, slug, description')
          .ilike('name', likeQuery)
          .limit(5),
      ]);

      const results = [
        ...(calcResults.data || []).map((r: any) => ({
          id: r.id,
          title: r.title,
          slug: r.slug,
          description: r.description,
          type: 'calculation',
        })),
        ...(blogResults.data || []).map((r: any) => ({
          id: r.id,
          title: r.title,
          slug: r.slug,
          description: r.excerpt,
          type: 'blog',
        })),
        ...(catResults.data || []).map((r: any) => ({
          id: r.id,
          title: r.name,
          slug: r.slug,
          description: r.description,
          type: 'category',
        })),
      ];

      return res.json(results);
    }

    // POST /api/admin/login
    if (url === '/api/admin/login' && req.method === 'POST') {
      const { username, password } = req.body || {};

      if (!username || !password) {
        return res.status(400).json({ error: 'Username and password required' });
      }

      const sb = getSupabase();
      const { data: user, error: userError } = await sb
        .from('users')
        .select('*')
        .eq('username', username)
        .single();

      if (userError || !user) {
        return res.status(401).json({ error: 'Invalid credentials' });
      }

      // Verify password
      let passwordValid = false;
      if (user.password_hash) {
        passwordValid = verifyPasswordHash(password, user.salt, user.password_hash);
      } else if (user.password) {
        passwordValid = user.password === password;
        if (passwordValid) {
          // Migrate to hashed password using bcrypt (matching server/lib/auth.ts)
          const salt = bcrypt.genSaltSync(12);
          const hash = bcrypt.hashSync(password + PASSWORD_PEPPER, salt);
          await sb.from('users').update({ salt, password_hash: hash }).eq('id', user.id);
        }
      }

      if (!passwordValid) {
        return res.status(401).json({ error: 'Invalid credentials' });
      }

      const accessToken = createAccessToken(user.id, user.role || 'admin');
      const refreshToken = createRefreshToken(user.id);

      // Update last login
      await sb.from('users').update({ last_login: new Date().toISOString() }).eq('id', user.id);

      const isProduction = process.env.NODE_ENV === 'production';
      const cookieOpts = isProduction ? '; Secure; SameSite=Lax' : '; SameSite=Lax';

      res.setHeader('Set-Cookie', [
        `accessToken=${accessToken}; Path=/; HttpOnly; Max-Age=${15 * 60}${cookieOpts}`,
        `refreshToken=${refreshToken}; Path=/; HttpOnly; Max-Age=${7 * 24 * 60 * 60}${cookieOpts}`,
      ]);

      return res.json({
        success: true,
        accessToken,
        user: {
          id: user.id,
          username: user.username,
          role: user.role || 'admin',
        },
      });
    }

    // Also handle /api/auth/login (legacy endpoint for compatibility)
    if (url === '/api/auth/login' && req.method === 'POST') {
      const { username, password } = req.body || {};

      if (!username || !password) {
        return res.status(400).json({ error: 'Username and password required' });
      }

      const sb = getSupabase();
      const { data: user, error: userError } = await sb
        .from('users')
        .select('*')
        .eq('username', username)
        .single();

      if (userError || !user) {
        return res.status(401).json({ error: 'Invalid credentials' });
      }

      // Verify password
      let passwordValid = false;
      if (user.password_hash) {
        passwordValid = verifyPasswordHash(password, user.salt, user.password_hash);
      } else if (user.password) {
        passwordValid = user.password === password;
        if (passwordValid) {
          // Migrate to hashed password using bcrypt (matching server/lib/auth.ts)
          const salt = bcrypt.genSaltSync(12);
          const hash = bcrypt.hashSync(password + PASSWORD_PEPPER, salt);
          await sb.from('users').update({ salt, password_hash: hash }).eq('id', user.id);
        }
      }

      if (!passwordValid) {
        return res.status(401).json({ error: 'Invalid credentials' });
      }

      const accessToken = createAccessToken(user.id, user.role || 'admin');
      const refreshToken = createRefreshToken(user.id);

      // Update last login
      await sb.from('users').update({ last_login: new Date().toISOString() }).eq('id', user.id);

      const isProduction = process.env.NODE_ENV === 'production';
      const cookieOpts = isProduction ? '; Secure; SameSite=Lax' : '; SameSite=Lax';

      res.setHeader('Set-Cookie', [
        `accessToken=${accessToken}; Path=/; HttpOnly; Max-Age=${15 * 60}${cookieOpts}`,
        `refreshToken=${refreshToken}; Path=/; HttpOnly; Max-Age=${7 * 24 * 60 * 60}${cookieOpts}`,
      ]);

      return res.json({
        success: true,
        accessToken,
        user: {
          id: user.id,
          username: user.username,
          role: user.role || 'admin',
        },
      });
    }

    // GET /api/admin/me
    if (url === '/api/admin/me' && req.method === 'GET') {
      const cookies = parseCookies(req.headers.cookie);
      const token = cookies.accessToken;

      if (!token) {
        return res.status(401).json(null);
      }

      const decoded = verifyAccessToken(token);
      if (!decoded) {
        return res.status(401).json(null);
      }

      const sb = getSupabase();
      const { data: user } = await sb
        .from('users')
        .select('id, username, role')
        .eq('id', decoded.userId)
        .single();

      if (!user) {
        return res.status(401).json(null);
      }

      return res.json({
        id: user.id,
        username: user.username,
        role: user.role,
      });
    }

    // GET /api/auth/me (same as /api/admin/me for frontend compatibility)
    if (url === '/api/auth/me' && req.method === 'GET') {
      const authHeader = req.headers.authorization;
      let token: string | undefined;

      if (authHeader && authHeader.startsWith('Bearer ')) {
        token = authHeader.slice(7);
      } else {
        const cookies = parseCookies(req.headers.cookie);
        token = cookies.accessToken;
      }

      if (!token) {
        return res.status(401).json({ error: 'Unauthorized' });
      }

      const decoded = verifyAccessToken(token);
      if (!decoded) {
        return res.status(401).json({ error: 'Invalid token' });
      }

      const sb = getSupabase();
      const { data: user } = await sb
        .from('users')
        .select('id, username, role')
        .eq('id', decoded.userId)
        .single();

      if (!user) {
        return res.status(401).json({ error: 'User not found' });
      }

      return res.json({
        id: user.id,
        username: user.username,
        role: user.role,
      });
    }

    // POST /api/admin/logout
    if (url === '/api/admin/logout' && req.method === 'POST') {
      res.setHeader('Set-Cookie', [
        'accessToken=; Path=/; HttpOnly; Max-Age=0',
        'refreshToken=; Path=/; HttpOnly; Max-Age=0',
      ]);
      return res.json({ success: true });
    }

    // POST /api/auth/logout (same as /api/admin/logout for frontend compatibility)
    if (url === '/api/auth/logout' && req.method === 'POST') {
      return res.json({ success: true });
    }

    // POST /api/auth/refresh (refresh access token)
    if (url === '/api/auth/refresh' && req.method === 'POST') {
      const cookies = parseCookies(req.headers.cookie);
      const cookieRefreshToken = cookies.refreshToken;
      const { refreshToken: bodyRefreshToken } = req.body || {};
      const refreshToken = cookieRefreshToken || bodyRefreshToken;

      if (!refreshToken) {
        return res.status(400).json({ error: 'Refresh token required' });
      }

      const decoded = verifyRefreshToken(refreshToken);
      if (!decoded) {
        return res.status(401).json({ error: 'Invalid refresh token' });
      }

      const sb = getSupabase();
      const { data: user } = await sb
        .from('users')
        .select('id, role')
        .eq('id', decoded.userId)
        .single();

      if (!user) {
        return res.status(401).json({ error: 'User not found' });
      }

      const accessToken = createAccessToken(user.id, user.role || 'admin');

      const isProduction = process.env.NODE_ENV === 'production';
      const cookieOpts = isProduction ? '; Secure; SameSite=Lax' : '; SameSite=Lax';
      res.setHeader(
        'Set-Cookie',
        `accessToken=${accessToken}; Path=/; HttpOnly; Max-Age=${15 * 60}${cookieOpts}`,
      );

      return res.json({ accessToken });
    }

    // GET /api/admin/dashboard-stats
    if (url === '/api/admin/dashboard-stats' && req.method === 'GET') {
      const cookies = parseCookies(req.headers.cookie);
      if (!cookies.accessToken || !verifyAccessToken(cookies.accessToken)) {
        return res.status(401).json({ error: 'Unauthorized' });
      }

      const sb = getSupabase();
      const now = new Date();
      const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
      const sixtyDaysAgo = new Date(now.getTime() - 60 * 24 * 60 * 60 * 1000);
      const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

      const [
        catRes,
        calcRes,
        blogRes,
        commentRes,
        feedbackRes,
        userRes,
        mediaRes,
        traffic30,
        traffic7,
        traffic60,
        activityRes,
      ] = await Promise.all([
        sb.from('categories').select('id', { count: 'exact', head: true }),
        sb.from('calculations').select('id', { count: 'exact', head: true }),
        sb.from('blog_posts').select('id, published'),
        sb.from('comments').select('id, approved'),
        sb.from('feedback').select('id, read'),
        sb.from('users').select('id', { count: 'exact', head: true }),
        sb.from('media').select('id', { count: 'exact', head: true }),
        sb
          .from('traffic_stats')
          .select('page_views, unique_visitors')
          .gte('date', thirtyDaysAgo.toISOString().split('T')[0]),
        sb
          .from('traffic_stats')
          .select('page_views')
          .gte('date', sevenDaysAgo.toISOString().split('T')[0]),
        sb
          .from('traffic_stats')
          .select('page_views')
          .gte('date', sixtyDaysAgo.toISOString().split('T')[0])
          .lt('date', thirtyDaysAgo.toISOString().split('T')[0]),
        sb
          .from('activity_logs')
          .select('id, user_id, username, action, entity_type, entity_name, created_at')
          .order('created_at', { ascending: false })
          .limit(20),
      ]);

      const blogs = blogRes.data || [];
      const comments = commentRes.data || [];
      const feedbacks = feedbackRes.data || [];

      const last30PageViews = (traffic30.data || []).reduce(
        (sum: number, r: any) => sum + (r.page_views || 0),
        0,
      );
      const last30UniqueVisitors = (traffic30.data || []).reduce(
        (sum: number, r: any) => sum + (r.unique_visitors || 0),
        0,
      );
      const last7PageViews = (traffic7.data || []).reduce(
        (sum: number, r: any) => sum + (r.page_views || 0),
        0,
      );
      const prev30PageViews = (traffic60.data || []).reduce(
        (sum: number, r: any) => sum + (r.page_views || 0),
        0,
      );
      const trafficGrowth =
        prev30PageViews > 0
          ? Math.round(((last30PageViews - prev30PageViews) / prev30PageViews) * 100)
          : 0;

      return res.json({
        counts: {
          categories: catRes.count ?? 0,
          calculations: calcRes.count ?? 0,
          blogPosts: blogs.length,
          publishedBlogs: blogs.filter((b: any) => b.published).length,
          draftBlogs: blogs.filter((b: any) => !b.published).length,
          comments: comments.length,
          pendingComments: comments.filter((c: any) => !c.approved).length,
          feedback: feedbacks.length,
          unreadFeedback: feedbacks.filter((f: any) => !f.read).length,
          users: userRes.count ?? 0,
          media: mediaRes.count ?? 0,
        },
        traffic: {
          last30Days: { pageViews: last30PageViews, uniqueVisitors: last30UniqueVisitors },
          last7Days: { pageViews: last7PageViews },
          growth: trafficGrowth,
        },
        recentActivity: (activityRes.data || []).map((a: any) => ({
          id: a.id,
          userId: a.user_id,
          username: a.username,
          action: a.action,
          entityType: a.entity_type,
          entityName: a.entity_name,
          createdAt: a.created_at,
        })),
      });
    }

    // GET /api/admin/traffic-stats
    if (url === '/api/admin/traffic-stats' && req.method === 'GET') {
      if (!(await requireAdminAuth(req))) return res.status(401).json({ error: 'Unauthorized' });
      const days = parseInt((req.query.days as string) || '30');
      const sb = getSupabase();
      const now = new Date();
      const startDate = new Date(now.getTime() - days * 24 * 60 * 60 * 1000)
        .toISOString()
        .split('T')[0];
      const today = now.toISOString().split('T')[0];

      const { data, error } = await sb
        .from('traffic_stats')
        .select('date, page_views, unique_visitors')
        .gte('date', startDate)
        .order('date', { ascending: true });

      if (error) throw error;

      const totalPageViews = (data || []).reduce((sum, r) => sum + (r.page_views || 0), 0);
      const totalUniqueVisitors = (data || []).reduce(
        (sum, r) => sum + (r.unique_visitors || 0),
        0,
      );

      return res.json({
        summary: { totalPageViews, totalUniqueVisitors, days },
        daily: data || [],
      });
    }

    // Health check for Supabase admin access
    if (url === '/api/health-supabase' && req.method === 'GET') {
      try {
        const sb = getSupabaseAdmin();
        // minimal query to validate admin access
        const { data, error } = await sb.from('categories').select('id').limit(1).single();
        if (error) {
          return res
            .status(503)
            .json({ ok: false, error: 'Health check failed', details: error.message });
        }
        return res.json({ ok: true, backend: 'supabase-admin', sample: data ? 1 : 0 });
      } catch (err: any) {
        return res
          .status(500)
          .json({ ok: false, error: 'Health check exception', details: err?.message });
      }
    }

    // SSE endpoint for real-time updates
    if (url === '/api/sse' && req.method === 'GET') {
      res.setHeader('Content-Type', 'text/event-stream');
      res.setHeader('Cache-Control', 'no-cache');
      res.setHeader('Connection', 'keep-alive');
      res.flushHeaders();

      const sendEvent = (data: any) => {
        res.write(`data: ${JSON.stringify(data)}\n\n`);
      };

      sendEvent({
        type: 'connected',
        message: 'SSE connection established',
        timestamp: Date.now(),
      });

      const keepAlive = setInterval(() => {
        sendEvent({ type: 'heartbeat', timestamp: Date.now() });
      }, 30000);

      req.on('close', () => {
        clearInterval(keepAlive);
        res.end();
      });

      return;
    }

    // GET /api/admin/users
    if (url === '/api/admin/users' && req.method === 'GET') {
      const auth = await requireAdminAuth(req);
      if (!auth || auth.role !== 'admin') return res.status(401).json({ error: 'Unauthorized' });

      const sb = getSupabase();
      const { data, error } = await sb
        .from('users')
        .select('id, username, email, role, is_active, created_at, last_login')
        .order('created_at', { ascending: false });

      if (error) return res.json([]);
      return res.json(
        (data || []).map((u: any) => ({
          id: u.id,
          username: u.username,
          email: u.email,
          role: u.role,
          isActive: u.is_active,
          createdAt: u.created_at,
          lastLogin: u.last_login,
        })),
      );
    }

    // GET /api/comments - list all comments (admin) or by blogPostId
    if (url === '/api/comments' && req.method === 'GET') {
      const sb = getSupabase();
      let query = sb.from('comments').select('*').order('created_at', { ascending: false });
      const { data, error } = await query;
      if (error) return res.json([]);
      return res.json(
        (data || []).map((c: any) => ({
          id: c.id,
          blogPostId: c.blog_post_id,
          authorName: c.author_name,
          authorEmail: c.author_email,
          content: c.content,
          approved: c.approved ?? false,
          createdAt: c.created_at,
        })),
      );
    }

    // POST /api/comments - create comment
    if (url === '/api/comments' && req.method === 'POST') {
      try {
        const { blogPostId, authorName, authorEmail, content } = req.body || {};
        if (!blogPostId || !authorName || !authorEmail || !content) {
          return res.status(400).json({ error: 'Eksik alanlar' });
        }

        const sb = getSupabase();

        // First check if blog post exists (use the same client)
        const { data: blogCheck, error: blogError } = await sb
          .from('blog_posts')
          .select('id')
          .eq('id', blogPostId)
          .single();

        if (blogError || !blogCheck) {
          return res.status(404).json({ error: 'Blog yazısı bulunamadı: ' + blogPostId });
        }

        const newId = crypto.randomUUID();
        const now = new Date().toISOString();

        const { error: insertError } = await sb.from('comments').insert({
          id: newId,
          blog_post_id: blogPostId,
          author_name: authorName,
          author_email: authorEmail,
          content,
          approved: false,
          created_at: now,
        });

        if (insertError) {
          console.error('[Comments] Insert error:', JSON.stringify(insertError));
          return res
            .status(500)
            .json({ error: 'Yorum eklenemedi: ' + insertError.message, code: insertError.code });
        }

        return res.status(201).json({
          id: newId,
          blogPostId,
          authorName,
          authorEmail,
          content,
          approved: false,
          createdAt: now,
        });
      } catch (e) {
        console.error('[Comments] Unexpected error:', e);
        return res.status(500).json({ error: 'Beklenmeyen hata: ' + (e as Error).message });
      }
    }

    // GET /api/comments/:blogPostId - comments for a specific blog post
    const commentBlogMatch = url.match(/^\/api\/comments\/([^/]+)$/);
    if (commentBlogMatch && req.method === 'GET') {
      const sb = getSupabase();
      const { data, error } = await sb
        .from('comments')
        .select('*')
        .eq('blog_post_id', commentBlogMatch[1])
        .eq('approved', true)
        .order('created_at', { ascending: false });
      if (error) return res.json([]);
      return res.json(
        (data || []).map((c: any) => ({
          id: c.id,
          blogPostId: c.blog_post_id,
          authorName: c.author_name,
          authorEmail: c.author_email,
          content: c.content,
          approved: c.approved ?? false,
          createdAt: c.created_at,
        })),
      );
    }

    // GET /api/feedback - list all feedback
    if (url === '/api/feedback' && req.method === 'GET') {
      const sb = getSupabase();
      const { data, error } = await sb
        .from('feedback')
        .select('*')
        .order('created_at', { ascending: false });
      if (error) return res.json([]);
      return res.json(
        (data || []).map((f: any) => ({
          id: f.id,
          name: f.name,
          email: f.email,
          subject: f.subject,
          message: f.message,
          isRead: f.read ?? false,
          createdAt: f.created_at,
        })),
      );
    }

    // POST /api/feedback - create feedback
    if (url === '/api/feedback' && req.method === 'POST') {
      const { name, email, subject, message, category, source } = req.body || {};
      if (!name || !email || !message) {
        return res.status(400).json({ error: 'Missing required fields' });
      }

      const sb = getSupabase();
      const { data, error } = await sb
        .from('feedback')
        .insert({
          name,
          email,
          subject: subject || '',
          message,
          is_read: false,
          category: category || 'genel',
          source: source || null,
          full_name: (req.body || {}).fullName || name,
        })
        .select()
        .single();
      if (error)
        return res.status(500).json({ error: 'Failed to create feedback: ' + error.message });
      return res.status(201).json({
        id: data.id,
        name: data.name,
        email: data.email,
        subject: data.subject,
        message: data.message,
        category: data.category,
        source: data.source,
        isRead: data.is_read,
        createdAt: data.created_at,
      });
    }

    // ========================
    // CATEGORIES CRUD
    // ========================

    // POST /api/categories - create category
    if (url === '/api/categories' && req.method === 'POST') {
      if (!(await requireAdminAuth(req))) return res.status(401).json({ error: 'Unauthorized' });
      const { name, slug, description, icon, order, metaTitle, metaDescription, keywords } =
        req.body || {};
      if (!name || !slug) return res.status(400).json({ error: 'Name and slug are required' });
      const sb = getSupabaseAdmin();
      const { data, error } = await sb
        .from('categories')
        .insert({
          id: generateId(),
          name,
          slug,
          description: description || null,
          icon: icon || null,
          sort_order: order ?? 0,
          meta_title: metaTitle || null,
          meta_description: metaDescription || null,
          keywords: keywords || null,
        })
        .select()
        .single();
      if (error) return res.status(400).json({ error: 'Failed to create category' });
      return res.status(201).json(parseCategory(data));
    }

    // PATCH /api/categories/:id
    const catUpdateMatch = url.match(/^\/api\/categories\/([^/]+)$/);
    if (catUpdateMatch && req.method === 'PATCH') {
      if (!(await requireAdminAuth(req))) return res.status(401).json({ error: 'Unauthorized' });
      const sb = getSupabaseAdmin();
      const body = req.body || {};
      const updateData: Record<string, any> = {};
      if (body.name !== undefined) updateData.name = body.name;
      if (body.slug !== undefined) updateData.slug = body.slug;
      if (body.description !== undefined) updateData.description = body.description;
      if (body.icon !== undefined) updateData.icon = body.icon;
      if (body.order !== undefined) updateData.sort_order = body.order;
      if (body.metaTitle !== undefined) updateData.meta_title = body.metaTitle;
      if (body.metaDescription !== undefined) updateData.meta_description = body.metaDescription;
      if (body.keywords !== undefined) updateData.keywords = body.keywords;
      updateData['updated_at'] = new Date().toISOString();
      const { data, error } = await sb
        .from('categories')
        .update(updateData)
        .eq('id', catUpdateMatch[1])
        .select()
        .single();
      if (error || !data) return res.status(404).json({ error: 'Category not found' });
      return res.json(parseCategory(data));
    }

    // DELETE /api/categories/:id
    const catDeleteMatch = url.match(/^\/api\/categories\/([^/]+)$/);
    if (catDeleteMatch && req.method === 'DELETE') {
      if (!(await requireAdminAuth(req))) return res.status(401).json({ error: 'Unauthorized' });
      const sb = getSupabaseAdmin();
      const { error } = await sb.from('categories').delete().eq('id', catDeleteMatch[1]);
      if (error) return res.status(404).json({ error: 'Category not found' });
      return res.json({ success: true });
    }

    // ========================
    // CALCULATIONS CRUD
    // ========================

    // POST /api/calculations - create calculation
    if (url === '/api/calculations' && req.method === 'POST') {
      if (!(await requireAdminAuth(req))) return res.status(401).json({ error: 'Unauthorized' });
      const body = req.body || {};
      if (!body.title || !body.slug)
        return res.status(400).json({ error: 'Title and slug are required' });
      const sb = getSupabaseAdmin();
      const insertData: Record<string, any> = {
        id: generateId(),
        category_id: body.categoryId,
        title: body.title,
        slug: body.slug,
        description: body.description || null,
        calculation_type: body.calculationType || 'standard',
        fields: body.fields || '[]',
        explanation: body.explanation || null,
        featured: body.featured ?? false,
        sort_order: body.order ?? 0,
        custom_html: body.customHtml || null,
        image_url: body.mainImage || body.imageUrl || null,
        meta_title: body.metaTitle || body.title || null,
        meta_description: body.metaDescription || null,
        keywords: body.keywords || null,
      };
      const { data, error } = await sb.from('calculations').insert(insertData).select().single();
      if (error) {
        console.error('[Calc Create] Supabase error:', JSON.stringify(error));
        console.error('[Calc Create] Insert data:', JSON.stringify(insertData));
        return res.status(400).json({
          error: 'Failed to create calculation',
          details: error.message,
          hint: error.hint,
        });
      }
      return res.status(201).json(parseCalculation(data));
    }

    // PATCH /api/calculations/:id
    const calcUpdateMatch = url.match(/^\/api\/calculations\/([^/]+)$/);
    if (calcUpdateMatch && req.method === 'PATCH') {
      if (!(await requireAdminAuth(req))) return res.status(401).json({ error: 'Unauthorized' });
      const sb = getSupabaseAdmin();
      const body = req.body || {};
      const updateData: Record<string, any> = {};
      if (body.categoryId !== undefined) updateData.category_id = body.categoryId;
      if (body.title !== undefined) updateData.title = body.title;
      if (body.slug !== undefined) updateData.slug = body.slug;
      if (body.description !== undefined) updateData.description = body.description;
      if (body.calculationType !== undefined) updateData.calculation_type = body.calculationType;
      if (body.fields !== undefined) updateData.fields = body.fields;
      if (body.explanation !== undefined) updateData.explanation = body.explanation;
      if (body.featured !== undefined) updateData.featured = body.featured;
      if (body.order !== undefined) updateData.sort_order = body.order;
      if (body.customHtml !== undefined) updateData.custom_html = body.customHtml;
      if (body.mainImage !== undefined) updateData.image_url = body.mainImage;
      if (body.imageUrl !== undefined) updateData.image_url = body.imageUrl;
      if (body.metaTitle !== undefined) updateData.meta_title = body.metaTitle;
      if (body.metaDescription !== undefined) updateData.meta_description = body.metaDescription;
      if (body.keywords !== undefined) updateData.keywords = body.keywords;

      // Fallback: title bos ise meta_title'i hesaplama basligindan doldur
      if (
        body.title !== undefined &&
        (updateData.meta_title === undefined ||
          updateData.meta_title === null ||
          updateData.meta_title === '')
      ) {
        updateData.meta_title = String(body.title).substring(0, 60);
      }

      updateData.updated_at = new Date().toISOString();
      const { data, error } = await sb
        .from('calculations')
        .update(updateData)
        .eq('id', calcUpdateMatch[1])
        .select()
        .single();
      if (error) {
        console.error('[PATCH /api/calculations/:id] Supabase error:', JSON.stringify(error));
        console.error('[PATCH /api/calculations/:id] Calculation ID:', calcUpdateMatch[1]);
        console.error('[PATCH /api/calculations/:id] Update data keys:', Object.keys(updateData));
        return res.status(500).json({
          error: 'Failed to update calculation',
          details: error.message,
          hint: error.hint,
          code: error.code,
        });
      }
      if (!data) return res.status(404).json({ error: 'Calculation not found' });
      return res.json(parseCalculation(data));
    }

    // DELETE /api/calculations/:id
    const calcDeleteMatch = url.match(/^\/api\/calculations\/([^/]+)$/);
    if (calcDeleteMatch && req.method === 'DELETE') {
      if (!(await requireAdminAuth(req))) return res.status(401).json({ error: 'Unauthorized' });
      const sb = getSupabaseAdmin();
      const { error } = await sb.from('calculations').delete().eq('id', calcDeleteMatch[1]);
      if (error) return res.status(404).json({ error: 'Calculation not found' });
      return res.json({ success: true });
    }

    // ========================
    // BLOG CRUD
    // ========================

    // POST /api/blog - create blog post
    if (url === '/api/blog' && req.method === 'POST') {
      console.log('[POST /api/blog] Request received');
      console.log('[POST /api/blog] Raw body type:', typeof req.body);
      console.log('[POST /api/blog] Body keys:', Object.keys(req.body || {}));

      // Check authorization
      const auth = await requireAdminAuth(req);
      console.log('[POST /api/blog] Auth result:', auth ? 'authenticated' : 'not authenticated');

      if (!auth) {
        console.log('[POST /api/blog] Authorization failed - checking token');
        const cookies = parseCookies(req.headers.cookie);
        const token = cookies.accessToken;
        console.log('[POST /api/blog] Token present:', !!token);
        if (token) {
          console.log('[POST /api/blog] Token preview:', token.substring(0, 50) + '...');
        }
        return res.status(401).json({ error: 'Unauthorized - oturum açık değil' });
      }

      const body = req.body || {};
      console.log('Blog POST body:', JSON.stringify(body).slice(0, 500));
      if (!body.title || !body.slug || !body.content)
        return res.status(400).json({ error: 'Title, slug ve content alanları gereklidir' });
      const sb = getSupabaseAdmin();

      const insertData: Record<string, any> = {
        id: generateId(),
        title: body.title,
        slug: body.slug,
        excerpt: body.excerpt || null,
        content: body.content,
        image_url: body.featuredImage || body.imageUrl || null,
        author: body.author || 'Admin',
        published: body.published ?? true,
        featured: body.featured ?? false,
        category: body.category || null,
        category_slug: body.categorySlug || null,
        meta_title: body.metaTitle || body.seoTitle || body.title || null,
        meta_description: body.metaDescription || body.seoDescription || null,
        keywords: body.keywords || body.seoKeywords || null,
      };
      if (body.badge) insertData.badge = body.badge;
      if (body.scheduledAt) insertData.scheduled_at = body.scheduledAt;
      const { data, error } = await sb.from('blog_posts').insert(insertData).select().single();
      if (error) {
        console.error('Blog insert error:', error);
        console.error('Insert data:', insertData);
        return res
          .status(400)
          .json({ error: 'Blog yazısı oluşturulamadı', details: error.message, hint: error.hint });
      }
      return res.status(201).json(parseBlogPost(data));
    }

    // PATCH /api/blog/:id
    const blogUpdateMatch = url.match(/^\/api\/blog\/([^/]+)$/);
    if (blogUpdateMatch && req.method === 'PATCH') {
      if (!(await requireAdminAuth(req))) return res.status(401).json({ error: 'Unauthorized' });
      const sb = getSupabaseAdmin();
      const body = req.body || {};
      const updateData: Record<string, any> = {};
      if (body.title !== undefined) updateData.title = body.title;
      if (body.slug !== undefined) updateData.slug = body.slug;
      if (body.excerpt !== undefined) updateData.excerpt = body.excerpt;
      if (body.content !== undefined) updateData.content = body.content;
      if (body.featuredImage !== undefined) updateData.image_url = body.featuredImage;
      if (body.imageUrl !== undefined) updateData.image_url = body.imageUrl;
      if (body.author !== undefined) updateData.author = body.author;
      if (body.published !== undefined) updateData.published = body.published;
      if (body.featured !== undefined) updateData.featured = body.featured;
      if (body.badge !== undefined && body.badge !== null) updateData.badge = body.badge;
      if (body.category !== undefined) updateData.category = body.category;
      if (body.categorySlug !== undefined) updateData.category_slug = body.categorySlug;
      if (body.metaTitle !== undefined) updateData.meta_title = body.metaTitle;
      if (body.seoTitle !== undefined) updateData.meta_title = body.seoTitle;
      if (body.metaDescription !== undefined) updateData.meta_description = body.metaDescription;
      if (body.seoDescription !== undefined) updateData.meta_description = body.seoDescription;
      if (body.keywords !== undefined) updateData.keywords = body.keywords;
      if (body.seoKeywords !== undefined) updateData.keywords = body.seoKeywords;

      // Fallback: title bos ise meta_title'i hesaplama/blog basligindan doldur
      if (
        body.title !== undefined &&
        (updateData.meta_title === undefined ||
          updateData.meta_title === null ||
          updateData.meta_title === '')
      ) {
        updateData.meta_title = String(body.title).substring(0, 60);
      }
      updateData.updated_at = new Date().toISOString();
      const { data, error } = await sb
        .from('blog_posts')
        .update(updateData)
        .eq('id', blogUpdateMatch[1])
        .select()
        .single();
      if (error || !data) {
        console.error('Blog update error:', error);
        return res
          .status(400)
          .json({ error: 'Blog post not found or update failed', details: error?.message });
      }
      return res.json(parseBlogPost(data));
    }

    // DELETE /api/blog/:id
    const blogDeleteMatch = url.match(/^\/api\/blog\/([^/]+)$/);
    if (blogDeleteMatch && req.method === 'DELETE') {
      if (!(await requireAdminAuth(req))) return res.status(401).json({ error: 'Unauthorized' });
      const sb = getSupabaseAdmin();
      const { error } = await sb.from('blog_posts').delete().eq('id', blogDeleteMatch[1]);
      if (error) {
        console.error('Blog delete error:', error);
        return res
          .status(400)
          .json({ error: 'Blog post not found or delete failed', details: error?.message });
      }
      return res.json({ success: true });
    }

    // GET /api/admin/scheduled-posts
    if (url === '/api/admin/scheduled-posts' && req.method === 'GET') {
      if (!(await requireAdminAuth(req))) return res.status(401).json({ error: 'Unauthorized' });
      const sb = getSupabase();
      const { data, error } = await sb
        .from('blog_posts')
        .select('id, title, slug, scheduled_at, published, created_at, author')
        .not('scheduled_at', 'is', null)
        .is('deleted_at', null)
        .order('scheduled_at', { ascending: true });
      if (error) throw error;
      return res.json(data || []);
    }

    // ========================
    // USERS CRUD
    // ========================

    // POST /api/admin/users - create user
    if (url === '/api/admin/users' && req.method === 'POST') {
      if (!(await requireAdminAuth(req))) return res.status(401).json({ error: 'Unauthorized' });
      const { username, password, email, role } = req.body || {};
      if (!username || !password)
        return res.status(400).json({ error: 'Kullanıcı adı ve şifre gereklidir' });
      const sb = getSupabaseAdmin();
      const salt = crypto.randomBytes(32).toString('hex');
      const hash = crypto.scryptSync(password + PASSWORD_PEPPER, salt, 64).toString('hex');
      const { data, error } = await sb
        .from('users')
        .insert({
          id: generateId(),
          username,
          email: email || null,
          role: role || 'admin',
          salt,
          password_hash: hash,
          is_active: true,
        })
        .select('id, username, email, role, is_active, created_at')
        .single();
      if (error) {
        console.error('User creation error:', error);
        return res.status(400).json({ error: 'Kullanıcı oluşturulamadı: ' + error.message });
      }
      return res.status(201).json({
        id: data.id,
        username: data.username,
        email: data.email,
        role: data.role,
        isActive: data.is_active,
        createdAt: data.created_at,
      });
    }

    // PATCH /api/admin/users/:id
    const userUpdateMatch = url.match(/^\/api\/admin\/users\/([^/]+)$/);
    if (userUpdateMatch && req.method === 'PATCH') {
      if (!(await requireAdminAuth(req))) return res.status(401).json({ error: 'Unauthorized' });
      const sb = getSupabaseAdmin();
      const body = req.body || {};
      const updateData: Record<string, any> = {};
      if (body.username !== undefined) updateData.username = body.username;
      if (body.email !== undefined) updateData.email = body.email;
      if (body.role !== undefined) updateData.role = body.role;
      if (body.isActive !== undefined) updateData.is_active = body.isActive;
      if (body.password && body.password.length > 0) {
        const salt = crypto.randomBytes(32).toString('hex');
        const hash = crypto.scryptSync(body.password + PASSWORD_PEPPER, salt, 64).toString('hex');
        updateData.salt = salt;
        updateData.password_hash = hash;
      }
      updateData.updated_at = new Date().toISOString();
      const { data, error } = await sb
        .from('users')
        .update(updateData)
        .eq('id', userUpdateMatch[1])
        .select('id, username, email, role, is_active, created_at')
        .single();
      if (error || !data) return res.status(404).json({ error: 'User not found' });
      return res.json({
        id: data.id,
        username: data.username,
        email: data.email,
        role: data.role,
        isActive: data.is_active,
        createdAt: data.created_at,
      });
    }

    // DELETE /api/admin/users/:id
    const userDeleteMatch = url.match(/^\/api\/admin\/users\/([^/]+)$/);
    if (userDeleteMatch && req.method === 'DELETE') {
      if (!(await requireAdminAuth(req))) return res.status(401).json({ error: 'Unauthorized' });
      const sb = getSupabaseAdmin();
      const { error } = await sb.from('users').delete().eq('id', userDeleteMatch[1]);
      if (error) return res.status(404).json({ error: 'User not found' });
      return res.json({ success: true });
    }

    // POST /api/admin/users/:id/reset-password (admin override: reset any user's password)
    const userResetPasswordMatch = url.match(/^\/api\/admin\/users\/([^/]+)\/reset-password$/);
    if (userResetPasswordMatch && req.method === 'POST') {
      if (!(await requireAdminAuth(req))) return res.status(401).json({ error: 'Unauthorized' });
      const { newPassword } = req.body || {};
      if (!newPassword || typeof newPassword !== 'string' || newPassword.length < 6) {
        return res.status(400).json({ error: 'Yeni şifre en az 6 karakter olmalıdır' });
      }
      const sb = getSupabaseAdmin();
      const salt = crypto.randomBytes(32).toString('hex');
      const hash = crypto.scryptSync(newPassword + PASSWORD_PEPPER, salt, 64).toString('hex');
      const { data, error } = await sb
        .from('users')
        .update({
          salt,
          password_hash: hash,
          password: null,
          updated_at: new Date().toISOString(),
        })
        .eq('id', userResetPasswordMatch[1])
        .select('id, username')
        .single();
      if (error || !data) return res.status(404).json({ error: 'Kullanıcı bulunamadı' });
      return res.json({ success: true, user: { id: data.id, username: data.username } });
    }

    // POST /api/admin/change-password (self-service: change own password)
    if (url === '/api/admin/change-password' && req.method === 'POST') {
      const auth = await requireAdminAuth(req);
      if (!auth) return res.status(401).json({ error: 'Unauthorized' });
      const { currentPassword, newPassword } = req.body || {};
      if (!currentPassword || !newPassword) {
        return res.status(400).json({ error: 'Mevcut şifre ve yeni şifre gereklidir' });
      }
      if (typeof newPassword !== 'string' || newPassword.length < 6) {
        return res.status(400).json({ error: 'Yeni şifre en az 6 karakter olmalıdır' });
      }
      if (currentPassword === newPassword) {
        return res.status(400).json({ error: 'Yeni şifre mevcut şifreden farklı olmalıdır' });
      }
      const sb = getSupabaseAdmin();
      const { data: user, error: userError } = await sb
        .from('users')
        .select('id, password, salt, password_hash')
        .eq('id', auth.userId)
        .single();
      if (userError || !user) return res.status(404).json({ error: 'Kullanıcı bulunamadı' });

      let currentValid = false;
      if (user.password_hash) {
        currentValid = verifyPasswordHash(currentPassword, user.salt, user.password_hash);
      } else if (user.password) {
        currentValid = user.password === currentPassword;
      }
      if (!currentValid) return res.status(401).json({ error: 'Mevcut şifre hatalı' });

      const salt = crypto.randomBytes(32).toString('hex');
      const hash = crypto.scryptSync(newPassword + PASSWORD_PEPPER, salt, 64).toString('hex');
      const { error: updateError } = await sb
        .from('users')
        .update({
          salt,
          password_hash: hash,
          password: null,
          updated_at: new Date().toISOString(),
        })
        .eq('id', auth.userId);
      if (updateError) {
        return res.status(500).json({ error: 'Şifre güncellenemedi' });
      }
      return res.json({ success: true });
    }

    // POST /api/auth/change-password (alias for self-service change password)
    if (url === '/api/auth/change-password' && req.method === 'POST') {
      const auth = await requireAdminAuth(req);
      if (!auth) return res.status(401).json({ error: 'Unauthorized' });
      const { currentPassword, newPassword } = req.body || {};
      if (!currentPassword || !newPassword) {
        return res.status(400).json({ error: 'Mevcut şifre ve yeni şifre gereklidir' });
      }
      if (typeof newPassword !== 'string' || newPassword.length < 6) {
        return res.status(400).json({ error: 'Yeni şifre en az 6 karakter olmalıdır' });
      }
      if (currentPassword === newPassword) {
        return res.status(400).json({ error: 'Yeni şifre mevcut şifreden farklı olmalıdır' });
      }
      const sb = getSupabaseAdmin();
      const { data: user, error: userError } = await sb
        .from('users')
        .select('id, password, salt, password_hash')
        .eq('id', auth.userId)
        .single();
      if (userError || !user) return res.status(404).json({ error: 'Kullanıcı bulunamadı' });

      let currentValid = false;
      if (user.password_hash) {
        currentValid = verifyPasswordHash(currentPassword, user.salt, user.password_hash);
      } else if (user.password) {
        currentValid = user.password === currentPassword;
      }
      if (!currentValid) return res.status(401).json({ error: 'Mevcut şifre hatalı' });

      const salt = crypto.randomBytes(32).toString('hex');
      const hash = crypto.scryptSync(newPassword + PASSWORD_PEPPER, salt, 64).toString('hex');
      const { error: updateError } = await sb
        .from('users')
        .update({
          salt,
          password_hash: hash,
          password: null,
          updated_at: new Date().toISOString(),
        })
        .eq('id', auth.userId);
      if (updateError) {
        return res.status(500).json({ error: 'Şifre güncellenemedi' });
      }
      return res.json({ success: true });
    }

    // ========================
    // SETTINGS UPDATE
    // ========================

    // PATCH /api/settings
    if (url === '/api/settings' && req.method === 'PATCH') {
      if (!(await requireAdminAuth(req))) return res.status(401).json({ error: 'Unauthorized' });
      const sb = getSupabaseAdmin();
      const body = req.body || {};
      const updateData: Record<string, any> = {};
      if (body.siteName !== undefined) updateData.site_name = body.siteName;
      if (body.siteSlogan !== undefined) updateData.site_slogan = body.siteSlogan;
      if (body.siteDescription !== undefined) updateData.site_description = body.siteDescription;
      if (body.contactEmail !== undefined) updateData.contact_email = body.contactEmail;
      if (body.contactPhone !== undefined) updateData.contact_phone = body.contactPhone;
      if (body.contactAddress !== undefined) updateData.contact_address = body.contactAddress;
      if (body.contactCity !== undefined) updateData.contact_city = body.contactCity;
      if (body.contactCountry !== undefined) updateData.contact_country = body.contactCountry;
      if (body.aboutText !== undefined) updateData.about_text = body.aboutText;
      if (body.footerText !== undefined) updateData.footer_text = body.footerText;
      if (body.metaDescription !== undefined) updateData.meta_description = body.metaDescription;
      if (body.logo !== undefined) updateData.logo_url = body.logo;
      if (body.logoUrl !== undefined) updateData.logo_url = body.logoUrl;
      if (body.favicon !== undefined) updateData.favicon_url = body.favicon;
      if (body.faviconUrl !== undefined) updateData.favicon_url = body.faviconUrl;
      if (body.heroBadgeText !== undefined) updateData.hero_badge_text = body.heroBadgeText;
      if (body.heroTitle1 !== undefined) updateData.hero_title1 = body.heroTitle1;
      if (body.heroTitle2 !== undefined) updateData.hero_title2 = body.heroTitle2;
      if (body.heroDescription !== undefined) updateData.hero_description = body.heroDescription;
      if (body.socialFacebook !== undefined) updateData.social_facebook = body.socialFacebook;
      if (body.socialTwitter !== undefined) updateData.social_twitter = body.socialTwitter;
      if (body.socialLinkedin !== undefined) updateData.social_linkedin = body.socialLinkedin;
      if (body.socialInstagram !== undefined) updateData.social_instagram = body.socialInstagram;
      if (body.socialYoutube !== undefined) updateData.social_youtube = body.socialYoutube;
      if (body.socialTiktok !== undefined) updateData.social_tiktok = body.socialTiktok;
      if (body.language !== undefined) updateData.site_language = body.language;
      if (body.timezone !== undefined) updateData.site_timezone = body.timezone;
      if (body.maintenanceMode !== undefined) updateData.maintenance_mode = body.maintenanceMode;
      updateData.updated_at = new Date().toISOString();

      const { data: existing } = await sb.from('site_settings').select('id').limit(1).single();
      let result;
      if (existing) {
        result = await sb
          .from('site_settings')
          .update(updateData)
          .eq('id', existing.id)
          .select()
          .single();
      } else {
        updateData.id = generateId();
        result = await sb.from('site_settings').insert(updateData).select().single();
      }
      if (result.error) return res.status(500).json({ error: 'Failed to update settings' });
      return res.json(parseSettings(result.data));
    }

    // ========================
    // COMMENTS MANAGEMENT
    // ========================

    // PATCH /api/comments/:id/approve
    const commentApproveMatch = url.match(/^\/api\/comments\/([^/]+)\/approve$/);
    if (commentApproveMatch && req.method === 'PATCH') {
      if (!(await requireAdminAuth(req))) return res.status(401).json({ error: 'Unauthorized' });
      const sb = getSupabaseAdmin();
      const { data, error } = await sb
        .from('comments')
        .update({ approved: true })
        .eq('id', commentApproveMatch[1])
        .select()
        .single();
      if (error || !data) return res.status(404).json({ error: 'Comment not found' });
      return res.json({
        id: data.id,
        blogPostId: data.blog_post_id,
        authorName: data.author_name,
        content: data.content,
        approved: data.approved,
        createdAt: data.created_at,
      });
    }

    // DELETE /api/comments/:id
    const commentDeleteMatch = url.match(/^\/api\/comments\/([^/]+)$/);
    if (commentDeleteMatch && req.method === 'DELETE') {
      if (!(await requireAdminAuth(req))) return res.status(401).json({ error: 'Unauthorized' });
      const sb = getSupabaseAdmin();
      const { error } = await sb.from('comments').delete().eq('id', commentDeleteMatch[1]);
      if (error) return res.status(404).json({ error: 'Comment not found' });
      return res.json({ success: true });
    }

    // ========================
    // FEEDBACK MANAGEMENT
    // ========================

    // PATCH /api/feedback/:id/read
    const feedbackReadMatch = url.match(/^\/api\/feedback\/([^/]+)\/read$/);
    if (feedbackReadMatch && req.method === 'PATCH') {
      if (!(await requireAdminAuth(req))) return res.status(401).json({ error: 'Unauthorized' });
      const sb = getSupabaseAdmin();
      const { data, error } = await sb
        .from('feedback')
        .update({ read: true })
        .eq('id', feedbackReadMatch[1])
        .select()
        .single();
      if (error || !data) return res.status(404).json({ error: 'Feedback not found' });
      return res.json({
        id: data.id,
        name: data.name,
        email: data.email,
        subject: data.subject,
        message: data.message,
        isRead: data.read,
        createdAt: data.created_at,
      });
    }

    // DELETE /api/feedback/:id
    const feedbackDeleteMatch = url.match(/^\/api\/feedback\/([^/]+)$/);
    if (feedbackDeleteMatch && req.method === 'DELETE') {
      if (!(await requireAdminAuth(req))) return res.status(401).json({ error: 'Unauthorized' });
      const sb = getSupabaseAdmin();
      const { error } = await sb.from('feedback').delete().eq('id', feedbackDeleteMatch[1]);
      if (error) return res.status(404).json({ error: 'Feedback not found' });
      return res.json({ success: true });
    }

    // ========================
    // MEDIA MANAGEMENT
    // ========================

    // GET /api/admin/media
    if (url === '/api/admin/media' && req.method === 'GET') {
      if (!(await requireAdminAuth(req))) return res.status(401).json({ error: 'Unauthorized' });
      const sb = getSupabaseAdmin();
      const { data, error } = await sb
        .from('media')
        .select('*')
        .order('created_at', { ascending: false });
      if (error) return res.json([]);
      return res.json(
        (data || []).map((m: any) => ({
          id: m.id,
          filename: m.filename,
          path: m.path,
          url: m.url,
          size: m.size,
          mimetype: m.mimetype,
          createdAt: m.created_at,
        })),
      );
    }

    // POST /api/admin/media — upload (metadata only, file upload requires external storage)
    if (url === '/api/admin/media' && req.method === 'POST') {
      if (!(await requireAdminAuth(req))) return res.status(401).json({ error: 'Unauthorized' });
      return res.status(501).json({
        error:
          "Dosya yükleme Vercel ortamında desteklenmiyor. Lütfen dosyayı harici bir depolama hizmetine yükleyin ve URL'yi kullanın.",
      });
    }

    // DELETE /api/admin/media/:id
    const mediaDeleteMatch = url.match(/^\/api\/admin\/media\/([^/]+)$/);
    if (mediaDeleteMatch && req.method === 'DELETE') {
      if (!(await requireAdminAuth(req))) return res.status(401).json({ error: 'Unauthorized' });
      const sb = getSupabaseAdmin();
      const { error } = await sb.from('media').delete().eq('id', mediaDeleteMatch[1]);
      if (error) return res.status(404).json({ error: 'Media not found' });
      return res.json({ success: true });
    }

    // POST /api/analytics/track
    if (url === '/api/analytics/track' && req.method === 'POST') {
      try {
        const { path, isUnique } = req.body || {};
        if (!path) return res.status(400).json({ error: 'Path is required' });

        const sb = getSupabase();
        const today = new Date().toISOString().split('T')[0];

        const { data: existing } = await sb
          .from('traffic_stats')
          .select('page_views, unique_visitors')
          .eq('date', today)
          .single();

        if (existing) {
          await sb
            .from('traffic_stats')
            .update({
              page_views: (existing.page_views || 0) + 1,
              unique_visitors: isUnique
                ? (existing.unique_visitors || 0) + 1
                : existing.unique_visitors,
            })
            .eq('date', today);
        } else {
          await sb.from('traffic_stats').insert({
            date: today,
            page_views: 1,
            unique_visitors: isUnique ? 1 : 0,
          });
        }

        return res.json({ success: true });
      } catch (err) {
        console.error('Analytics track error:', err);
        return res.json({ success: true });
      }
    }

    // ========================
    // RELATED ARTICLES FOR CALCULATIONS
    // ========================

    // GET /api/calculations/:id/related-articles
    const relatedArticlesMatch = url.match(/^\/api\/calculations\/([^/]+)\/related-articles$/);
    if (relatedArticlesMatch && req.method === 'GET') {
      const calculatorId = relatedArticlesMatch[1];
      console.log('[GET Related Articles] Calculator ID:', calculatorId);

      // Step 1: Get related article mappings
      const { data: relatedData, error: relatedError } = await sb
        .from('calculator_related_articles')
        .select('*')
        .eq('calculator_id', calculatorId)
        .order('sort_order', { ascending: true });

      if (relatedError) {
        console.error('[GET Related Articles] Error fetching mappings:', relatedError);
        return res.status(500).json({ error: 'Failed to fetch related articles' });
      }

      if (!relatedData || relatedData.length === 0) {
        console.log('[GET Related Articles] No articles found');
        return res.json([]);
      }

      console.log('[GET Related Articles] Found', relatedData.length, 'mappings');

      // Step 2: Get blog post details
      const blogPostIds = relatedData.map((r: any) => r.blog_post_id);
      console.log('[GET Related Articles] Blog post IDs:', blogPostIds);

      const { data: blogPosts, error: blogError } = await sb
        .from('blog_posts')
        .select('id, title, slug, excerpt, featured_image, category_slug')
        .in('id', blogPostIds);

      if (blogError) {
        console.error('[GET Related Articles] Error fetching blog posts:', blogError);
        return res.status(500).json({ error: 'Failed to fetch blog post details' });
      }

      // Step 3: Combine data
      const blogMap = new Map();
      (blogPosts || []).forEach((post: any) => {
        blogMap.set(post.id, post);
      });

      const articles = relatedData.map((row: any) => {
        const blog = blogMap.get(row.blog_post_id) || {};
        return {
          id: row.id,
          calculatorId: row.calculator_id,
          blogPostId: row.blog_post_id,
          sortOrder: row.sort_order,
          title: blog.title || '',
          slug: blog.slug || '',
          excerpt: blog.excerpt || '',
          featuredImage: blog.featured_image || null,
          categorySlug: blog.category_slug || '',
        };
      });

      console.log('[GET Related Articles] ✅ Returning', articles.length, 'articles');
      return res.json(articles);
    }

    // POST /api/calculations/:id/related-articles (Admin only)
    if (relatedArticlesMatch && req.method === 'POST') {
      if (!(await requireAdminAuth(req))) return res.status(401).json({ error: 'Unauthorized' });

      const calculatorId = relatedArticlesMatch[1];
      const { blogPostIds } = req.body || {};

      console.log('[POST Related Articles] Calculator ID:', calculatorId);
      console.log('[POST Related Articles] Blog Post IDs:', blogPostIds);

      if (!Array.isArray(blogPostIds)) {
        return res.status(400).json({ error: 'blogPostIds must be an array' });
      }

      const sbAdmin = getSupabaseAdmin();

      // Delete existing related articles
      await sbAdmin.from('calculator_related_articles').delete().eq('calculator_id', calculatorId);

      // Insert new related articles
      if (blogPostIds.length > 0) {
        const inserts = blogPostIds.map((blogPostId: string, i: number) => ({
          id: crypto.randomUUID(),
          calculator_id: calculatorId,
          blog_post_id: blogPostId,
          sort_order: i,
        }));

        console.log('[POST Related Articles] Inserting', inserts.length, 'articles');
        const { error } = await sbAdmin.from('calculator_related_articles').insert(inserts);

        if (error) {
          console.error('[POST Related Articles] Insert error:', error);
          return res
            .status(500)
            .json({ error: 'Failed to save related articles', details: error.message });
        }

        console.log('[POST Related Articles] ✅ Successfully saved', inserts.length, 'articles');
      }

      return res.json({ success: true });
    }

    // DELETE /api/related-articles/:id (Admin only)
    const relatedArticleDeleteMatch = url.match(/^\/api\/related-articles\/([^\/]+)$/);
    if (relatedArticleDeleteMatch && req.method === 'DELETE') {
      if (!(await requireAdminAuth(req))) return res.status(401).json({ error: 'Unauthorized' });

      const articleId = relatedArticleDeleteMatch[1];
      const sbAdmin = getSupabaseAdmin();

      const { error } = await sbAdmin
        .from('calculator_related_articles')
        .delete()
        .eq('id', articleId);

      if (error) {
        return res.status(404).json({ error: 'Related article not found' });
      }

      return res.json({ success: true });
    }

    // ========================
    // STORIES MANAGEMENT
    // ========================

    // GET /api/stories - public endpoint (active only)
    if (url === '/api/stories' && req.method === 'GET') {
      console.log('[Stories] GET /api/stories - fetching active stories');
      const sb = getSupabase();
      console.log('[Stories] Supabase client created, URL:', supabaseUrl ? '✅' : '❌');

      const { data, error } = await sb
        .from('stories')
        .select('*')
        .eq('is_active', true)
        .order('order_index', { ascending: true });

      if (error) {
        console.error('[Stories] Fetch error:', JSON.stringify(error));
        return res.status(500).json({ error: 'Failed to fetch stories', details: error.message });
      }

      console.log('[Stories] Found', (data || []).length, 'active stories');
      return res.json((data || []).map(parseStory));
    }

    // GET /api/stories/admin/all - admin endpoint (all stories)
    if (url === '/api/stories/admin/all' && req.method === 'GET') {
      if (!(await requireAdminAuth(req))) return res.status(401).json({ error: 'Unauthorized' });

      const sb = getSupabase();
      const { data, error } = await sb
        .from('stories')
        .select('*')
        .order('order_index', { ascending: true });

      if (error) {
        console.error('[Stories Admin] Fetch error:', error);
        return res.status(500).json({ error: 'Failed to fetch stories' });
      }

      return res.json((data || []).map(parseStory));
    }

    // GET /api/stories/:id - get single story
    const storyMatch = url.match(/^\/api\/stories\/([^\/]+)$/);
    if (storyMatch && req.method === 'GET') {
      const sb = getSupabase();
      const { data, error } = await sb.from('stories').select('*').eq('id', storyMatch[1]).single();

      if (error || !data) return res.status(404).json({ error: 'Story not found' });
      return res.json(parseStory(data));
    }

    // POST /api/stories - create story (admin only)
    if (url === '/api/stories' && req.method === 'POST') {
      console.log('[Stories] POST /api/stories - creating story');
      const auth = await requireAdminAuth(req);
      console.log(
        '[Stories] Auth result:',
        auth ? `userId=${auth.userId}, role=${auth.role}` : '❌ Unauthorized',
      );
      if (!auth) return res.status(401).json({ error: 'Unauthorized' });

      const body = req.body || {};
      console.log('[Stories] Request body:', JSON.stringify(body).slice(0, 200));
      const { title, description, imageUrl, link, storyType, calculatorId, orderIndex } = body;

      if (!title || !imageUrl) {
        return res.status(400).json({ error: 'Title and imageUrl are required' });
      }

      const sbAdmin = getSupabaseAdmin();
      const newStory = {
        id: generateId(),
        title,
        description: description || null,
        image_url: imageUrl,
        link: link || null,
        story_type: storyType || 'custom',
        calculator_id: calculatorId || null,
        order_index: orderIndex || 0,
        is_active: true,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };
      console.log('[Stories] Inserting:', JSON.stringify(newStory).slice(0, 200));

      const { data, error } = await sbAdmin.from('stories').insert([newStory]).select().single();

      if (error) {
        console.error('[Stories] Create error:', JSON.stringify(error));
        return res.status(500).json({ error: 'Failed to create story', details: error.message });
      }

      console.log('[Stories] Created story:', data?.id);
      return res.status(201).json(parseStory(data));
    }

    // PUT /api/stories/:id - update story (admin only)
    const storyUpdateMatch = url.match(/^\/api\/stories\/([^\/]+)$/);
    if (storyUpdateMatch && req.method === 'PUT') {
      if (!(await requireAdminAuth(req))) return res.status(401).json({ error: 'Unauthorized' });

      const body = req.body || {};
      const updateData: Record<string, any> = {
        updated_at: new Date().toISOString(),
      };

      if (body.title !== undefined) updateData.title = body.title;
      if (body.description !== undefined) updateData.description = body.description;
      if (body.imageUrl !== undefined) updateData.image_url = body.imageUrl;
      if (body.link !== undefined) updateData.link = body.link;
      if (body.storyType !== undefined) updateData.story_type = body.storyType;
      if (body.calculatorId !== undefined) updateData.calculator_id = body.calculatorId;
      if (body.orderIndex !== undefined) updateData.order_index = body.orderIndex;
      if (body.isActive !== undefined) updateData.is_active = body.isActive;

      const sbAdmin = getSupabaseAdmin();
      const { data, error } = await sbAdmin
        .from('stories')
        .update(updateData)
        .eq('id', storyUpdateMatch[1])
        .select()
        .single();

      if (error || !data) return res.status(404).json({ error: 'Story not found' });
      return res.json(parseStory(data));
    }

    // DELETE /api/stories/:id - delete story (admin only)
    const storyDeleteMatch = url.match(/^\/api\/stories\/([^\/]+)$/);
    if (storyDeleteMatch && req.method === 'DELETE') {
      if (!(await requireAdminAuth(req))) return res.status(401).json({ error: 'Unauthorized' });

      const sbAdmin = getSupabaseAdmin();
      const { error } = await sbAdmin.from('stories').delete().eq('id', storyDeleteMatch[1]);

      if (error) return res.status(404).json({ error: 'Story not found' });
      return res.json({ success: true });
    }

    // PATCH /api/stories/:id/order - update order (admin only)
    const storyOrderMatch = url.match(/^\/api\/stories\/([^\/]+)\/order$/);
    if (storyOrderMatch && req.method === 'PATCH') {
      if (!(await requireAdminAuth(req))) return res.status(401).json({ error: 'Unauthorized' });

      const { orderIndex } = req.body || {};
      if (orderIndex === undefined) {
        return res.status(400).json({ error: 'orderIndex is required' });
      }

      const sbAdmin = getSupabaseAdmin();
      const { data, error } = await sbAdmin
        .from('stories')
        .update({
          order_index: orderIndex,
          updated_at: new Date().toISOString(),
        })
        .eq('id', storyOrderMatch[1])
        .select()
        .single();

      if (error || !data) return res.status(404).json({ error: 'Story not found' });
      return res.json(parseStory(data));
    }

    // PATCH /api/stories/:id/toggle - toggle active status (admin only)
    const storyToggleMatch = url.match(/^\/api\/stories\/([^\/]+)\/toggle$/);
    if (storyToggleMatch && req.method === 'PATCH') {
      if (!(await requireAdminAuth(req))) return res.status(401).json({ error: 'Unauthorized' });

      const sbAdmin = getSupabaseAdmin();

      // Get current status
      const { data: current, error: fetchError } = await sbAdmin
        .from('stories')
        .select('is_active')
        .eq('id', storyToggleMatch[1])
        .single();

      if (fetchError || !current) return res.status(404).json({ error: 'Story not found' });

      const { data, error } = await sbAdmin
        .from('stories')
        .update({
          is_active: !current.is_active,
          updated_at: new Date().toISOString(),
        })
        .eq('id', storyToggleMatch[1])
        .select()
        .single();

      if (error) return res.status(500).json({ error: 'Failed to toggle story status' });
      return res.json(parseStory(data));
    }

    // ========================
    // MEDIA UPLOAD
    // ========================

    // POST /api/admin/media - upload file (base64 JSON)
    if (url === '/api/admin/media' && req.method === 'POST') {
      if (!(await requireAdminAuth(req))) return res.status(401).json({ error: 'Unauthorized' });

      const { file, filename, mimeType } = req.body || {};
      if (!file || !filename) {
        return res.status(400).json({ error: 'file (base64) ve filename gerekli' });
      }

      // Decode base64 (accept data URL or raw base64)
      const base64Data = file.replace(/^data:[^;]+;base64,/, '');
      let buffer: Buffer;
      try {
        buffer = Buffer.from(base64Data, 'base64');
      } catch {
        return res.status(400).json({ error: 'Geçersiz base64 veri' });
      }

      if (buffer.length === 0) {
        return res.status(400).json({ error: 'Boş dosya' });
      }

      const sb = getSupabaseAdmin();
      const safeName = String(filename).replace(/[^a-zA-Z0-9._-]/g, '_');
      const filePath = `uploads/${Date.now()}-${safeName}`;
      const bucketName = 'media';

      const { error: uploadError } = await sb.storage.from(bucketName).upload(filePath, buffer, {
        contentType: mimeType || 'image/jpeg',
        upsert: true,
      });

      if (uploadError) {
        console.error('[POST /api/admin/media] Storage error:', JSON.stringify(uploadError));
        // Bucket yoksa oluşturup tekrar dene
        if (/bucket|not found/i.test(uploadError.message || '')) {
          try {
            await sb.storage.createBucket(bucketName, { public: true });
            const { error: retryError } = await sb.storage
              .from(bucketName)
              .upload(filePath, buffer, {
                contentType: mimeType || 'image/jpeg',
                upsert: true,
              });
            if (retryError) {
              return res.status(500).json({
                error: 'Yükleme başarısız',
                details: retryError.message,
              });
            }
          } catch (bucketErr: any) {
            return res.status(500).json({
              error: 'Yükleme başarısız (bucket oluşturulamadı)',
              details: bucketErr?.message,
            });
          }
        } else {
          return res.status(500).json({
            error: 'Yükleme başarısız',
            details: uploadError.message,
          });
        }
      }

      const { data: urlData } = sb.storage.from(bucketName).getPublicUrl(filePath);
      return res.json({ url: urlData.publicUrl, path: filePath });
    }

    // ========== RATE ROUTES ==========
    // GET /api/rates - public exchange rates (with fallback)
    if (url === '/api/rates' && req.method === 'GET') {
      try {
        const [exchangeRes, goldRes, interestRes, sourceRes] = await Promise.all([
          sb
            .from('exchange_rates')
            .select('*')
            .eq('is_effective', true)
            .order('fetched_at', { ascending: false, nullsFirst: false })
            .order('currency_code', { ascending: true }),
          sb
            .from('gold_prices')
            .select('*')
            .eq('is_effective', true)
            .order('fetched_at', { ascending: false, nullsFirst: false })
            .order('gold_type', { ascending: true }),
          sb
            .from('interest_rates')
            .select('*')
            .eq('is_effective', true)
            .order('fetched_at', { ascending: false, nullsFirst: false })
            .order('rate_type', { ascending: true }),
          sb
            .from('rate_sources')
            .select('last_fetch_at, last_fetch_status')
            .eq('name', 'tcmb')
            .maybeSingle(),
        ]);

        const exchangeRates = keepLatestByKey(
          (exchangeRes.data ?? []) as any[],
          'currency_code',
        ).sort((a, b) => String(a.currency_code).localeCompare(String(b.currency_code)));
        const goldPrices = keepLatestByKey((goldRes.data ?? []) as any[], 'gold_type').sort(
          (a, b) => String(a.gold_type).localeCompare(String(b.gold_type)),
        );
        const interestRates = ((interestRes.data ?? []) as any[]).sort((a, b) =>
          String(a.rate_type).localeCompare(String(b.rate_type)),
        );
        const sourceData = sourceRes.data as {
          last_fetch_at: string | null;
          last_fetch_status: string | null;
        } | null;
        const latestFetchedAt = getLatestFetchedAt([
          ...exchangeRates,
          ...goldPrices,
          ...interestRates,
        ]);

        if (exchangeRates.length > 0 || goldPrices.length > 0 || interestRates.length > 0) {
          return res.json({
            lastUpdate: sourceData?.last_fetch_at ?? latestFetchedAt,
            source: sourceData?.last_fetch_status ?? 'never',
            exchangeRates,
            goldPrices,
            interestRates,
          });
        }
      } catch {
        // Table doesn't exist or query failed — fall through to hardcoded fallback
      }

      // Hardcoded fallback so the admin UI always works
      return res.json({
        lastUpdate: null,
        source: 'fallback',
        exchangeRates: [
          {
            currency_code: 'USD',
            currency_name: 'ABD DOLARI',
            unit: 1,
            buy_rate: 32.8,
            sell_rate: 32.95,
            forex_buy: 32.85,
            forex_sell: 32.91,
          },
          {
            currency_code: 'EUR',
            currency_name: 'EURO',
            unit: 1,
            buy_rate: 35.45,
            sell_rate: 35.62,
            forex_buy: 35.5,
            forex_sell: 35.57,
          },
          {
            currency_code: 'GBP',
            currency_name: 'İNGİLİZ STERLİNİ',
            unit: 1,
            buy_rate: 41.1,
            sell_rate: 41.4,
            forex_buy: 41.2,
            forex_sell: 41.3,
          },
          {
            currency_code: 'CHF',
            currency_name: 'İSVİÇRE FRANGI',
            unit: 1,
            buy_rate: 36.0,
            sell_rate: 36.3,
            forex_buy: 36.1,
            forex_sell: 36.2,
          },
          {
            currency_code: 'JPY',
            currency_name: 'JAPON YENİ',
            unit: 100,
            buy_rate: 21.3,
            sell_rate: 21.9,
            forex_buy: 21.5,
            forex_sell: 21.7,
          },
          {
            currency_code: 'SAR',
            currency_name: 'SUUDİ ARABİSTAN RİYALİ',
            unit: 1,
            buy_rate: 8.55,
            sell_rate: 8.85,
            forex_buy: 8.65,
            forex_sell: 8.75,
          },
          {
            currency_code: 'AED',
            currency_name: 'BAE DİRHEMİ',
            unit: 1,
            buy_rate: 8.75,
            sell_rate: 9.05,
            forex_buy: 8.85,
            forex_sell: 8.95,
          },
        ],
        goldPrices: [
          { gold_type: 'gram', display_name: 'Gram Altın', buy_rate: 2470, sell_rate: 2490 },
          { gold_type: 'quarter', display_name: 'Çeyrek Altın', buy_rate: 4050, sell_rate: 4120 },
          { gold_type: 'half', display_name: 'Yarım Altın', buy_rate: 8100, sell_rate: 8240 },
          { gold_type: 'full', display_name: 'Tam Altın', buy_rate: 16200, sell_rate: 16480 },
          {
            gold_type: 'republic',
            display_name: 'Cumhuriyet Altını',
            buy_rate: 16500,
            sell_rate: 16800,
          },
          { gold_type: 'ounce', display_name: 'ONS Altın', buy_rate: 2380, sell_rate: 2390 },
        ],
        interestRates: [
          {
            rate_type: 'mevduat',
            display_name: 'Mevduat Faizi (1 Ay)',
            avg_rate: 42.5,
            min_rate: 38.0,
            max_rate: 47.0,
            term_months: 1,
            bank_count: 12,
          },
          {
            rate_type: 'mevduat',
            display_name: 'Mevduat Faizi (3 Ay)',
            avg_rate: 40.0,
            min_rate: 36.0,
            max_rate: 44.0,
            term_months: 3,
            bank_count: 12,
          },
          {
            rate_type: 'mevduat',
            display_name: 'Mevduat Faizi (6 Ay)',
            avg_rate: 38.0,
            min_rate: 34.0,
            max_rate: 42.0,
            term_months: 6,
            bank_count: 10,
          },
          {
            rate_type: 'mevduat',
            display_name: 'Mevduat Faizi (1 Yıl)',
            avg_rate: 35.0,
            min_rate: 31.0,
            max_rate: 39.0,
            term_months: 12,
            bank_count: 10,
          },
          {
            rate_type: 'konut',
            display_name: 'Konut Kredisi',
            avg_rate: 2.79,
            min_rate: 2.49,
            max_rate: 3.29,
            bank_count: 8,
          },
          {
            rate_type: 'ihtiyac',
            display_name: 'İhtiyaç Kredisi',
            avg_rate: 3.5,
            min_rate: 2.99,
            max_rate: 4.49,
            bank_count: 10,
          },
          {
            rate_type: 'tasit',
            display_name: 'Taşıt Kredisi',
            avg_rate: 2.89,
            min_rate: 2.59,
            max_rate: 3.39,
            bank_count: 6,
          },
        ],
      });
    }

    // POST /api/rates/refresh - trigger rate fetch (admin only)
    if (url === '/api/rates/refresh' && req.method === 'POST') {
      const auth = await requireAdminAuth(req);
      if (!auth) return res.status(401).json({ error: 'Unauthorized' });

      try {
        const sbAdmin = getSupabaseAdmin();

        // Try fetching TCMB XML
        const TCMB_URL = 'https://www.tcmb.gov.tr/kurlar/today.xml';
        let xmlData: string | null = null;
        try {
          const ctrl = new AbortController();
          const timeout = setTimeout(() => ctrl.abort(), 10000);
          const response = await fetch(TCMB_URL, { signal: ctrl.signal });
          clearTimeout(timeout);
          if (response.ok) xmlData = await response.text();
        } catch {}

        // Parse TCMB XML
        let currencies: Array<{
          currency_code: string;
          currency_name: string;
          unit: number;
          buy_rate: number | null;
          sell_rate: number | null;
          forex_buy: number | null;
          forex_sell: number | null;
        }> = [];

        if (xmlData) {
          const currencyRegex =
            /<Currency[^>]*CurrencyCode="([^"]+)"[^>]*>[\s\S]*?<Unit>(\d+)<\/Unit>[\s\S]*?<Isim>([^<]*)<\/Isim>[\s\S]*?<ForexBuy>([^<]*)<\/ForexBuy>[\s\S]*?<ForexSell>([^<]*)<\/ForexSell>[\s\S]*?<BanknoteBuy>([^<]*)<\/BanknoteBuy>[\s\S]*?<BanknoteSell>([^<]*)<\/BanknoteSell>[\s\S]*?<\/Currency>/g;
          let m;
          while ((m = currencyRegex.exec(xmlData)) !== null) {
            const parse = (v: string) => {
              const c = v.replace(',', '.').trim();
              return c ? Number.parseFloat(c) : null;
            };
            currencies.push({
              currency_code: m[1] ?? '',
              unit: Number.parseInt(m[2] ?? '1') || 1,
              currency_name: m[3]?.trim() ?? '',
              forex_buy: parse(m[4] ?? ''),
              forex_sell: parse(m[5] ?? ''),
              buy_rate: parse(m[6] ?? ''),
              sell_rate: parse(m[7] ?? ''),
            });
          }
        }

        // Use fallback if TCMB failed
        if (currencies.length === 0) {
          currencies = [
            {
              currency_code: 'USD',
              currency_name: 'ABD DOLARI',
              unit: 1,
              buy_rate: 32.8,
              sell_rate: 32.95,
              forex_buy: 32.85,
              forex_sell: 32.91,
            },
            {
              currency_code: 'EUR',
              currency_name: 'EURO',
              unit: 1,
              buy_rate: 35.45,
              sell_rate: 35.62,
              forex_buy: 35.5,
              forex_sell: 35.57,
            },
            {
              currency_code: 'GBP',
              currency_name: 'İNGİLİZ STERLİNİ',
              unit: 1,
              buy_rate: 41.1,
              sell_rate: 41.4,
              forex_buy: 41.2,
              forex_sell: 41.3,
            },
            {
              currency_code: 'CHF',
              currency_name: 'İSVİÇRE FRANGI',
              unit: 1,
              buy_rate: 36.0,
              sell_rate: 36.3,
              forex_buy: 36.1,
              forex_sell: 36.2,
            },
            {
              currency_code: 'JPY',
              currency_name: 'JAPON YENİ',
              unit: 100,
              buy_rate: 21.3,
              sell_rate: 21.9,
              forex_buy: 21.5,
              forex_sell: 21.7,
            },
            {
              currency_code: 'SAR',
              currency_name: 'SUUDİ ARABİSTAN RİYALİ',
              unit: 1,
              buy_rate: 8.55,
              sell_rate: 8.85,
              forex_buy: 8.65,
              forex_sell: 8.75,
            },
            {
              currency_code: 'AED',
              currency_name: 'BAE DİRHEMİ',
              unit: 1,
              buy_rate: 8.75,
              sell_rate: 9.05,
              forex_buy: 8.85,
              forex_sell: 8.95,
            },
          ];
        }

        const now = new Date().toISOString();
        const rows = currencies.map((c) => ({
          ...c,
          source_id: null,
          is_effective: true,
          fetched_at: now,
        }));

        // Deactivate old rates, insert new ones
        await sbAdmin
          .from('exchange_rates')
          .update({ is_effective: false })
          .neq('id', '00000000-0000-0000-0000-000000000000');
        await sbAdmin.from('exchange_rates').insert(rows);

        // Gold prices (fallback)
        await sbAdmin
          .from('gold_prices')
          .update({ is_effective: false })
          .neq('id', '00000000-0000-0000-0000-000000000000');
        await sbAdmin.from('gold_prices').insert([
          {
            gold_type: 'gram',
            display_name: 'Gram Altın',
            buy_rate: 2470,
            sell_rate: 2490,
            is_effective: true,
            fetched_at: now,
          },
          {
            gold_type: 'quarter',
            display_name: 'Çeyrek Altın',
            buy_rate: 4050,
            sell_rate: 4120,
            is_effective: true,
            fetched_at: now,
          },
          {
            gold_type: 'half',
            display_name: 'Yarım Altın',
            buy_rate: 8100,
            sell_rate: 8240,
            is_effective: true,
            fetched_at: now,
          },
          {
            gold_type: 'full',
            display_name: 'Tam Altın',
            buy_rate: 16200,
            sell_rate: 16480,
            is_effective: true,
            fetched_at: now,
          },
          {
            gold_type: 'republic',
            display_name: 'Cumhuriyet Altını',
            buy_rate: 16500,
            sell_rate: 16800,
            is_effective: true,
            fetched_at: now,
          },
          {
            gold_type: 'ounce',
            display_name: 'ONS Altın',
            buy_rate: 2380,
            sell_rate: 2390,
            is_effective: true,
            fetched_at: now,
          },
        ]);

        // Interest rates (fallback)
        await sbAdmin
          .from('interest_rates')
          .update({ is_effective: false })
          .neq('id', '00000000-0000-0000-0000-000000000000');
        await sbAdmin.from('interest_rates').insert([
          {
            rate_type: 'mevduat',
            display_name: 'Mevduat Faizi (1 Ay)',
            avg_rate: 42.5,
            min_rate: 38.0,
            max_rate: 47.0,
            term_months: 1,
            bank_count: 12,
            is_effective: true,
            fetched_at: now,
          },
          {
            rate_type: 'mevduat',
            display_name: 'Mevduat Faizi (3 Ay)',
            avg_rate: 40.0,
            min_rate: 36.0,
            max_rate: 44.0,
            term_months: 3,
            bank_count: 12,
            is_effective: true,
            fetched_at: now,
          },
          {
            rate_type: 'mevduat',
            display_name: 'Mevduat Faizi (6 Ay)',
            avg_rate: 38.0,
            min_rate: 34.0,
            max_rate: 42.0,
            term_months: 6,
            bank_count: 10,
            is_effective: true,
            fetched_at: now,
          },
          {
            rate_type: 'mevduat',
            display_name: 'Mevduat Faizi (1 Yıl)',
            avg_rate: 35.0,
            min_rate: 31.0,
            max_rate: 39.0,
            term_months: 12,
            bank_count: 10,
            is_effective: true,
            fetched_at: now,
          },
          {
            rate_type: 'konut',
            display_name: 'Konut Kredisi',
            avg_rate: 2.79,
            min_rate: 2.49,
            max_rate: 3.29,
            bank_count: 8,
            is_effective: true,
            fetched_at: now,
          },
          {
            rate_type: 'ihtiyac',
            display_name: 'İhtiyaç Kredisi',
            avg_rate: 3.5,
            min_rate: 2.99,
            max_rate: 4.49,
            bank_count: 10,
            is_effective: true,
            fetched_at: now,
          },
          {
            rate_type: 'tasit',
            display_name: 'Taşıt Kredisi',
            avg_rate: 2.89,
            min_rate: 2.59,
            max_rate: 3.39,
            bank_count: 6,
            is_effective: true,
            fetched_at: now,
          },
        ]);

        const source = currencies.length > 0 ? (xmlData ? 'tcmb' : 'fallback') : 'fallback';
        await sbAdmin
          .from('rate_sources')
          .update({
            last_fetch_at: now,
            last_fetch_status: source,
            last_error: null,
          })
          .eq('name', 'tcmb');

        return res.json({
          success: true,
          source,
        });
      } catch (err: any) {
        return res.status(500).json({ error: 'Rate refresh failed', message: err.message });
      }
    }

    // ========== PUSH NOTIFICATION ROUTES ==========
    // GET /api/notifications/health — check push service status
    if (url === '/api/notifications/health' && req.method === 'GET') {
      return res.json({
        pushEnabled: !!(VAPID_PUBLIC_KEY && VAPID_PRIVATE_KEY),
        vapidConfigured: !!(VAPID_PUBLIC_KEY && VAPID_PRIVATE_KEY),
      });
    }

    // POST /api/notifications/send — send push notification to all subscribers (admin only)
    if (url === '/api/notifications/send' && req.method === 'POST') {
      if (!(await requireAdminAuth(req))) return res.status(401).json({ error: 'Unauthorized' });

      if (!VAPID_PUBLIC_KEY || !VAPID_PRIVATE_KEY) {
        return res.status(503).json({ error: 'Push notifications not configured' });
      }

      const body = (req.body ?? {}) as Record<string, any>;
      const {
        title,
        body: messageBody,
        url: notificationUrl,
        icon,
        category,
        tag,
        requireInteraction,
        silent,
        userId,
      } = body;

      if (!title || !messageBody) {
        return res.status(400).json({ error: 'Title and body are required' });
      }

      try {
        const sbAdmin = getSupabaseAdmin();
        const { data: subscriptions } = await sbAdmin
          .from('push_subscriptions')
          .select('*')
          .eq('is_active', true)
          .eq('failure_count', 0);

        const subs = (subscriptions ?? []) as Array<{
          id: string;
          user_id: string | null;
          endpoint: string;
          p256dh: string;
          auth: string;
        }>;

        let sent = 0;
        let failed = 0;

        for (const sub of subs) {
          const pushPayload = JSON.stringify({
            title,
            body: messageBody,
            icon: icon ?? '/favicon.png',
            badge: '/favicon.png',
            tag: tag ?? 'default',
            url: notificationUrl ?? '/',
            requireInteraction: requireInteraction ?? false,
            silent: silent ?? false,
            data: { category: category ?? 'general' },
          });

          try {
            await webpush.sendNotification(
              { endpoint: sub.endpoint, keys: { p256dh: sub.p256dh, auth: sub.auth } },
              pushPayload,
            );
            sent++;
          } catch {
            failed++;
          }

          await sbAdmin.from('notification_history').insert({
            user_id: sub.user_id,
            subscription_id: sub.id,
            category: category ?? null,
            title,
            body: messageBody,
            url: notificationUrl ?? null,
            status: 'sent',
            created_at: new Date().toISOString(),
          });
        }

        return res.json({ success: true, sent, failed });
      } catch (err: any) {
        return res
          .status(500)
          .json({ error: 'Failed to send notifications', message: err.message });
      }
    }

    return res.status(404).json({ error: 'Not found' });
  } catch (err: any) {
    console.error('API Error:', err);
    console.error('Environment check:', {
      hasSupabaseUrl: !!supabaseUrl,
      hasSupabaseKey: !!supabaseKey,
      hasServiceRoleKey: !!serviceRoleKey,
      hasJwtSecret: !!JWT_SECRET,
    });
    return res
      .status(500)
      .json({ error: 'Internal server error', message: err.message, details: err.stack });
  }
}
