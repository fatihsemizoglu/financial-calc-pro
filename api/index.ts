import type { VercelRequest, VercelResponse } from '@vercel/node';
import { createClient } from '@supabase/supabase-js';
import * as crypto from 'crypto';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcrypt';
import webpush from 'web-push';
import { XMLParser } from 'fast-xml-parser';
import {
  BEYANNAMELER,
  getOccurrencesInYear,
  getPeriodLabel,
  getPeriodFilter,
} from '../shared/tax-calendar-data.js';
import { logger } from '../server/lib/logger.js';
import { evaluateFormulas, parseFormula } from '../shared/formulaEngine.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load environment variables for local development
// Vercel production has them pre-configured
// Try multiple paths for different environments
const envPaths = [
  path.resolve(process.cwd(), '.env.local'),
  path.resolve(process.cwd(), '.env'),
  path.resolve(__dirname, '.env.local'),
  path.resolve(__dirname, '.env'),
  path.resolve(__dirname, '..', '.env.local'),
  path.resolve(__dirname, '..', '.env'),
  path.resolve(__dirname, '..', '..', '.env.local'),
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
  logger.warn('.env file not found, using environment variables from Vercel');
}

function formatDateForTCMB(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

const xmlParser = new XMLParser({
  ignoreAttributes: false,
  attributeNamePrefix: '@_',
});

const RESMI_GAZETE_HOSTS = ['https://resmigazete.gov.tr', 'https://www.resmigazete.gov.tr'];
const RESMI_GAZETE_TIMEOUT_MS = 8000;

function stripHtmlTags(input: string): string {
  return input
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function extractLinksFromHtml(htmlText: string) {
  const anchors: Array<{ href: string; text: string }> = [];
  const anchorRegex =
    /<a\s+[^>]*href\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))[^>]*>([\s\S]*?)<\/a>/gi;
  let match: RegExpExecArray | null = null;

  while ((match = anchorRegex.exec(htmlText))) {
    const href = match[1] || match[2] || match[3] || '';
    const rawText = match[4] || '';
    const cleanedText = stripHtmlTags(rawText).trim();

    if (!href || !cleanedText) continue;
    anchors.push({ href, text: cleanedText });
  }

  return anchors;
}

async function fetchResmiGazeteHtml(path: string, headers: Record<string, string>) {
  const errors: Array<{ url: string; message: string }> = [];

  for (const baseUrl of RESMI_GAZETE_HOSTS) {
    try {
      const url = `${baseUrl}${path}`;
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), RESMI_GAZETE_TIMEOUT_MS);

      const response = await fetch(url, { method: 'GET', headers, signal: controller.signal });
      clearTimeout(timeoutId);

      if (!response.ok) {
        errors.push({ url, message: `HTTP ${response.status}` });
        continue;
      }

      const htmlText = await response.text();
      return { htmlText, url };
    } catch (error: any) {
      const msg = error?.message ?? String(error);
      errors.push({ url: baseUrl + path, message: msg });
      logger.error('Resmi Gazete fetch attempt failed:', { url: baseUrl + path, message: msg });
    }
  }

  throw new Error(
    `All Resmi Gazete fetch attempts failed: ${errors.map((e) => `${e.url} -> ${e.message}`).join('; ')}`,
  );
}
const supabaseUrl = process.env.SUPABASE_URL || '';
const supabaseKey = process.env.SUPABASE_ANON_KEY || '';

// Log credentials presence for debugging
if (!supabaseUrl || !supabaseKey) {
  logger.error('VERCEL API: Missing Supabase credentials', {
    supabaseUrl: !!supabaseUrl,
    supabaseKey: !!supabaseKey,
  });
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
    logger.error('Missing SUPABASE_URL or SUPABASE_ANON_KEY', {
      supabaseUrl: !!supabaseUrl,
      supabaseKey: !!supabaseKey,
    });
  }
  // NOTE: Uses service-role key to bypass RLS. Auth is enforced in
  // application code via verifyAccessToken() on admin routes. This is a
  // known security debt — a proper refactor should create user-scoped
  // clients with the request JWT to enforce RLS at the database level.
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
    viewCount: row.view_count ?? 0,
  };
}

function parseCalculationSummary(row: Record<string, any>) {
  return {
    id: row.id,
    categoryId: row.category_id,
    title: row.title,
    slug: row.slug,
    description: row.description,
    featured: row.featured ?? false,
    badge: row.badge,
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
    imageUrl: row.image_url,
    mainImage: row.image_url,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    viewCount: row.view_count ?? 0,
  };
}

function getSupabaseAdmin() {
  if (!serviceRoleKey) {
    logger.error('SUPABASE_SERVICE_ROLE_KEY is not set');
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

function parseJsonBlob(value: unknown): unknown {
  let current = value;
  // Express stores an already-stringified payload with JSON.stringify again.
  for (let i = 0; i < 2 && typeof current === 'string'; i += 1) {
    try {
      current = JSON.parse(current);
    } catch {
      break;
    }
  }
  return current ?? null;
}

function parseSettings(row: Record<string, any>) {
  const themeSettings = parseJsonBlob(row.theme_settings);
  let faviconFromTheme: string | null = null;
  if (themeSettings && typeof themeSettings === 'object' && !Array.isArray(themeSettings)) {
    const faviconUrl = (themeSettings as { faviconUrl?: unknown }).faviconUrl;
    if (typeof faviconUrl === 'string') faviconFromTheme = faviconUrl;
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
            .replace(/__THEME__=\S*/g, '')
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
    themeSettings: themeSettings ?? readThemeMarker(row.meta_description),
  };
}

function readThemeMarker(meta: unknown): unknown {
  if (typeof meta !== 'string') return null;
  const match = meta.match(/__THEME__=(\S+)/);
  if (!match?.[1]) return null;
  try {
    return parseJsonBlob(decodeURIComponent(match[1]));
  } catch {
    return null;
  }
}

function withThemeMarker(meta: string, themeJson: string | null): string {
  const cleaned = meta
    .replace(/__THEME__=\S*/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  if (!themeJson) return cleaned;
  const encoded = encodeURIComponent(themeJson);
  return cleaned ? `${cleaned} __THEME__=${encoded}` : `__THEME__=${encoded}`;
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
    logger.warn('[CORS] Request from unknown origin:', origin);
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

// Basit in-memory login rate limiter (serverless instance bazli).
// Not: Vercel Lambda'lar arasi paylasim yok; tam kapsam icin Upstash/Redis tabanli
// limiter (rate-limiter-flexible Redis) kullanilmali. Bu, instance icinde brute-force
// hizini dusuren ilk savunma hattidir.
const loginAttempts = new Map<string, { count: number; resetAt: number }>();
const LOGIN_RATE_WINDOW_MS = 15 * 60 * 1000;
const LOGIN_RATE_MAX = 10;

function checkLoginRateLimit(req: VercelRequest): boolean {
  const fwd =
    (req.headers['x-forwarded-for'] as string | undefined)?.split(',')[0]?.trim() ||
    req.socket?.remoteAddress ||
    'unknown';
  const now = Date.now();
  const entry = loginAttempts.get(fwd);
  if (!entry || entry.resetAt < now) {
    loginAttempts.set(fwd, { count: 1, resetAt: now + LOGIN_RATE_WINDOW_MS });
    return true;
  }
  entry.count += 1;
  return entry.count <= LOGIN_RATE_MAX;
}

async function requireAdminAuth(
  req: VercelRequest,
): Promise<{ userId: string; role: string } | null> {
  const checkToken = async (token: string): Promise<{ userId: string; role: string } | null> => {
    // 1. Try custom JWT first (HS256 signed with JWT_SECRET)
    const customDecoded = verifyAccessToken(token);
    if (customDecoded) {
      if (customDecoded.role === 'admin') {
        return { userId: customDecoded.userId, role: 'admin' };
      }
      return null;
    }

    // 2. Cryptographically verify Supabase Auth session token
    try {
      const sbAdmin = getSupabaseAdmin();
      const {
        data: { user },
        error: authError,
      } = await sbAdmin.auth.getUser(token);

      if (authError || !user) return null;

      // Authoritative role lookup from users table (SECURITY: never trust user_metadata)
      const { data: dbUser } = await sbAdmin
        .from('users')
        .select('id, role')
        .eq('id', user.id)
        .single();

      const authoritativeRole = dbUser?.role || (user.app_metadata?.role as string);
      if (authoritativeRole === 'admin') {
        return { userId: user.id, role: 'admin' };
      }
      return null;
    } catch {
      return null;
    }
  };

  // Check cookie first
  const cookies = parseCookies(req.headers.cookie);
  const cookieToken = cookies.accessToken || cookies.access_token;
  if (cookieToken) {
    const admin = await checkToken(cookieToken);
    if (admin) return admin;
  }

  // Fallback: check Authorization header
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const token = authHeader.slice(7).trim();
    return await checkToken(token);
  }

  return null;
}

function generateId(): string {
  return crypto.randomUUID();
}

const MAX_B64_DECODED_SIZE = 1024 * 1024;
const MAX_B64_RECURSION_DEPTH = 10;

// Add this here to decode Base64 payload from client bypassing WAF
function decodeWafPayload(data: any, depth = 0): any {
  if (data === null || data === undefined) return data;
  if (depth > MAX_B64_RECURSION_DEPTH) return data;
  if (typeof data === 'string') {
    if (data.startsWith('B64:')) {
      const encoded = data.substring(4);
      if (encoded.length > MAX_B64_DECODED_SIZE * 1.5) return data;
      try {
        const decoded = Buffer.from(encoded, 'base64').toString('utf-8');
        if (decoded.length > MAX_B64_DECODED_SIZE) return data;
        return decoded;
      } catch {
        return data;
      }
    }
    return data;
  }
  if (Array.isArray(data)) {
    return data.map((item) => decodeWafPayload(item, depth + 1));
  }
  if (typeof data === 'object') {
    const decoded: Record<string, unknown> = {};
    for (const key of Object.keys(data as object)) {
      // SECURITY: Protect against prototype pollution (CWE-1321)
      if (key === '__proto__' || key === 'constructor' || key === 'prototype') {
        continue;
      }
      decoded[key] = decodeWafPayload(data[key], depth + 1);
    }
    return decoded;
  }
  return data;
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  logger.info('[HANDLER] Method:', req.method, 'URL:', req.url);

  setCorsHeaders(req, res);

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  // Log incoming body preview for debugging
  if (['POST', 'PATCH', 'PUT', 'DELETE'].includes(req.method || '')) {
    logger.info('[HANDLER] Processing mutating request');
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
      logger.error('Body parse error:', e);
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
    // Vercel Cron: kisisel vergi hatirlatici push gonderimi (gunluk).
    // Yalnizca Vercel'in cron istekleri (x-vercel-cron header'i) tetikleyebilir.
    if (url === '/api/cron/process-user-tax-reminders' && req.method === 'GET') {
      const cronHeader = req.headers['x-vercel-cron'];
      const authHeader = req.headers.authorization;
      const cronSecret = process.env.CRON_SECRET;
      const isVercelCron = cronHeader === '1' || cronHeader === 'true';
      const isSecretMatch = cronSecret && authHeader === `Bearer ${cronSecret}`;

      if (!isVercelCron && !isSecretMatch) {
        return res.status(401).json({ error: 'Unauthorized' });
      }

      const { processUserTaxReminders } = await import('../server/lib/user-tax-reminders.js');
      const result = await processUserTaxReminders();
      logger.info('[Cron:UserTaxReminders]', result);
      return res.json({ success: true, ...result });
    }

    if ((url === '/sitemap.xml' || url === '/api/sitemap.xml') && req.method === 'GET') {
      const sb = getSupabase();
      const siteUrl =
        process.env.BASE_URL || process.env.SITE_URL || 'https://financialcalcpro.vercel.app';
      const currentDate = new Date().toISOString().split('T')[0];

      try {
        const [catsRes, calcsRes, blogRes] = await Promise.all([
          sb.from('categories').select('slug, updated_at, created_at'),
          sb.from('calculations').select('slug, updated_at, created_at').eq('is_active', true),
          sb.from('blog_posts').select('slug, updated_at, created_at').eq('published', true),
        ]);

        const staticPages = [
          { loc: siteUrl, changefreq: 'daily', priority: '1.0' },
          { loc: `${siteUrl}/hesaplamalar`, changefreq: 'daily', priority: '0.9' },
          { loc: `${siteUrl}/blog`, changefreq: 'daily', priority: '0.9' },
          { loc: `${siteUrl}/vergi-takvimi`, changefreq: 'weekly', priority: '0.8' },
          { loc: `${siteUrl}/mali-parametreler`, changefreq: 'weekly', priority: '0.8' },
          { loc: `${siteUrl}/tcmb-kurlar`, changefreq: 'daily', priority: '0.8' },
          { loc: `${siteUrl}/tufe-endeks`, changefreq: 'monthly', priority: '0.8' },
          { loc: `${siteUrl}/yif-endeks`, changefreq: 'monthly', priority: '0.8' },
          { loc: `${siteUrl}/tuik-istatistik`, changefreq: 'monthly', priority: '0.8' },
          { loc: `${siteUrl}/birim-donusum`, changefreq: 'monthly', priority: '0.7' },
          { loc: `${siteUrl}/editor-picks`, changefreq: 'weekly', priority: '0.7' },
          { loc: `${siteUrl}/hakkimizda`, changefreq: 'monthly', priority: '0.6' },
          { loc: `${siteUrl}/ekibimiz`, changefreq: 'monthly', priority: '0.6' },
          { loc: `${siteUrl}/iletisim`, changefreq: 'monthly', priority: '0.6' },
          { loc: `${siteUrl}/gizlilik`, changefreq: 'yearly', priority: '0.3' },
          { loc: `${siteUrl}/kullanim`, changefreq: 'yearly', priority: '0.3' },
          { loc: `${siteUrl}/kvkk`, changefreq: 'yearly', priority: '0.3' },
          { loc: `${siteUrl}/cerez`, changefreq: 'yearly', priority: '0.3' },
        ];

        const catPages = (catsRes.data || []).map((cat: any) => ({
          loc: `${siteUrl}/kategori/${cat.slug}`,
          lastmod: (cat.updated_at || cat.created_at || currentDate).split('T')[0],
          changefreq: 'weekly',
          priority: '0.8',
        }));

        const calcPages = (calcsRes.data || []).map((calc: any) => ({
          loc: `${siteUrl}/hesaplama/${calc.slug}`,
          lastmod: (calc.updated_at || calc.created_at || currentDate).split('T')[0],
          changefreq: 'monthly',
          priority: '0.9',
        }));

        const blogPages = (blogRes.data || []).map((post: any) => ({
          loc: `${siteUrl}/blog/${post.slug}`,
          lastmod: (post.updated_at || post.created_at || currentDate).split('T')[0],
          changefreq: 'weekly',
          priority: '0.7',
        }));

        const allUrls = [...staticPages, ...catPages, ...calcPages, ...blogPages];

        const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${allUrls
  .map(
    (u) => `  <url>
    <loc>${u.loc}</loc>
    <lastmod>${(u as any).lastmod || currentDate}</lastmod>
    <changefreq>${u.changefreq}</changefreq>
    <priority>${u.priority}</priority>
  </url>`,
  )
  .join('\n')}
</urlset>`;

        res.setHeader('Content-Type', 'application/xml; charset=utf-8');
        res.setHeader('Cache-Control', 'public, max-age=3600, s-maxage=86400');
        return res.send(xml);
      } catch (sitemapErr: any) {
        logger.error('Sitemap generation error:', sitemapErr);
        return res
          .status(500)
          .json({ error: 'Sitemap oluşturulamadı', message: sitemapErr.message });
      }
    }

    if (url === '/feed.xml' && req.method === 'GET') {
      const sb = getSupabase();
      const siteUrl =
        process.env.BASE_URL || process.env.SITE_URL || 'https://financialcalcpro.vercel.app';
      try {
        const blogRes = await sb
          .from('blog_posts')
          .select('slug, title, excerpt, description, featured_image, created_at')
          .eq('published', true)
          .order('created_at', { ascending: false })
          .limit(20);

        const currentDate = new Date().toUTCString();
        const items = (blogRes.data || [])
          .map((post: any) => {
            const postUrl = `${siteUrl}/blog/${post.slug}`;
            let item = `\n    <item>
    <title><![CDATA[${post.title}]]></title>
    <description><![CDATA[${post.excerpt || post.description || ''}]]></description>
    <link>${postUrl}</link>
    <guid>${postUrl}</guid>
    <pubDate>${post.created_at ? new Date(post.created_at).toUTCString() : currentDate}</pubDate>
    <author>info@financialcalcpro.com (FinancialCalcPro)</author>`;
            if (post.featured_image) {
              item += `\n    <enclosure url="${post.featured_image}" type="image/jpeg"/>`;
            }
            item += `\n    </item>`;
            return item;
          })
          .join('\n');

        const rss = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:content="http://purl.org/rss/1.0/modules/content/" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>FinancialCalcPro Blog</title>
    <description>Finansal hesaplama, muhasebe ve yatırım konularında güncel bilgiler</description>
    <link>${siteUrl}/blog</link>
    <atom:link href="${siteUrl}/feed.xml" rel="self" type="application/rss+xml"/>
    <language>tr-TR</language>
    <lastBuildDate>${currentDate}</lastBuildDate>
    <generator>FinancialCalcPro RSS Generator</generator>${items}
  </channel>
</rss>`;

        res.setHeader('Content-Type', 'application/rss+xml; charset=utf-8');
        res.setHeader('Cache-Control', 'public, max-age=900, s-maxage=3600');
        return res.send(rss);
      } catch (feedErr: any) {
        logger.error('RSS generation error:', feedErr);
        // Degraded mode: still serve a valid empty feed instead of a 500.
        const rss = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0"><channel><title>FinancialCalcPro Blog</title><link>${siteUrl}/blog</link><language>tr-TR</language></channel></rss>`;
        res.setHeader('Content-Type', 'application/rss+xml; charset=utf-8');
        return res.send(rss);
      }
    }

    if (url === '/api/health') {
      const sb = getSupabase();
      // Test Supabase connection
      let supabaseStatus = 'unknown';
      try {
        const { error } = await sb.from('calculations').select('count').limit(1);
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

    // Debug endpoint (yalnızca development — production'da kapatılır)
    if (url === '/api/debug-request') {
      if (process.env.NODE_ENV === 'production') {
        return res.status(404).json({ error: 'Not found' });
      }
      logger.info('Debug request received:', {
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
        logger.error('Failed to fetch categories:', error);
        return res
          .status(500)
          .json({ error: 'Failed to fetch categories', details: error?.message ?? String(error) });
      }
      // Categories rarely change — serve from Vercel edge cache (hot path:
      // header mega menu + footer query this on every page load).
      res.setHeader(
        'Cache-Control',
        'public, max-age=0, s-maxage=600, stale-while-revalidate=3600',
      );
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
      const summary = query.summary === 'true';
      const selectColumns = summary
        ? 'id, category_id, title, slug, description, featured, badge, sort_order, meta_title, meta_description, keywords, image_url, created_at, updated_at, view_count'
        : '*';
      let queryBuilder = sb.from('calculations').select(selectColumns);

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
        logger.error('Failed to fetch calculations:', error);
        return res.status(500).json({
          error: 'Failed to fetch calculations',
          details: error?.message ?? String(error),
        });
      }

      // Fetch categories for enrichment
      const { data: cats } = await sb.from('categories').select('id, name');
      const catMap = new Map((cats || []).map((c: any) => [c.id, c.name]));

      const parser = summary ? parseCalculationSummary : parseCalculation;
      const calcs = (data || []).map(parser).map((calc: any) => ({
        ...calc,
        category: calc.categoryId ? catMap.get(calc.categoryId) || null : null,
      }));

      // Short edge cache: hot public path; keeps admin edits visible within a
      // minute while absorbing traffic spikes via stale-while-revalidate.
      res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=60, stale-while-revalidate=300');
      return res.json(calcs);
    }

    // GET /api/calculations/recent
    if (url === '/api/calculations/recent' && req.method === 'GET') {
      const limit = parseInt(query.limit as string, 10) || 6;
      const summary = query.summary === 'true';
      const selectColumns = summary
        ? 'id, category_id, title, slug, description, featured, badge, sort_order, meta_title, meta_description, keywords, image_url, created_at, updated_at, view_count'
        : '*';
      const { data, error } = await sb
        .from('calculations')
        .select(selectColumns)
        .order('created_at', { ascending: false })
        .limit(limit);

      if (error) return res.json([]);

      const { data: cats } = await sb.from('categories').select('id, name');
      const catMap = new Map((cats || []).map((c: any) => [c.id, c.name]));

      const parser = summary ? parseCalculationSummary : parseCalculation;
      const calcs = (data || []).map(parser).map((calc: any) => ({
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

    // GET /api/calculations/:slug  (or :id — admin edit needs the full row
    // including custom_html, which list endpoints intentionally omit)
    const calcMatch = url.match(/^\/api\/calculations\/([^/]+)$/);
    if (calcMatch && req.method === 'GET') {
      const key = decodeURIComponent(calcMatch[1] ?? '');
      let data: Record<string, any> | null = null;

      const bySlug = await sb.from('calculations').select('*').eq('slug', key).single();
      if (!bySlug.error && bySlug.data) {
        data = bySlug.data;
      } else if (/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(key)) {
        // Admin edit passes a UUID — fetch the full row by id
        const byId = await sb.from('calculations').select('*').eq('id', key).single();
        if (!byId.error && byId.data) data = byId.data;
      }

      if (!data) return res.status(404).json({ error: 'Calculation not found' });
      // Slug-based reads (public site + embed widgets) are CDN-cacheable.
      // UUID keys are only used by the admin editor and must stay fresh.
      if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(key)) {
        res.setHeader('Cache-Control', 'public, max-age=60, stale-while-revalidate=600');
      }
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

    // POST /api/calculations/:slug/view - increment view count
    const calcViewMatch = url.match(/^\/api\/calculations\/([^/]+)\/view$/);
    if (calcViewMatch && req.method === 'POST') {
      const adminSb = getSupabaseAdmin();
      const { data: existing, error: existingError } = await adminSb
        .from('calculations')
        .select('view_count')
        .eq('slug', calcViewMatch[1])
        .single();
      if (existingError || !existing)
        return res.status(404).json({ error: 'Calculation not found' });
      const currentCount = (existing as any).view_count || 0;
      const newCount = currentCount + 1;
      await adminSb
        .from('calculations')
        .update({ view_count: newCount, updated_at: new Date().toISOString() })
        .eq('slug', calcViewMatch[1]);
      return res.json({ viewCount: newCount });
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
      const categoryId = (blogCatMatch[1] || '').replace(/[,().\\]/g, '');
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

      let themeJson: string | null | undefined;
      if (body.themeSettings !== undefined) {
        if (body.themeSettings == null || body.themeSettings === '') {
          themeJson = null;
        } else if (typeof body.themeSettings === 'string') {
          themeJson = body.themeSettings;
        } else {
          themeJson = JSON.stringify(body.themeSettings);
        }
        updateData.theme_settings = themeJson;
      }

      updateData.updated_at = new Date().toISOString();

      let { data, error } = await sbAdmin
        .from('site_settings')
        .update(updateData)
        .eq('id', currentSettings.id)
        .select()
        .single();

      const missingThemeColumn =
        !!error &&
        (error.code === 'PGRST204' ||
          (typeof error.message === 'string' && error.message.includes('theme_settings')));

      if (missingThemeColumn && themeJson !== undefined) {
        delete updateData.theme_settings;
        let metaDesc =
          typeof updateData.meta_description === 'string' ? updateData.meta_description : '';
        if (
          body.metaDescription === undefined &&
          body.favicon === undefined &&
          body.faviconUrl === undefined
        ) {
          const { data: existingRow } = await sbAdmin
            .from('site_settings')
            .select('meta_description')
            .eq('id', currentSettings.id)
            .single();
          metaDesc = existingRow?.meta_description || '';
        }
        updateData.meta_description = withThemeMarker(metaDesc, themeJson);
        const retry = await sbAdmin
          .from('site_settings')
          .update(updateData)
          .eq('id', currentSettings.id)
          .select()
          .single();
        data = retry.data;
        error = retry.error;
      }

      if (error) {
        logger.error('Settings update error:', error);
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
      if (!checkLoginRateLimit(req)) {
        return res.status(429).json({ error: 'Too many login attempts. Try again later.' });
      }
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
      } else {
        logger.warn('Rejected login for user without password_hash', { username });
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
      if (!checkLoginRateLimit(req)) {
        return res.status(429).json({ error: 'Too many login attempts. Try again later.' });
      }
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
      } else {
        logger.warn('Rejected login for user without password_hash', { username });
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

    // GET /api/admin/moderation-counts — pending comments + unread feedback (sidebar badges)
    if (url === '/api/admin/moderation-counts' && req.method === 'GET') {
      if (!(await requireAdminAuth(req))) return res.status(401).json({ error: 'Unauthorized' });
      const sb = getSupabaseAdmin();

      const [pendingComments, unreadFeedback] = await Promise.all([
        sb.from('comments').select('id', { count: 'exact', head: true }).eq('approved', false),
        sb.from('feedback').select('id', { count: 'exact', head: true }).eq('is_read', false),
      ]);

      if (pendingComments.error) {
        logger.error('Failed to count pending comments:', pendingComments.error.message);
      }
      if (unreadFeedback.error) {
        logger.error('Failed to count unread feedback:', unreadFeedback.error.message);
      }

      return res.json({
        pendingComments: pendingComments.count ?? 0,
        unreadFeedback: unreadFeedback.count ?? 0,
      });
    }

    // Health check for Supabase admin access (yalnızca admin — backend detayı sızdırır)
    if (url === '/api/health-supabase' && req.method === 'GET') {
      const adminAuth = await requireAdminAuth(req);
      if (!adminAuth) {
        return res.status(401).json({ error: 'Unauthorized' });
      }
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
      const query = sb.from('comments').select('*').order('created_at', { ascending: false });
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
          logger.error('[Comments] Insert error:', JSON.stringify(insertError));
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
        logger.error('[Comments] Unexpected error:', e);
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

    // GET /api/feedback - list all feedback (admin/moderator only — PII içerir)
    if (url === '/api/feedback' && req.method === 'GET') {
      const auth = await requireAdminAuth(req);
      if (!auth || (auth.role !== 'admin' && auth.role !== 'moderator')) {
        return res.status(401).json({ error: 'Unauthorized' });
      }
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
      const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(email));
      if (!emailOk) {
        return res.status(400).json({ error: 'Geçerli bir e-posta adresi giriniz' });
      }
      const nameOk = String(name).trim().length >= 2 && String(name).length <= 200;
      const messageOk = String(message).trim().length >= 5 && String(message).length <= 5000;
      if (!nameOk || !messageOk) {
        return res.status(400).json({ error: 'Geçersiz alan uzunlukları' });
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
        logger.error('[Calc Create] Supabase error:', JSON.stringify(error));
        logger.error('[Calc Create] Insert data:', JSON.stringify(insertData));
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
        logger.error('[PATCH /api/calculations/:id] Supabase error:', JSON.stringify(error));
        logger.error('[PATCH /api/calculations/:id] Calculation ID:', calcUpdateMatch[1]);
        logger.error('[PATCH /api/calculations/:id] Update data keys:', Object.keys(updateData));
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
      logger.info('[POST /api/blog] Request received');
      logger.info('[POST /api/blog] Raw body type:', typeof req.body);
      logger.info('[POST /api/blog] Body keys:', Object.keys(req.body || {}));

      // Check authorization
      const auth = await requireAdminAuth(req);
      logger.info('[POST /api/blog] Auth result:', auth ? 'authenticated' : 'not authenticated');

      if (!auth) {
        logger.info('[POST /api/blog] Authorization failed - checking token');
        const cookies = parseCookies(req.headers.cookie);
        if (cookies.accessToken) {
          const token = cookies.accessToken;
          logger.info('[POST /api/blog] Token preview:', token.substring(0, 50) + '...');
        }
        return res.status(401).json({ error: 'Unauthorized - oturum açık değil' });
      }

      const body = req.body || {};
      logger.info('Blog POST body:', JSON.stringify(body).slice(0, 500));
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
        logger.error('Blog insert error:', error);
        logger.error('Insert data:', insertData);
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
        logger.error('Blog update error:', error);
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
        logger.error('Blog delete error:', error);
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
        logger.error('User creation error:', error);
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
        logger.error('Analytics track error:', err);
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
      logger.info('[GET Related Articles] Calculator ID:', calculatorId);

      // Step 1: Get related article mappings
      const { data: relatedData, error: relatedError } = await sb
        .from('calculator_related_articles')
        .select('*')
        .eq('calculator_id', calculatorId)
        .order('sort_order', { ascending: true });

      if (relatedError) {
        logger.error('[GET Related Articles] Error fetching mappings:', relatedError);
        return res.status(500).json({ error: 'Failed to fetch related articles' });
      }

      if (!relatedData || relatedData.length === 0) {
        logger.info('[GET Related Articles] No articles found');
        return res.json([]);
      }

      logger.info('[GET Related Articles] Found', relatedData.length, 'mappings');

      // Step 2: Get blog post details
      const blogPostIds = relatedData.map((r: any) => r.blog_post_id);
      logger.info('[GET Related Articles] Blog post IDs:', blogPostIds);

      const { data: blogPosts, error: blogError } = await sb
        .from('blog_posts')
        .select('id, title, slug, excerpt, featured_image, category_slug')
        .in('id', blogPostIds);

      if (blogError) {
        logger.error('[GET Related Articles] Error fetching blog posts:', blogError);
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

      logger.info('[GET Related Articles] ✅ Returning', articles.length, 'articles');
      return res.json(articles);
    }

    // POST /api/calculations/:id/related-articles (Admin only)
    if (relatedArticlesMatch && req.method === 'POST') {
      if (!(await requireAdminAuth(req))) return res.status(401).json({ error: 'Unauthorized' });

      const calculatorId = relatedArticlesMatch[1];
      const { blogPostIds } = req.body || {};

      logger.info('[POST Related Articles] Calculator ID:', calculatorId);
      logger.info('[POST Related Articles] Blog Post IDs:', blogPostIds);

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

        logger.info('[POST Related Articles] Inserting', inserts.length, 'articles');
        const { error } = await sbAdmin.from('calculator_related_articles').insert(inserts);

        if (error) {
          logger.error('[POST Related Articles] Insert error:', error);
          return res
            .status(500)
            .json({ error: 'Failed to save related articles', details: error.message });
        }

        logger.info('[POST Related Articles] ✅ Successfully saved', inserts.length, 'articles');
      }

      return res.json({ success: true });
    }

    // DELETE /api/related-articles/:id (Admin only)
    const relatedArticleDeleteMatch = url.match(/^\/api\/related-articles\/([^/]+)$/);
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
      logger.info('[Stories] GET /api/stories - fetching active stories');
      const sb = getSupabase();
      logger.info('[Stories] Supabase client created, URL:', supabaseUrl ? '✅' : '❌');

      const { data, error } = await sb
        .from('stories')
        .select('*')
        .eq('is_active', true)
        .order('order_index', { ascending: true });

      if (error) {
        logger.error('[Stories] Fetch error:', JSON.stringify(error));
        return res.status(500).json({ error: 'Failed to fetch stories', details: error.message });
      }

      logger.info('[Stories] Found', (data || []).length, 'active stories');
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
        logger.error('[Stories Admin] Fetch error:', error);
        return res.status(500).json({ error: 'Failed to fetch stories' });
      }

      return res.json((data || []).map(parseStory));
    }

    // GET /api/stories/:id - get single story
    const storyMatch = url.match(/^\/api\/stories\/([^/]+)$/);
    if (storyMatch && req.method === 'GET') {
      const sb = getSupabase();
      const { data, error } = await sb.from('stories').select('*').eq('id', storyMatch[1]).single();

      if (error || !data) return res.status(404).json({ error: 'Story not found' });
      return res.json(parseStory(data));
    }

    // POST /api/stories - create story (admin only)
    if (url === '/api/stories' && req.method === 'POST') {
      logger.info('[Stories] POST /api/stories - creating story');
      const auth = await requireAdminAuth(req);
      logger.info(
        '[Stories] Auth result:',
        auth ? `userId=${auth.userId}, role=${auth.role}` : '❌ Unauthorized',
      );
      if (!auth) return res.status(401).json({ error: 'Unauthorized' });

      const body = req.body || {};
      logger.info('[Stories] Request body:', JSON.stringify(body).slice(0, 200));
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
      logger.info('[Stories] Inserting:', JSON.stringify(newStory).slice(0, 200));

      const { data, error } = await sbAdmin.from('stories').insert([newStory]).select().single();

      if (error) {
        logger.error('[Stories] Create error:', JSON.stringify(error));
        return res.status(500).json({ error: 'Failed to create story', details: error.message });
      }

      logger.info('[Stories] Created story:', data?.id);
      return res.status(201).json(parseStory(data));
    }

    // PUT /api/stories/:id - update story (admin only)
    const storyUpdateMatch = url.match(/^\/api\/stories\/([^/]+)$/);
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
    const storyDeleteMatch = url.match(/^\/api\/stories\/([^/]+)$/);
    if (storyDeleteMatch && req.method === 'DELETE') {
      if (!(await requireAdminAuth(req))) return res.status(401).json({ error: 'Unauthorized' });

      const sbAdmin = getSupabaseAdmin();
      const { error } = await sbAdmin.from('stories').delete().eq('id', storyDeleteMatch[1]);

      if (error) return res.status(404).json({ error: 'Story not found' });
      return res.json({ success: true });
    }

    // PATCH /api/stories/:id/order - update order (admin only)
    const storyOrderMatch = url.match(/^\/api\/stories\/([^/]+)\/order$/);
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
    const storyToggleMatch = url.match(/^\/api\/stories\/([^/]+)\/toggle$/);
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
        logger.error('[POST /api/admin/media] Storage error:', JSON.stringify(uploadError));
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

    // ========== PUSH NOTIFICATION ROUTES ==========
    // GET /api/notifications/health — check push service status
    if (url === '/api/notifications/health' && req.method === 'GET') {
      return res.json({
        pushEnabled: !!(VAPID_PUBLIC_KEY && VAPID_PRIVATE_KEY),
        vapidConfigured: !!(VAPID_PUBLIC_KEY && VAPID_PRIVATE_KEY),
      });
    }

    // GET /api/notifications/vapid-public-key — public key for push subscribing
    if (url === '/api/notifications/vapid-public-key' && req.method === 'GET') {
      if (!VAPID_PUBLIC_KEY) {
        return res.status(503).json({
          error: 'PUSH_NOT_CONFIGURED',
          message: 'Push notifications are not configured on this server',
        });
      }
      return res.json({ publicKey: VAPID_PUBLIC_KEY });
    }

    // POST /api/notifications/subscribe — persist a browser push subscription
    if (url === '/api/notifications/subscribe' && req.method === 'POST') {
      const body = (req.body ?? {}) as Record<string, any>;
      const { endpoint, p256dh, auth, userAgent, deviceLabel } = body;

      if (!endpoint || typeof endpoint !== 'string') {
        return res.status(400).json({ error: 'endpoint is required' });
      }
      if (!p256dh || !auth) {
        return res.status(400).json({ error: 'p256dh and auth keys are required' });
      }

      let userId: string | null = null;
      const bearer =
        typeof req.headers.authorization === 'string'
          ? req.headers.authorization.replace('Bearer ', '').trim()
          : '';
      if (bearer) {
        try {
          // 3-part Supabase JWT: validate claims via the auth server.
          if (bearer.split('.').length === 3) {
            const sbAuth = getSupabase();
            const { data } = await sbAuth.auth.getUser(bearer);
            userId = data.user?.id ?? null;
          } else {
            // Custom JWT (2 parts)
            const decoded = verifyAccessToken(bearer);
            userId = decoded?.userId ?? null;
          }
        } catch {
          // Auth is optional for subscriptions
        }
      }

      try {
        const sbAdmin = getSupabaseAdmin();
        const now = new Date().toISOString();
        const { data, error } = await sbAdmin
          .from('push_subscriptions')
          .upsert(
            {
              endpoint,
              p256dh,
              auth,
              user_id: userId,
              user_agent: userAgent ?? null,
              device_label: deviceLabel ?? null,
              is_active: true,
              failure_count: 0,
              last_seen_at: now,
              updated_at: now,
            },
            { onConflict: 'endpoint', ignoreDuplicates: false },
          )
          .select('id')
          .single();

        if (error) throw error;
        return res.status(201).json({ success: true, subscriptionId: data?.id });
      } catch (err: any) {
        logger.error('Failed to save subscription:', err.message);
        return res.status(500).json({ error: 'Failed to save subscription', message: err.message });
      }
    }

    // DELETE /api/notifications/subscribe?endpoint=... — remove a subscription
    if (url === '/api/notifications/subscribe' && req.method === 'DELETE') {
      const delEndpoint = query.endpoint;
      if (!delEndpoint || typeof delEndpoint !== 'string') {
        return res.status(400).json({ error: 'Missing endpoint query parameter' });
      }
      try {
        const sbAdmin = getSupabaseAdmin();
        await sbAdmin.from('push_subscriptions').delete().eq('endpoint', delEndpoint);
        return res.json({ success: true });
      } catch (err: any) {
        logger.error('Failed to remove subscription:', err.message);
        return res
          .status(500)
          .json({ error: 'Failed to remove subscription', message: err.message });
      }
    }

    // GET /api/notifications/preferences — current preferences (or defaults)
    if (url === '/api/notifications/preferences' && req.method === 'GET') {
      let prefUserId: string | null = null;
      const getBearer =
        typeof req.headers.authorization === 'string'
          ? req.headers.authorization.replace('Bearer ', '').trim()
          : '';
      if (getBearer) {
        try {
          if (getBearer.split('.').length === 3) {
            const sbAuth = getSupabase();
            const { data } = await sbAuth.auth.getUser(getBearer);
            prefUserId = data.user?.id ?? null;
          } else {
            const decoded = verifyAccessToken(getBearer);
            prefUserId = decoded?.userId ?? null;
          }
        } catch {
          // Ignore auth errors; return defaults
        }
      }

      try {
        const sbAdmin = getSupabaseAdmin();
        let row: Record<string, any> | null = null;
        if (prefUserId) {
          const { data, error } = await sbAdmin
            .from('notification_preferences')
            .select('*')
            .eq('user_id', prefUserId)
            .maybeSingle();
          if (!error) row = data;
        }
        if (row) return res.json(row);

        return res.json({
          push_enabled: true,
          cat_central_bank: true,
          cat_tax_reminders: true,
          cat_legal_updates: true,
          cat_market_news: true,
          cat_calculation_updates: true,
          cat_blog_posts: true,
          cat_marketing: false,
          quiet_hours_enabled: false,
          quiet_hours_start: '22:00',
          quiet_hours_end: '08:00',
          timezone: 'Europe/Istanbul',
        });
      } catch (err: any) {
        logger.error('Failed to load preferences:', err.message);
        return res.status(500).json({ error: 'Failed to load preferences', message: err.message });
      }
    }

    // PUT /api/notifications/preferences — upsert current preferences
    if (url === '/api/notifications/preferences' && req.method === 'PUT') {
      let putUserId: string | null = null;
      const putBearer =
        typeof req.headers.authorization === 'string'
          ? req.headers.authorization.replace('Bearer ', '').trim()
          : '';
      if (putBearer) {
        try {
          if (putBearer.split('.').length === 3) {
            const sbAuth = getSupabase();
            const { data } = await sbAuth.auth.getUser(putBearer);
            putUserId = data.user?.id ?? null;
          } else {
            const decoded = verifyAccessToken(putBearer);
            putUserId = decoded?.userId ?? null;
          }
        } catch {
          // Continue without auth
        }
      }

      const PREFERENCE_KEYS = [
        'push_enabled',
        'cat_central_bank',
        'cat_tax_reminders',
        'cat_legal_updates',
        'cat_market_news',
        'cat_calculation_updates',
        'cat_blog_posts',
        'cat_marketing',
        'quiet_hours_enabled',
        'quiet_hours_start',
        'quiet_hours_end',
        'timezone',
      ] as const;

      const bodyPrefs = (req.body ?? {}) as Record<string, unknown>;
      const updates: Record<string, unknown> = {};
      for (const key of PREFERENCE_KEYS) {
        if (key in bodyPrefs && bodyPrefs[key] !== undefined) updates[key] = bodyPrefs[key];
      }

      // Validate quiet-hours time format when provided
      const timeRe = /^\d{2}:\d{2}(:\d{2})?$/;
      for (const k of ['quiet_hours_start', 'quiet_hours_end'] as const) {
        if (k in updates && typeof updates[k] === 'string' && !timeRe.test(updates[k] as string)) {
          return res.status(400).json({ error: `${k} must match HH:mm` });
        }
      }
      if (Object.keys(updates).length === 0) {
        return res.status(400).json({ error: 'No valid preference fields provided' });
      }

      try {
        const sbAdmin = getSupabaseAdmin();
        const { data, error } = await sbAdmin
          .from('notification_preferences')
          .upsert(
            { ...updates, user_id: putUserId, updated_at: new Date().toISOString() },
            { onConflict: 'user_id' },
          )
          .select()
          .single();

        if (error) throw error;
        return res.json(data);
      } catch (err: any) {
        logger.error('Failed to save preferences:', err.message);
        return res.status(500).json({ error: 'Failed to save preferences', message: err.message });
      }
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

        // ── Respect user preferences (category opt-outs + quiet hours) ──
        const SEND_CATEGORY_TO_PREFS: Record<string, string[]> = {
          update: ['cat_calculation_updates', 'cat_legal_updates', 'cat_blog_posts'],
          reminder: ['cat_tax_reminders'],
          promotion: ['cat_marketing'],
        };
        const relevantCols = category ? SEND_CATEGORY_TO_PREFS[category] : undefined;

        const prefUserIds = [...new Set(subs.map((s) => s.user_id).filter(Boolean))] as string[];
        const prefsMap = new Map<string, Record<string, any>>();
        if (prefUserIds.length > 0) {
          try {
            const { data: prefRows } = await sbAdmin
              .from('notification_preferences')
              .select('*')
              .in('user_id', prefUserIds);
            for (const row of prefRows ?? []) {
              if (row.user_id) prefsMap.set(row.user_id, row);
            }
          } catch {
            // Fail-open: deliver to everyone rather than dropping silently
          }
        }

        const isInQuietHours = (prefs: Record<string, any>): boolean => {
          if (!prefs.quiet_hours_enabled || !prefs.quiet_hours_start || !prefs.quiet_hours_end) {
            return false;
          }
          let current = '';
          try {
            current = new Intl.DateTimeFormat('en-GB', {
              timeZone: prefs.timezone || 'Europe/Istanbul',
              hour: '2-digit',
              minute: '2-digit',
              hourCycle: 'h23',
            }).format(new Date());
          } catch {
            return false;
          }
          const toMin = (s: string): number => {
            const parts = s.split(':').map(Number);
            const h = parts[0];
            const m = parts[1] ?? 0;
            return h !== undefined && Number.isFinite(h) && Number.isFinite(m) ? h * 60 + m : NaN;
          };
          const cur = toMin(current);
          const start = toMin(prefs.quiet_hours_start);
          const end = toMin(prefs.quiet_hours_end);
          if ([cur, start, end].some((v) => Number.isNaN(v))) return false;
          return start <= end ? cur >= start && cur < end : cur >= start || cur < end;
        };

        const shouldSkip = (sub: (typeof subs)[number]): 'category' | 'quiet' | null => {
          if (!sub.user_id) return null; // anonymous device — opt-in delivery
          const prefs = prefsMap.get(sub.user_id);
          if (!prefs) return null; // no saved prefs → defaults all-on

          if (prefs.push_enabled === false) return 'category';

          if (
            relevantCols &&
            relevantCols.length > 0 &&
            relevantCols.every((col) => prefs[col] === false)
          ) {
            return 'category';
          }

          if (isInQuietHours(prefs)) return 'quiet';
          return null;
        };

        let sent = 0;
        let failed = 0;
        let skippedCategory = 0;
        let skippedQuietHours = 0;

        for (const sub of subs) {
          const skipReason = shouldSkip(sub);
          if (skipReason === 'category') {
            skippedCategory++;
            continue;
          }
          if (skipReason === 'quiet') {
            skippedQuietHours++;
            continue;
          }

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

        return res.json({ success: true, sent, failed, skippedCategory, skippedQuietHours });
      } catch (err: any) {
        return res
          .status(500)
          .json({ error: 'Failed to send notifications', message: err.message });
      }
    }

    // GET /api/newsletter/tax-calendar?year=YYYY
    if (url === '/api/newsletter/tax-calendar' && req.method === 'GET') {
      const yearParam = Number(query.year);
      const year =
        Number.isFinite(yearParam) && yearParam >= 2020 && yearParam <= 2099
          ? yearParam
          : new Date().getFullYear();

      const beyannameler = BEYANNAMELER.map((b) => ({
        tax_type: b.tax_type,
        slug: b.slug,
        display_name: b.display_name,
        description: b.description,
        period_type: b.period_type,
        period_label: getPeriodLabel(b.period_type),
        period_filter: getPeriodFilter(b.period_type),
        category: b.category,
        color: b.color,
        icon: b.icon,
        link: b.link,
        notes: b.notes,
        occurrences: getOccurrencesInYear(b, year).map((d) => d.toISOString()),
      }));

      const periodLabels: Record<string, string> = {
        monthly: 'Aylık',
        quarterly: '3 Aylık',
        semi_annual: '6 Aylık',
        yearly: 'Yıllık',
        semi_monthly_first: '15 Günlük (İlk)',
        semi_monthly_second: '15 Günlük (Son)',
      };

      const now = new Date();
      const calendarData = BEYANNAMELER.map((b) => {
        let nextDue = '';
        const deadlines = b.deadline_dates || [];
        const firstDeadline = deadlines[0];
        if (firstDeadline) {
          const parts = firstDeadline.split('-').map(Number);
          const month = parts[0];
          const day = parts[1];
          if (month && day) {
            const thisYear = new Date(now.getFullYear(), month - 1, day);
            if (thisYear >= now) {
              nextDue = thisYear.toISOString();
            } else {
              const nextYearDate = new Date(now.getFullYear() + 1, month - 1, day);
              nextDue = nextYearDate.toISOString();
            }
          }
        }
        return {
          period: periodLabels[b.period_type] || b.period_type,
          name: b.display_name,
          dueDate: nextDue,
          tax_type: b.tax_type,
          deadline_dates: b.deadline_dates,
        };
      });

      return res.json({
        calendar: calendarData,
        beyannameler,
        upcoming: [],
        year,
      });
    }

    // ── User Tax Reminders (Phase 6) — kisisel push hatirlaticilari ──────────
    // Tum istekler X-Push-Endpoint header veya body.endpoint ile cihaz bazli
    // dogrulanir (push_subscriptions kaydi zorunlu).
    if (url === '/api/tax-reminders' && req.method === 'GET') {
      const rawEndpoint = req.headers['x-push-endpoint'];
      const endpoint = Array.isArray(rawEndpoint) ? rawEndpoint[0] : rawEndpoint;
      if (
        typeof endpoint !== 'string' ||
        endpoint.length < 10 ||
        endpoint.length > 1000 ||
        !endpoint.startsWith('https://')
      ) {
        return res.status(400).json({ error: 'Gecerli bir push aboneligi bulunamadi' });
      }

      const sb = getSupabase();
      const { data: sub } = await sb
        .from('push_subscriptions')
        .select('endpoint')
        .eq('endpoint', endpoint)
        .eq('is_active', true)
        .maybeSingle();
      if (!sub) {
        return res.status(400).json({ error: 'Push aboneligi bulunamadi' });
      }

      const { data: reminders, error } = await sb
        .from('user_tax_reminders')
        .select('*')
        .eq('endpoint', endpoint)
        .eq('is_active', true)
        .order('created_at', { ascending: false });

      if (error) {
        return res.status(500).json({ error: 'Hatirlaticilar yuklenemedi' });
      }
      return res.json({ reminders: reminders ?? [] });
    }

    if (url === '/api/tax-reminders' && req.method === 'POST') {
      const body = req.body as Record<string, any>;
      const rawEndpoint = body?.endpoint;
      const taxType = String(body?.taxType ?? '');
      const daysBefore = Number(body?.daysBefore ?? 3);

      if (
        typeof rawEndpoint !== 'string' ||
        rawEndpoint.length < 10 ||
        rawEndpoint.length > 1000 ||
        !rawEndpoint.startsWith('https://')
      ) {
        return res.status(400).json({ error: 'Gecersiz endpoint' });
      }
      if (!Number.isInteger(daysBefore) || daysBefore < 0 || daysBefore > 30) {
        return res.status(400).json({ error: 'daysBefore 0-30 arasi olmali' });
      }

      const def = BEYANNAMELER.find((b) => b.slug === taxType || b.tax_type === taxType);
      if (!def) {
        return res.status(400).json({ error: 'Bilinmeyen vergi turu' });
      }

      const sb = getSupabase();
      const { data: sub } = await sb
        .from('push_subscriptions')
        .select('endpoint, user_id')
        .eq('endpoint', rawEndpoint)
        .eq('is_active', true)
        .maybeSingle();
      if (!sub) {
        return res
          .status(400)
          .json({ error: 'Push aboneligi bulunamadi. Once bildirim izni verin.' });
      }

      const { data: reminder, error } = await sb
        .from('user_tax_reminders')
        .upsert(
          {
            endpoint: rawEndpoint,
            user_id: sub.user_id ?? null,
            tax_type: def.slug,
            display_name: def.display_name,
            days_before: daysBefore,
            link: def.link || null,
            is_active: true,
            updated_at: new Date().toISOString(),
          },
          { onConflict: 'endpoint,tax_type' },
        )
        .select()
        .single();

      if (error) {
        logger.error('[Vercel:UserTaxReminders] Upsert error:', error.message);
        return res.status(500).json({ error: 'Hatirlatici kaydedilemedi' });
      }
      return res.json({ success: true, reminder });
    }

    if (url.startsWith('/api/tax-reminders/') && req.method === 'DELETE') {
      const id = url.replace('/api/tax-reminders/', '').split('?')[0];
      const body = (req.body ?? {}) as Record<string, any>;
      const rawEndpoint = body.endpoint ?? req.headers['x-push-endpoint'];
      const endpoint = Array.isArray(rawEndpoint) ? rawEndpoint[0] : rawEndpoint;

      if (
        !id ||
        typeof endpoint !== 'string' ||
        endpoint.length < 10 ||
        !endpoint.startsWith('https://')
      ) {
        return res.status(400).json({ error: 'Gecersiz istek' });
      }

      const sb = getSupabase();
      const { data, error } = await sb
        .from('user_tax_reminders')
        .delete()
        .eq('id', id)
        .eq('endpoint', endpoint)
        .select('id');

      if (error) {
        return res.status(500).json({ error: 'Hatirlatici silinemedi' });
      }
      if (!data || data.length === 0) {
        return res.status(404).json({ error: 'Hatirlatici bulunamadi' });
      }
      return res.json({ success: true });
    }

    // GET /api/newsletter/tax-reminders
    if (url === '/api/newsletter/tax-reminders' && req.method === 'GET') {
      const now = new Date();
      const reminders: any[] = [];

      for (const tax of BEYANNAMELER) {
        const deadlines = tax.deadline_dates || [];
        if (!deadlines.length) continue;

        for (const d of deadlines) {
          const parts = d.split('-').map(Number);
          const month = parts[0];
          const day = parts[1];
          if (!month || !day) continue;

          let deadlineDate = new Date(now.getFullYear(), month - 1, day);

          if (deadlineDate < now) {
            deadlineDate = new Date(now.getFullYear() + 1, month - 1, day);
          }

          const diffMs = deadlineDate.getTime() - now.getTime();
          const daysUntil = Math.ceil(diffMs / (1000 * 60 * 60 * 24));

          if (daysUntil <= 60) {
            reminders.push({
              id: `${tax.tax_type}-${d}`,
              name: tax.display_name,
              dueDate: deadlineDate.toISOString(),
              description: tax.description,
              daysUntilDue: daysUntil,
              category: tax.category || 'vergi',
            });
          }
        }
      }

      reminders.sort((a, b) => a.daysUntilDue - b.daysUntilDue);

      return res.json(reminders);
    }

    // POST /api/newsletter/tax-reminders/process (admin only - no-op in Vercel)
    if (url === '/api/newsletter/tax-reminders/process' && req.method === 'POST') {
      return res.json({
        success: true,
        message: 'Hatırlatmalar işlendi',
        processed: 0,
      });
    }

    // GET /api/newsletter/campaigns (auth required) - paginated
    if (url === '/api/newsletter/campaigns' && req.method === 'GET') {
      const auth = await requireAdminAuth(req);
      if (!auth) {
        return res.status(401).json({ error: 'Unauthorized' });
      }

      const urlStr = req.url || '/';
      const urlObj = new URL(urlStr, `https://${req.headers.host || 'localhost'}`);
      const page = Math.max(1, parseInt(urlObj.searchParams.get('page') || '1', 10));
      const limit = Math.min(
        100,
        Math.max(1, parseInt(urlObj.searchParams.get('limit') || '15', 10)),
      );
      const offset = (page - 1) * limit;
      const status = urlObj.searchParams.get('status');
      const search = (urlObj.searchParams.get('search') || '').toLowerCase();

      const sb = getSupabaseAdmin();

      let query = sb
        .from('newsletter_campaigns')
        .select('*', { count: 'exact' })
        .order('created_at', { ascending: false })
        .range(offset, offset + limit - 1);

      if (status && status !== 'all') {
        query = query.eq('status', status);
      }

      const { data, error } = await query;

      if (error) {
        logger.error('Campaigns fetch error:', error);
        return res.status(500).json({ error: 'Kampanyalar alınamadı', details: error.message });
      }

      let filteredData = (data || []).map((row: Record<string, any>) => ({
        id: row.id,
        title: row.title,
        subject: row.subject,
        html_template: row.html_template,
        plain_text: row.plain_text,
        category: row.category,
        tags: row.tags,
        status: row.status,
        scheduled_at: row.scheduled_at,
        sent_at: row.sent_at,
        createdAt: row.created_at,
      }));

      if (search) {
        filteredData = filteredData.filter(
          (c) => c.title.toLowerCase().includes(search) || c.subject.toLowerCase().includes(search),
        );
      }

      // Frontend expects just an array (not {data, pagination})
      return res.json(filteredData);
    }

    // POST /api/newsletter/campaigns (auth required)
    if (url === '/api/newsletter/campaigns' && req.method === 'POST') {
      const auth = await requireAdminAuth(req);
      if (!auth) {
        return res.status(401).json({ error: 'Unauthorized' });
      }

      const { title, subject, html_template, plain_text, category, tags, scheduled_at } =
        req.body || {};

      if (!title || !subject || !html_template) {
        return res.status(400).json({ error: 'Title, subject and html_template are required' });
      }

      const sb = getSupabaseAdmin();
      const id = crypto.randomUUID();

      const { data, error } = await sb
        .from('newsletter_campaigns')
        .insert({
          id,
          title,
          subject,
          html_template,
          plain_text: plain_text || null,
          category: category || null,
          tags: tags || null,
          status: 'draft',
          scheduled_at: scheduled_at || null,
        })
        .select()
        .single();

      if (error) {
        logger.error('Campaign create error:', error);
        return res.status(500).json({ error: 'Kampanya oluşturulamadı', details: error.message });
      }

      return res.status(201).json({
        id: data.id,
        title: data.title,
        subject: data.subject,
        html_template: data.html_template,
        plain_text: data.plain_text,
        category: data.category,
        tags: data.tags,
        status: data.status,
        scheduled_at: data.scheduled_at,
        sent_at: data.sent_at,
        createdAt: data.created_at,
      });
    }

    // GET /api/newsletter/campaigns/stats (auth required)
    if (url === '/api/newsletter/campaigns/stats' && req.method === 'GET') {
      const cookies = parseCookies(req.headers.cookie);
      const token = cookies.accessToken;

      if (!token) {
        return res.status(401).json({ error: 'Unauthorized' });
      }

      const decoded = verifyAccessToken(token);
      if (!decoded) {
        return res.status(401).json({ error: 'Invalid token' });
      }

      const sb = getSupabaseAdmin();

      const { count: totalCampaigns } = await sb
        .from('newsletter_campaigns')
        .select('id', { count: 'exact', head: true });

      const { count: sentCampaigns } = await sb
        .from('newsletter_campaigns')
        .select('id', { count: 'exact', head: true })
        .eq('status', 'sent');

      const { count: activeSubscribers } = await sb
        .from('newsletter')
        .select('id', { count: 'exact', head: true })
        .eq('active', true)
        .is('unsubscribed_at', null);

      return res.json({
        totalCampaigns: totalCampaigns ?? 0,
        sentCampaigns: sentCampaigns ?? 0,
        activeSubscribers: activeSubscribers ?? 0,
      });
    }

    // POST /api/newsletter/campaigns/:id/send (auth required)
    const campaignSendMatch = url.match(/^\/api\/newsletter\/campaigns\/([^/]+)\/send$/);
    if (campaignSendMatch && req.method === 'POST') {
      const cookies = parseCookies(req.headers.cookie);
      const token = cookies.accessToken;

      if (!token) {
        return res.status(401).json({ error: 'Unauthorized' });
      }

      const decoded = verifyAccessToken(token);
      if (!decoded) {
        return res.status(401).json({ error: 'Invalid token' });
      }

      const campaignId = campaignSendMatch[1];
      const sb = getSupabaseAdmin();

      // Get campaign details
      const { data: campaign, error: fetchError } = await sb
        .from('newsletter_campaigns')
        .select('*')
        .eq('id', campaignId)
        .single();

      if (fetchError || !campaign) {
        return res.status(404).json({ error: 'Kampanya bulunamadı' });
      }

      // Update campaign status to sending
      await sb.from('newsletter_campaigns').update({ status: 'sending' }).eq('id', campaignId);

      // Get active subscribers
      const { data: subscribers } = await sb
        .from('newsletter')
        .select('id, email')
        .eq('active', true)
        .is('unsubscribed_at', null);

      if (!subscribers?.length) {
        await sb
          .from('newsletter_campaigns')
          .update({ status: 'sent', sent_at: new Date().toISOString(), total_recipients: 0 })
          .eq('id', campaignId);
        return res.json({ success: true, sent: 0, message: 'Aktif abone bulunamadı' });
      }

      // Try to send emails via Resend
      let sent = 0;
      let failed = 0;
      let resendAvailable = false;

      try {
        const { Resend } = await import('resend');
        const resendClient = new Resend(process.env.RESEND_API_KEY || '');
        const SITE_NAME = process.env.SITE_NAME || 'FinancialCalcPro';
        const SITE_EMAIL = process.env.SITE_EMAIL || 'onboarding@resend.dev';
        const FRONTEND_URL = process.env.FRONTEND_URL || 'https://financialcalcpro.vercel.app';

        for (const sub of subscribers) {
          try {
            const personalizedHtml = campaign.html_template
              .replace(/\{\{email\}\}/g, sub.email)
              .replace(/\{\{subscriber_id\}\}/g, sub.id);

            const fullHtml = `<!DOCTYPE html>
<html lang="tr">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#f1f5f9;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif">
  <table role="presentation" style="width:100%;max-width:600px;margin:0 auto;padding:20px">
    <tr><td style="background:white;border-radius:12px;padding:32px;box-shadow:0 1px 3px rgba(0,0,0,0.08)">
      ${personalizedHtml}
    </td></tr>
    <tr><td style="text-align:center;padding:20px;color:#94a3b8;font-size:12px">
      <p>© ${new Date().getFullYear()} ${SITE_NAME}. Tüm hakları saklıdır.</p>
      <p style="margin-top:4px"><a href="${FRONTEND_URL}" style="color:#6366f1;text-decoration:none">${FRONTEND_URL}</a></p>
    </td></tr>
  </table>
</body>
</html>`;

            await resendClient.emails.send({
              from: `${SITE_NAME} <${SITE_EMAIL}>`,
              to: sub.email,
              subject: campaign.subject,
              html: fullHtml,
            });

            // Log successful send
            await sb.from('campaign_sends').insert({
              campaign_id: campaignId,
              subscriber_id: sub.id,
              status: 'sent',
            });
            sent++;
          } catch (subErr: any) {
            logger.error(`[Campaign] Send error for ${sub.email}:`, subErr?.message);
            await sb.from('campaign_sends').insert({
              campaign_id: campaignId,
              subscriber_id: sub.id,
              status: 'failed',
              error: subErr?.message || 'unknown',
            });
            failed++;
          }
        }
        resendAvailable = true;
      } catch (err: any) {
        logger.error(
          '[Campaign] Resend not available, marking as sent without email delivery:',
          err?.message,
        );
      }

      await sb
        .from('newsletter_campaigns')
        .update({
          status: 'sent',
          sent_at: new Date().toISOString(),
          total_recipients: subscribers.length,
          success_count: sent,
          fail_count: failed,
        })
        .eq('id', campaignId);

      if (!resendAvailable) {
        return res.json({
          success: true,
          sent,
          failed,
          message:
            'Kampanya işaretlendi fakat e-posta servisi (Resend API) yapılandırılmamış. E-postalar gönderilemedi.',
        });
      }

      return res.json({
        success: true,
        sent,
        failed,
        message: `Kampanya gönderildi: ${sent} başarılı, ${failed} başarısız`,
      });
    }

    // PATCH /api/newsletter/campaigns/:id/status (auth required)
    const campaignStatusMatch = url.match(/^\/api\/newsletter\/campaigns\/([^/]+)\/status$/);
    if (campaignStatusMatch && req.method === 'PATCH') {
      const cookies = parseCookies(req.headers.cookie);
      const token = cookies.accessToken;

      if (!token) {
        return res.status(401).json({ error: 'Unauthorized' });
      }

      const decoded = verifyAccessToken(token);
      if (!decoded) {
        return res.status(401).json({ error: 'Invalid token' });
      }

      const campaignId = campaignStatusMatch[1];
      const { status } = req.body || {};

      if (!status) {
        return res.status(400).json({ error: 'Status is required' });
      }

      const sb = getSupabaseAdmin();
      await sb.from('newsletter_campaigns').update({ status }).eq('id', campaignId);

      return res.json({ success: true });
    }

    // GET /api/newsletter/queue/stats (auth required)
    if (url === '/api/newsletter/queue/stats' && req.method === 'GET') {
      const cookies = parseCookies(req.headers.cookie);
      const token = cookies.accessToken;

      if (!token) {
        return res.status(401).json({ error: 'Unauthorized' });
      }

      const decoded = verifyAccessToken(token);
      if (!decoded) {
        return res.status(401).json({ error: 'Invalid token' });
      }

      return res.json({
        pending: 0,
        processed: 0,
        failed: 0,
      });
    }

    // GET /api/newsletter/queue/redis-stats (auth required)
    if (url === '/api/newsletter/queue/redis-stats' && req.method === 'GET') {
      const cookies = parseCookies(req.headers.cookie);
      const token = cookies.accessToken;

      if (!token) {
        return res.status(401).json({ error: 'Unauthorized' });
      }

      const decoded = verifyAccessToken(token);
      if (!decoded) {
        return res.status(401).json({ error: 'Invalid token' });
      }

      return res.json({
        available: false,
        message: 'Redis not configured in Vercel environment',
      });
    }

    // POST /api/newsletter - Subscribe to newsletter
    if (url === '/api/newsletter' && req.method === 'POST') {
      const { email, source, tags } = req.body || {};

      if (!email || typeof email !== 'string' || !email.includes('@')) {
        return res.status(400).json({ error: 'Geçerli bir e-posta adresi giriniz' });
      }

      const sb = getSupabaseAdmin();

      const { data: existing } = await sb
        .from('newsletter')
        .select('id, active, unsubscribed_at')
        .eq('email', email)
        .maybeSingle();

      if (existing) {
        if (existing.active && !existing.unsubscribed_at) {
          return res.status(200).json({ message: 'Zaten abone oldunuz!', alreadySubscribed: true });
        }
        await sb
          .from('newsletter')
          .update({
            active: true,
            unsubscribed_at: null,
            source: source ?? null,
            tags: tags ?? null,
          })
          .eq('id', existing.id);
        return res.status(200).json({ message: 'Aboneliğiniz yenilendi!' });
      }

      const id = crypto.randomUUID();
      const unsubscribeToken = crypto.randomUUID();

      await sb.from('newsletter').insert({
        id,
        email,
        active: true,
        source: source ?? null,
        tags: tags ?? null,
        unsubscribe_token: unsubscribeToken,
      });

      return res.status(201).json({
        message: 'Bültene başarıyla abone oldunuz!',
        unsubscribe_token: unsubscribeToken,
      });
    }

    // POST /api/newsletter/unsubscribe
    if (url === '/api/newsletter/unsubscribe' && req.method === 'POST') {
      const { email, token } = req.body || {};

      if (!email || !token) {
        return res.status(400).json({ error: 'E-posta ve token gerekli' });
      }

      const sb = getSupabaseAdmin();

      const { data: sub } = await sb
        .from('newsletter')
        .select('id, unsubscribe_token')
        .eq('email', email)
        .maybeSingle();

      if (!sub) {
        return res.status(404).json({ error: 'Abone bulunamadı' });
      }

      if (sub.unsubscribe_token !== token) {
        return res.status(403).json({ error: 'Geçersiz token' });
      }

      await sb
        .from('newsletter')
        .update({
          active: false,
          unsubscribed_at: new Date().toISOString(),
        })
        .eq('id', sub.id);

      return res.json({ message: 'Aboneliğiniz iptal edildi.' });
    }

    // GET /api/newsletter/subscribers (auth required) - paginated
    if (url === '/api/newsletter/subscribers' && req.method === 'GET') {
      const auth = await requireAdminAuth(req);
      if (!auth) {
        return res.status(401).json({ error: 'Unauthorized' });
      }

      const urlStr = req.url || '/';
      const urlObj = new URL(urlStr, `https://${req.headers.host || 'localhost'}`);
      const page = Math.max(1, parseInt(urlObj.searchParams.get('page') || '1', 10));
      const limit = Math.min(
        100,
        Math.max(1, parseInt(urlObj.searchParams.get('limit') || '15', 10)),
      );
      const offset = (page - 1) * limit;
      const search = (urlObj.searchParams.get('search') || '').toLowerCase();

      const sb = getSupabaseAdmin();

      let query = sb
        .from('newsletter')
        .select('id, email, active, source, tags, unsubscribe_token, created_at, unsubscribed_at', {
          count: 'exact',
        })
        .order('created_at', { ascending: false })
        .range(offset, offset + limit - 1);

      if (search) {
        query = query.ilike('email', `%${search}%`);
      }

      const { data, error, count } = await query;

      if (error) {
        return res.status(500).json({ error: 'Failed to fetch subscribers' });
      }

      return res.json({
        data: (data || []).map((row: Record<string, any>) => ({
          id: row.id,
          email: row.email,
          active: row.active,
          source: row.source,
          tags: row.tags,
          unsubscribe_token: row.unsubscribe_token,
          createdAt: row.created_at,
          unsubscribed_at: row.unsubscribed_at,
        })),
        pagination: {
          page,
          limit,
          total: count ?? 0,
          totalPages: Math.ceil((count ?? 0) / limit),
        },
      });
    }

    // GET /api/newsletter/subscribers/count (public)
    if (url === '/api/newsletter/subscribers/count' && req.method === 'GET') {
      const sb = getSupabaseAdmin();
      const { count, error } = await sb
        .from('newsletter')
        .select('id', { count: 'exact', head: true })
        .eq('active', true)
        .is('unsubscribed_at', null);

      if (error) {
        return res.status(500).json({ error: 'Failed to get count' });
      }

      return res.json({ count: count ?? 0 });
    }

    // PATCH /api/newsletter/subscribers/:id/tags (auth required)
    const subscriberTagsMatch = url.match(/^\/api\/newsletter\/subscribers\/([^/]+)\/tags$/);
    if (subscriberTagsMatch && req.method === 'PATCH') {
      const cookies = parseCookies(req.headers.cookie);
      const token = cookies.accessToken;

      if (!token) {
        return res.status(401).json({ error: 'Unauthorized' });
      }

      const decoded = verifyAccessToken(token);
      if (!decoded) {
        return res.status(401).json({ error: 'Invalid token' });
      }

      const subscriberId = subscriberTagsMatch[1];
      const { tags } = req.body || {};

      if (!Array.isArray(tags)) {
        return res.status(400).json({ error: 'Tags must be an array' });
      }

      const sb = getSupabaseAdmin();
      const { error: updateError } = await sb
        .from('newsletter')
        .update({ tags })
        .eq('id', subscriberId);

      if (updateError) {
        return res.status(500).json({ error: 'Failed to update tags' });
      }

      return res.json({ success: true });
    }

    // GET /api/tcmb-rates?date=YYYY-MM-DD
    if (url === '/api/tcmb-rates' && req.method === 'GET') {
      try {
        const dateParam = query.date as string;
        const todayDate = new Date();
        let targetDate = dateParam ? new Date(dateParam) : new Date();

        if (isNaN(targetDate.getTime()) || targetDate > todayDate) {
          targetDate = todayDate;
        }

        const today = formatDateForTCMB(todayDate);
        const requestedDateStr = formatDateForTCMB(targetDate);
        const resolvedDate = new Date(targetDate);
        let resolvedDateStr = requestedDateStr;

        let rates: any[] = [];
        let bulletinNo = '';

        for (let attempt = 0; attempt < 14; attempt += 1) {
          const candidateDateStr = formatDateForTCMB(resolvedDate);

          let tcmbUrl: string;
          if (candidateDateStr === today) {
            tcmbUrl = 'https://www.tcmb.gov.tr/kurlar/today.xml';
          } else {
            const yearMonth = `${resolvedDate.getFullYear()}${String(resolvedDate.getMonth() + 1).padStart(2, '0')}`;
            const dayMonthYear = `${String(resolvedDate.getDate()).padStart(2, '0')}${String(resolvedDate.getMonth() + 1).padStart(2, '0')}${resolvedDate.getFullYear()}`;
            tcmbUrl = `https://www.tcmb.gov.tr/kurlar/${yearMonth}/${dayMonthYear}.xml`;
          }

          const tcmbResponse = await fetch(tcmbUrl, {
            headers: {
              Referer: 'https://www.tcmb.gov.tr/',
              Accept: 'application/xml, text/xml, */*',
            },
          });

          if (!tcmbResponse.ok) {
            if (tcmbResponse.status === 404) {
              resolvedDate.setDate(resolvedDate.getDate() - 1);
              continue;
            }
            throw new Error(`TCMB API error: ${tcmbResponse.status}`);
          }

          const xmlText = await tcmbResponse.text();
          const parsed = xmlParser.parse(xmlText);
          const tarihDate = parsed['Tarih_Date'];
          const currencies = tarihDate?.Currency || [];
          const currencyList = Array.isArray(currencies) ? currencies : [currencies];

          if (!currencyList.length) {
            resolvedDate.setDate(resolvedDate.getDate() - 1);
            continue;
          }

          const parsedRates: any[] = [];

          for (const curr of currencyList) {
            const code = curr['@_CurrencyCode'] || curr['@_Kod'] || '';
            if (code === 'XDR' || !code) continue;

            const parseNum = (val: any): number => {
              if (val === undefined || val === null || val === '') return 0;
              const str = String(val).replace(',', '.').trim();
              const num = parseFloat(str);
              return isNaN(num) ? 0 : num;
            };

            parsedRates.push({
              code,
              name: curr['Isim'] || '',
              currencyName: curr['CurrencyName'] || '',
              unit: parseInt(String(curr['Unit'] || '1')),
              crossOrder: parseInt(String(curr['@_CrossOrder'] || '0')),
              forexBuying: parseNum(curr['ForexBuying']),
              forexSelling: parseNum(curr['ForexSelling']),
              banknoteBuying: parseNum(curr['BanknoteBuying']),
              banknoteSelling: parseNum(curr['BanknoteSelling']),
            });
          }

          if (!parsedRates.length) {
            resolvedDate.setDate(resolvedDate.getDate() - 1);
            continue;
          }

          parsedRates.sort((a, b) => a.crossOrder - b.crossOrder);
          rates = parsedRates;
          bulletinNo = tarihDate?.['@_Bulten_No'] || '';
          resolvedDateStr = candidateDateStr;
          break;
        }

        return res.json({
          rates,
          requestedDate: requestedDateStr,
          resolvedDate: resolvedDateStr,
          bulletinNo,
        });
      } catch (err: any) {
        logger.error('TCMB rates error:', err);
        return res.status(500).json({ error: 'Kurlar alınamadı', message: err.message });
      }
    }

    // GET /api/resmi-gazete - Fetch decisions from Resmi Gazete
    if (
      (url === '/api/resmi-gazete' || /^\/api\/resmi-gazete\/\d{4}\/\d{2}\/\d{2}$/.test(url)) &&
      req.method === 'GET'
    ) {
      try {
        const pathMatch = url.match(/^\/api\/resmi-gazete\/(\d{4})\/(\d{2})\/(\d{2})$/);
        const targetDateBase = pathMatch
          ? `${pathMatch[1]}-${pathMatch[2]}-${pathMatch[3]}`
          : String(query.date || '');
        const targetDate = targetDateBase || new Date().toISOString().split('T')[0] || '';
        const date = new Date(targetDate);
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        const dateStr = `${year}${month}${day}`;

        const requestPath = `/eskiler/${year}/${month}/${dateStr}.htm`;

        let htmlText: string;
        let sourceUrl = '';
        try {
          const result = await fetchResmiGazeteHtml(requestPath, {
            'User-Agent':
              'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
            Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
            'Accept-Language': 'tr-TR,tr;q=0.9',
            Referer: 'https://resmigazete.gov.tr/',
            'Cache-Control': 'no-cache',
          });

          htmlText = result.htmlText;
          sourceUrl = result.url;
        } catch (fetchError: any) {
          logger.error('Resmi Gazete fetch failed:', {
            requestPath,
            error: fetchError?.message ?? fetchError,
          });
          return res.status(500).json({
            error: 'Veriler alınamadı',
            message: 'Resmi Gazete fetch failed',
            details: String(fetchError?.message ?? fetchError),
          });
        }

        const decisions: any[] = [];
        const seenUrls = new Set<string>();

        const anchors = extractLinksFromHtml(htmlText);
        anchors.forEach(({ href, text }) => {
          const normalizedHref = href.trim();
          const normalizedText = text.trim().replace(/\s+/g, ' ');

          if (
            normalizedHref &&
            normalizedText.length > 15 &&
            (normalizedHref.toLowerCase().includes('.htm') ||
              normalizedHref.toLowerCase().includes('.pdf'))
          ) {
            let fullUrl: string;
            try {
              fullUrl = normalizedHref.startsWith('http')
                ? normalizedHref
                : new URL(normalizedHref, sourceUrl || 'https://resmigazete.gov.tr/').href;
            } catch {
              fullUrl = normalizedHref;
            }

            const isPdf = normalizedHref.toLowerCase().includes('.pdf');

            if (
              !seenUrls.has(fullUrl) &&
              !normalizedText.toLowerCase().includes('javascript') &&
              !normalizedText.toLowerCase().includes('undefined')
            ) {
              seenUrls.add(fullUrl);
              decisions.push({
                title: normalizedText,
                url: fullUrl,
                type: isPdf ? 'pdf' : 'html',
              });
            }
          }
        });

        const filteredDecisions = decisions.filter(
          (d) =>
            d.title.length > 15 &&
            !d.title.toLowerCase().includes('javascript') &&
            !d.title.toLowerCase().includes('undefined') &&
            (d.url.includes('.htm') || d.url.includes('.pdf')),
        );

        return res.json({
          decisions: filteredDecisions.slice(0, 200),
          date: targetDate,
          sourceUrl,
        });
      } catch (err: any) {
        logger.error('Resmi Gazete error:', err);
        return res.status(500).json({ error: 'Veriler alınamadı', message: err.message });
      }
    }

    // GET /api/resmi-gazete/detail - Get detail of a specific decision
    if (url === '/api/resmi-gazete/detail' && req.method === 'GET') {
      try {
        const gazeteUrl = query.url as string;

        if (!gazeteUrl) {
          return res.status(400).json({ error: 'URL parametresi gerekli' });
        }

        // SSRF protection: strictly validate protocol and official domain
        let parsedUrl: URL;
        try {
          parsedUrl = new URL(gazeteUrl);
        } catch {
          return res.status(400).json({ error: 'Geçersiz URL formatı' });
        }

        if (parsedUrl.protocol !== 'https:') {
          return res.status(400).json({ error: 'Yalnızca HTTPS protokolü desteklenir' });
        }

        const validHostnames = ['resmigazete.gov.tr', 'www.resmigazete.gov.tr'];
        const host = parsedUrl.hostname.toLowerCase();
        if (!validHostnames.includes(host) && !host.endsWith('.resmigazete.gov.tr')) {
          return res.status(403).json({ error: 'Yalnızca resmi gazete alan adı desteklenir' });
        }

        const isPdf = gazeteUrl.toLowerCase().includes('.pdf');

        if (isPdf) {
          return res.json({
            type: 'pdf',
            url: gazeteUrl,
          });
        }

        const response = await fetch(gazeteUrl, {
          headers: {
            'User-Agent':
              'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
            Accept: 'text/html,application/xhtml+xml',
            'Accept-Language': 'tr-TR,tr;q=0.9',
          },
        });

        if (!response.ok) {
          return res.status(404).json({ error: 'İçerik bulunamadı' });
        }

        const htmlText = await response.text();
        const parsed = xmlParser.parse(htmlText);

        let content = '';
        const body = parsed?.html?.body;

        if (body) {
          const extractText = (element: any, depth = 0): string => {
            if (!element) return '';
            if (typeof element === 'string') return element;
            if (typeof element === 'number') return String(element);

            let text = '';

            if (element['_']) {
              text += element['_'];
            }
            if (element['#text']) {
              text += element['#text'];
            }
            if (element.p) {
              const ps = Array.isArray(element.p) ? element.p : [element.p];
              ps.forEach((p: any) => {
                const pText = extractText(p, depth + 1);
                if (pText.trim()) text += `<p>${pText}</p>`;
              });
            }
            if (element.div) {
              const divs = Array.isArray(element.div) ? element.div : [element.div];
              divs.forEach((div: any) => {
                const divText = extractText(div, depth + 1);
                if (divText.trim()) text += divText;
              });
            }
            if (element.span) {
              const spans = Array.isArray(element.span) ? element.span : [element.span];
              spans.forEach((span: any) => {
                const spanText = extractText(span, depth + 1);
                if (spanText.trim()) text += spanText;
              });
            }
            if (element.table) {
              const tables = Array.isArray(element.table) ? element.table : [element.table];
              tables.forEach((table: any) => {
                text += `<table class="table table-bordered">${extractText(table, depth + 1)}</table>`;
              });
            }
            if (element.tr) {
              const trs = Array.isArray(element.tr) ? element.tr : [element.tr];
              trs.forEach((tr: any) => {
                text += '<tr>';
                const tds = tr.td ? (Array.isArray(tr.td) ? tr.td : [tr.td]) : [];
                tds.forEach((td: any) => {
                  text += `<td>${extractText(td, depth + 1)}</td>`;
                });
                text += '</tr>';
              });
            }
            if (element.h1) text += `<h1>${extractText(element.h1, depth + 1)}</h1>`;
            if (element.h2) text += `<h2>${extractText(element.h2, depth + 1)}</h2>`;
            if (element.h3) text += `<h3>${extractText(element.h3, depth + 1)}</h3>`;
            if (element.h4) text += `<h4>${extractText(element.h4, depth + 1)}</h4>`;
            if (element.ul) text += `<ul>${extractText(element.ul, depth + 1)}</ul>`;
            if (element.ol) text += `<ol>${extractText(element.ol, depth + 1)}</ol>`;
            if (element.li) {
              const lis = Array.isArray(element.li) ? element.li : [element.li];
              lis.forEach((li: any) => {
                text += `<li>${extractText(li, depth + 1)}</li>`;
              });
            }

            return text;
          };

          content = extractText(body);
        }

        return res.json({
          type: 'html',
          content: content,
          url: gazeteUrl,
        });
      } catch (err: any) {
        logger.error('Resmi Gazete detail error:', err);
        return res.status(500).json({ error: 'İçerik alınamadı', message: err.message });
      }
    }

    // ==========================================================================
    // Legal Updates — public + admin CRUD (DB-backed; Vercel'de kalıcılık)
    // ==========================================================================
    const parseLegalUpdate = (row: any) => ({
      id: row.id,
      title: row.title,
      description: row.description,
      category: row.category,
      effectiveDate: row.effective_date ?? '',
      url: row.url,
      isActive: row.is_active,
      createdAt: row.created_at ?? '',
      updatedAt: row.updated_at,
    });

    if (url === '/api/legal-updates/latest' && req.method === 'GET') {
      const limit = Math.min(10, Math.max(1, parseInt(query.limit as string) || 5));
      const category = typeof query.category === 'string' ? query.category : undefined;

      const { data, error } = await getSupabase()
        .from('legal_updates')
        .select('*')
        .eq('is_active', true)
        .order('created_at', { ascending: false })
        .limit(20);
      if (error) {
        logger.error('legal-updates fetch error:', error);
        return res.json({ data: [] });
      }
      let list = (data || []).map(parseLegalUpdate);
      if (category) list = list.filter((u: any) => u.category === category);
      return res.json({ data: list.slice(0, limit) });
    }

    const legalIdMatch = url.match(/^\/api\/legal-updates\/([^/]+)$/);
    if (legalIdMatch && req.method === 'GET') {
      const { data, error } = await getSupabase()
        .from('legal_updates')
        .select('*')
        .eq('id', legalIdMatch[1])
        .eq('is_active', true)
        .single();
      if (error || !data) return res.status(404).json({ error: 'Güncelleme bulunamadı.' });
      return res.json(parseLegalUpdate(data));
    }

    if (url === '/api/admin/legal-updates' && req.method === 'GET') {
      const auth = await requireAdminAuth(req);
      if (!auth) return res.status(401).json({ error: 'Unauthorized' });
      const { data, error } = await getSupabaseAdmin()
        .from('legal_updates')
        .select('*')
        .order('created_at', { ascending: false });
      if (error) return res.status(500).json({ error: 'Yasal güncellemeler alınamadı' });
      return res.json({ updates: (data || []).map(parseLegalUpdate) });
    }

    if (url === '/api/admin/legal-updates' && req.method === 'POST') {
      const auth = await requireAdminAuth(req);
      if (!auth) return res.status(401).json({ error: 'Unauthorized' });
      const body = req.body || {};
      if (!body.title || !body.description) {
        return res.status(400).json({ error: 'title ve description zorunludur' });
      }
      const insertRow: Record<string, any> = {
        title: body.title,
        description: body.description,
        category: body.category || 'diger',
        effective_date: body.effectiveDate || new Date().toISOString().split('T')[0],
        url: body.url || null,
        is_active: body.isActive !== false,
      };
      const { data, error } = await getSupabaseAdmin()
        .from('legal_updates')
        .insert(insertRow)
        .select('*')
        .single();
      if (error) {
        logger.error('legal-updates insert error:', error);
        return res.status(500).json({ error: 'Güncelleme oluşturulamadı' });
      }
      return res.status(201).json({ update: parseLegalUpdate(data) });
    }

    const legalAdminIdMatch = url.match(/^\/api\/admin\/legal-updates\/([^/]+)$/);
    if (legalAdminIdMatch && (req.method === 'PUT' || req.method === 'PATCH')) {
      const auth = await requireAdminAuth(req);
      if (!auth) return res.status(401).json({ error: 'Unauthorized' });
      const body = req.body || {};
      const patch: Record<string, any> = {};
      if (body.title !== undefined) patch.title = body.title;
      if (body.description !== undefined) patch.description = body.description;
      if (body.category !== undefined) patch.category = body.category;
      if (body.effectiveDate !== undefined) patch.effective_date = body.effectiveDate;
      if (body.url !== undefined) patch.url = body.url;
      if (body.isActive !== undefined) patch.is_active = body.isActive;
      if (Object.keys(patch).length === 0) {
        return res.status(400).json({ error: 'Güncellenecek alan yok' });
      }
      patch.updated_at = new Date().toISOString();
      const { data, error } = await getSupabaseAdmin()
        .from('legal_updates')
        .update(patch)
        .eq('id', legalAdminIdMatch[1])
        .select('*')
        .single();
      if (error) {
        logger.error('legal-updates update error:', error);
        return res.status(500).json({ error: 'Güncelleme kaydedilemedi' });
      }
      return res.json({ update: parseLegalUpdate(data) });
    }
    if (legalAdminIdMatch && req.method === 'DELETE') {
      const auth = await requireAdminAuth(req);
      if (!auth) return res.status(401).json({ error: 'Unauthorized' });
      const { error } = await getSupabaseAdmin()
        .from('legal_updates')
        .delete()
        .eq('id', legalAdminIdMatch[1]);
      if (error) return res.status(500).json({ error: 'Güncelleme silinemedi' });
      return res.json({ ok: true });
    }

    // ==========================================================================
    // API Keys — admin CRUD + Public API anahtar doğrulama (hash bazlı)
    // ==========================================================================
    const hashApiKeyVercel = (key: string) =>
      crypto.createHash('sha256').update(key, 'utf8').digest('hex');

    // Process-içi kısa TTL cache: her istekte DB sorgusunu önler
    let activeKeyHashesCache: { rows: any[]; ts: number } | null = null;
    const ACTIVE_KEYS_TTL = 60_000;
    const getActiveApiKeys = async (sbx: any): Promise<any[]> => {
      if (activeKeyHashesCache && Date.now() - activeKeyHashesCache.ts < ACTIVE_KEYS_TTL) {
        return activeKeyHashesCache.rows;
      }
      const { data, error } = await sbx
        .from('api_keys')
        .select('id, key_hash, last_used_at')
        .eq('is_active', true)
        .limit(100);
      if (error) {
        logger.error('[Vercel:ApiKeys] load error:', error.message);
        return [];
      }
      activeKeyHashesCache = { rows: data || [], ts: Date.now() };
      return data || [];
    };

    const verifyPublicApiKeyVercel = async (reqx: VercelRequest): Promise<boolean> => {
      const provided = (reqx.headers['x-api-key'] as string) || '';
      const envKey = process.env.PUBLIC_API_KEY || null;
      if (envKey && provided === envKey) return true;

      const keys = await getActiveApiKeys(getSupabaseAdmin());
      // Hiçbir yerde anahtar tanımlı değilse yalnızca geliştirme ortamında serbest
      if (process.env.NODE_ENV !== 'production' && !provided && keys.length === 0 && !envKey)
        return true;
      if (!provided) return false;
      const hash = hashApiKeyVercel(provided);
      const match = keys.find((k: any) => k.key_hash === hash);
      if (match) {
        // last_used_at güncellemesi (saatte en fazla bir)
        const last = match.last_used_at ? new Date(match.last_used_at).getTime() : 0;
        if (Date.now() - last > 3600_000) {
          void (async () => {
            try {
              await getSupabaseAdmin()
                .from('api_keys')
                .update({ last_used_at: new Date().toISOString() })
                .eq('id', match.id);
            } catch {
              // güncelleme başarısız olsa da doğrulama başarılı kalır
            }
          })();
        }
        return true;
      }
      return false;
    };

    const parseApiKeyRow = (row: any) => ({
      id: row.id,
      name: row.name,
      keyPrefix: row.key_prefix,
      isActive: row.is_active,
      lastUsedAt: row.last_used_at,
      notes: row.notes,
      createdAt: row.created_at ?? '',
    });

    if (url === '/api/admin/api-keys' && req.method === 'GET') {
      const auth = await requireAdminAuth(req);
      if (!auth) return res.status(401).json({ error: 'Unauthorized' });
      const { data, error } = await getSupabaseAdmin()
        .from('api_keys')
        .select('id, name, key_prefix, is_active, last_used_at, notes, created_at')
        .order('created_at', { ascending: false });
      if (error) return res.status(500).json({ error: 'API anahtarları alınamadı' });
      return res.json({ keys: (data || []).map(parseApiKeyRow) });
    }

    if (url === '/api/admin/api-keys' && req.method === 'POST') {
      const auth = await requireAdminAuth(req);
      if (!auth) return res.status(401).json({ error: 'Unauthorized' });
      const name = (req.body?.name || '').trim();
      if (!name) return res.status(400).json({ error: 'name zorunludur' });
      const plainKey = `fcp_${crypto.randomBytes(24).toString('hex')}`;
      const prefix = plainKey.slice(0, 12);
      const { data, error } = await getSupabaseAdmin()
        .from('api_keys')
        .insert({
          name,
          key_prefix: prefix,
          key_hash: hashApiKeyVercel(plainKey),
          notes: req.body?.notes || null,
          is_active: true,
        })
        .select('id, name, key_prefix, is_active, last_used_at, notes, created_at')
        .single();
      if (error) {
        logger.error('api_keys insert error:', error);
        return res.status(500).json({ error: 'API anahtarı oluşturulamadı' });
      }
      activeKeyHashesCache = null;
      return res.status(201).json({ key: plainKey, apiKey: parseApiKeyRow(data) });
    }

    const apiKeyIdMatch = url.match(/^\/api\/admin\/api-keys\/([^/]+)$/);
    if (apiKeyIdMatch && (req.method === 'PUT' || req.method === 'PATCH')) {
      const auth = await requireAdminAuth(req);
      if (!auth) return res.status(401).json({ error: 'Unauthorized' });
      const body = req.body || {};
      const patch: Record<string, any> = {};
      if (body.name !== undefined) patch.name = body.name;
      if (body.isActive !== undefined) patch.is_active = body.isActive;
      if (body.notes !== undefined) patch.notes = body.notes;
      if (Object.keys(patch).length === 0) {
        return res.status(400).json({ error: 'Güncellenecek alan yok' });
      }
      patch.updated_at = new Date().toISOString();
      const { data, error } = await getSupabaseAdmin()
        .from('api_keys')
        .update(patch)
        .eq('id', apiKeyIdMatch[1])
        .select('id, name, key_prefix, is_active, last_used_at, notes, created_at')
        .single();
      if (error) return res.status(500).json({ error: 'API anahtarı güncellenemedi' });
      activeKeyHashesCache = null;
      return res.json({ apiKey: parseApiKeyRow(data) });
    }
    if (apiKeyIdMatch && req.method === 'DELETE') {
      const auth = await requireAdminAuth(req);
      if (!auth) return res.status(401).json({ error: 'Unauthorized' });
      const { error } = await getSupabaseAdmin()
        .from('api_keys')
        .delete()
        .eq('id', apiKeyIdMatch[1]);
      if (error) return res.status(500).json({ error: 'API anahtarı silinemedi' });
      activeKeyHashesCache = null;
      return res.json({ ok: true });
    }

    // ==========================================================================
    // Public API — X-API-Key ile hesaplama uç noktaları
    // Formül değerlendirme shared/formulaEngine.ts üzerinden yapılır.
    // ==========================================================================
    if (url === '/api/public/calculations' && req.method === 'GET') {
      const ok = await verifyPublicApiKeyVercel(req);
      if (!ok)
        return res.status(401).json({ error: 'Geçersiz veya eksik API key (X-API-Key header).' });
      const { data, error } = await getSupabase()
        .from('calculations')
        .select('id, slug, title, category_id, calculation_type')
        .eq('is_active', true)
        .order('sort_order', { ascending: true })
        .limit(50);
      if (error) return res.status(500).json({ error: 'Hesaplamalar alınamadı' });
      const { data: cats } = await getSupabase().from('categories').select('id, name');
      const catMap = new Map((cats || []).map((c: any) => [c.id, c.name]));
      const summary = (data || []).map((c: any) => ({
        id: c.id,
        slug: c.slug,
        title: c.title,
        category: catMap.get(c.category_id) || null,
        calculationType: c.calculation_type,
      }));
      return res.json({ data: summary, total: summary.length });
    }

    const publicCalcMatch = url.match(/^\/api\/public\/calculations\/([^/]+)$/);
    if (publicCalcMatch && req.method === 'GET') {
      const ok = await verifyPublicApiKeyVercel(req);
      if (!ok)
        return res.status(401).json({ error: 'Geçersiz veya eksik API key (X-API-Key header).' });
      const { data, error } = await getSupabase()
        .from('calculations')
        .select('*')
        .eq('slug', publicCalcMatch[1])
        .single();
      if (error || !data) return res.status(404).json({ error: 'Calculation not found' });
      let fields = data.fields;
      if (typeof fields === 'string') {
        try {
          fields = JSON.parse(fields);
        } catch {
          fields = [];
        }
      }
      return res.json({
        id: data.id,
        slug: data.slug,
        title: data.title,
        description: data.description,
        category: data.category_id,
        calculationType: data.calculation_type,
        fields,
        formula: data.formula,
      });
    }

    if (url === '/api/public/calculate' && req.method === 'POST') {
      const ok = await verifyPublicApiKeyVercel(req);
      if (!ok)
        return res.status(401).json({ error: 'Geçersiz veya eksik API key (X-API-Key header).' });
      const body = req.body || {};
      const slug = body.slug;
      const fields = body.fields;
      if (!slug) return res.status(400).json({ error: 'slug gereklidir.' });
      if (!fields || typeof fields !== 'object') {
        return res.status(400).json({ error: 'fields (girdi değerleri) gereklidir.' });
      }
      const { data: calc, error } = await getSupabase()
        .from('calculations')
        .select('*')
        .eq('slug', slug)
        .single();
      if (error || !calc) return res.status(404).json({ error: 'Calculation not found' });

      const inputs: Record<string, string> = {};
      for (const [field, value] of Object.entries(fields as Record<string, unknown>)) {
        inputs[field] = value == null ? '' : String(value);
      }
      const results = evaluateFormulas(parseFormula(calc.formula), inputs);

      return res.json({ slug, fields, results });
    }

    // ==========================================================================
    // Team Members (Ekibimiz Bölümü) — Public & Admin Endpoints
    // ==========================================================================
    const DEFAULT_VERCEL_TEAM = [
      {
        id: '11111111-1111-4111-a111-111111111111',
        name: 'Fatih Semizoğlu',
        title: 'Kurucu & Baş Finansal Analist',
        bio: "10 yılı aşkın finans, vergi mevzuatı ve yazılım mimarisi tecrübesiyle FinancialCalcPro'nun kurucusu. Karmaşık vergi algoritmaları ve finansal modelleme üzerine odaklanmaktadır.",
        specialties: ['Vergi Hukuku', 'Finansal Modelleme', 'Yatırım Analizi', 'Sistem Mimarisi'],
        photoUrl:
          'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=600&q=80',
        whatsapp: '+905550000001',
        socialLinks: {
          linkedin: 'https://linkedin.com',
          twitter: 'https://x.com',
          github: 'https://github.com',
          email: 'fatih@financialcalcpro.com',
        },
        sortOrder: 1,
        isActive: true,
        createdAt: '2026-01-01T00:00:00.000Z',
        updatedAt: '2026-01-01T00:00:00.000Z',
      },
      {
        id: '22222222-2222-4222-a222-222222222222',
        name: 'Ahmet Yılmaz',
        title: 'Kıdemli Muhasebe & SGK Uzmanı (SMMM)',
        bio: 'Bordro, kıdem/ihbar tazminatları, asgari işçilik ve SGK teşvikleri konusunda uzman serbest muhasebeci mali müşavir.',
        specialties: ['Bordro & Maaş', 'SGK Mevzuatı', 'Kıdem & İhbar', 'İş Hukuku'],
        photoUrl:
          'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=600&q=80',
        whatsapp: '+905550000002',
        socialLinks: {
          linkedin: 'https://linkedin.com',
          email: 'ahmet@financialcalcpro.com',
        },
        sortOrder: 2,
        isActive: true,
        createdAt: '2026-01-01T00:00:00.000Z',
        updatedAt: '2026-01-01T00:00:00.000Z',
      },
      {
        id: '33333333-3333-4333-a333-333333333333',
        name: 'Zeynep Kaya',
        title: 'Bankacılık & Kredi Danışmanı',
        bio: 'Konut, ticari ve taşıt kredileri ile bileşik faiz amortisman tabloları konusunda uzman bankacılık geçmişli analist.',
        specialties: ['Konut Kredisi', 'Bileşik Faiz', 'Mevduat Getirisi', 'Nakit Akışı'],
        photoUrl:
          'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=600&q=80',
        whatsapp: '+905550000003',
        socialLinks: {
          linkedin: 'https://linkedin.com',
          twitter: 'https://x.com',
          email: 'zeynep@financialcalcpro.com',
        },
        sortOrder: 3,
        isActive: true,
        createdAt: '2026-01-01T00:00:00.000Z',
        updatedAt: '2026-01-01T00:00:00.000Z',
      },
      {
        id: '44444444-4444-4444-a444-444444444444',
        name: 'Mehmet Demir',
        title: 'Yazılım Mühendisi & Veri Analisti',
        bio: 'TCMB EVDS ve TÜİK makroekonomik verilerinin anlık entegrasyonu, endeks algoritmaları ve veri görselleştirme uzmanı.',
        specialties: [
          'TCMB EVDS Entegrasyonu',
          'Enflasyon Endeksleri',
          'Veri Analitiği',
          'API Mimarisi',
        ],
        photoUrl:
          'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=600&q=80',
        whatsapp: '+905550000004',
        socialLinks: {
          linkedin: 'https://linkedin.com',
          github: 'https://github.com',
          email: 'mehmet@financialcalcpro.com',
        },
        sortOrder: 4,
        isActive: true,
        createdAt: '2026-01-01T00:00:00.000Z',
        updatedAt: '2026-01-01T00:00:00.000Z',
      },
    ];

    const parseTeamMember = (row: any) => ({
      id: row.id,
      name: row.name,
      title: row.title,
      bio: row.bio ?? null,
      specialties: Array.isArray(row.specialties) ? row.specialties : [],
      photoUrl: row.photo_url ?? null,
      whatsapp: row.whatsapp ?? null,
      socialLinks: row.social_links && typeof row.social_links === 'object' ? row.social_links : {},
      sortOrder: typeof row.sort_order === 'number' ? row.sort_order : 100,
      isActive: row.is_active !== false,
      createdAt: row.created_at ?? '',
      updatedAt: row.updated_at ?? null,
    });

    // GET /api/team (Public)
    if (url === '/api/team' && req.method === 'GET') {
      try {
        const { data, error } = await getSupabase()
          .from('team_members')
          .select('*')
          .eq('is_active', true)
          .order('sort_order', { ascending: true })
          .order('created_at', { ascending: true });

        res.setHeader(
          'Cache-Control',
          'public, max-age=60, s-maxage=600, stale-while-revalidate=3600',
        );

        if (error || !data || data.length === 0) {
          if (error) logger.warn('[Vercel Team] Fallback to default team members:', error.message);
          return res.json({ members: DEFAULT_VERCEL_TEAM });
        }

        return res.json({ members: data.map(parseTeamMember) });
      } catch (err: any) {
        logger.warn('[Vercel Team] Exception, returning defaults:', err?.message);
        return res.json({ members: DEFAULT_VERCEL_TEAM });
      }
    }

    // GET /api/admin/team (Admin list all)
    if (url === '/api/admin/team' && req.method === 'GET') {
      const auth = await requireAdminAuth(req);
      if (!auth) return res.status(401).json({ error: 'Unauthorized' });

      try {
        const { data, error } = await getSupabaseAdmin()
          .from('team_members')
          .select('*')
          .order('sort_order', { ascending: true })
          .order('created_at', { ascending: true });

        if (error || !data || data.length === 0) {
          if (error) logger.warn('[Vercel Admin Team] Error fetching team members:', error.message);
          return res.json({ members: DEFAULT_VERCEL_TEAM });
        }

        return res.json({ members: data.map(parseTeamMember) });
      } catch (err: any) {
        logger.error('[Vercel Admin Team] Exception:', err?.message);
        return res.json({ members: DEFAULT_VERCEL_TEAM });
      }
    }

    // POST /api/admin/team (Admin create)
    if (url === '/api/admin/team' && req.method === 'POST') {
      const auth = await requireAdminAuth(req);
      if (!auth) return res.status(401).json({ error: 'Unauthorized' });

      const body = req.body || {};
      const name = typeof body.name === 'string' ? body.name.trim() : '';
      const title = typeof body.title === 'string' ? body.title.trim() : '';

      if (!name || !title) {
        return res
          .status(400)
          .json({ error: 'Ad Soyad (name) ve Unvan (title) alanları zorunludur' });
      }

      const insertRow = {
        name,
        title,
        bio: typeof body.bio === 'string' ? body.bio.trim() || null : null,
        specialties: Array.isArray(body.specialties)
          ? body.specialties.filter((s: any) => typeof s === 'string' && s.trim())
          : [],
        photo_url: typeof body.photoUrl === 'string' ? body.photoUrl.trim() || null : null,
        whatsapp: typeof body.whatsapp === 'string' ? body.whatsapp.trim() || null : null,
        social_links:
          body.socialLinks && typeof body.socialLinks === 'object' ? body.socialLinks : {},
        sort_order: typeof body.sortOrder === 'number' ? body.sortOrder : 100,
        is_active: body.isActive !== false,
      };

      const { data, error } = await getSupabaseAdmin()
        .from('team_members')
        .insert(insertRow)
        .select('*')
        .single();

      if (error || !data) {
        logger.error('[Vercel Admin Team] Create error:', error);
        return res
          .status(500)
          .json({ error: 'Ekip üyesi oluşturulamadı', details: error?.message });
      }

      return res.status(201).json({ member: parseTeamMember(data) });
    }

    // PUT/PATCH /api/admin/team/:id
    const teamAdminIdMatch = url.match(/^\/api\/admin\/team\/([^/]+)$/);
    if (teamAdminIdMatch && (req.method === 'PUT' || req.method === 'PATCH')) {
      const auth = await requireAdminAuth(req);
      if (!auth) return res.status(401).json({ error: 'Unauthorized' });

      const id = teamAdminIdMatch[1];
      const body = req.body || {};

      const updateRow: Record<string, any> = {
        updated_at: new Date().toISOString(),
      };

      if (typeof body.name === 'string') updateRow.name = body.name.trim();
      if (typeof body.title === 'string') updateRow.title = body.title.trim();
      if ('bio' in body)
        updateRow.bio = typeof body.bio === 'string' ? body.bio.trim() || null : null;
      if ('specialties' in body) {
        updateRow.specialties = Array.isArray(body.specialties)
          ? body.specialties.filter((s: any) => typeof s === 'string' && s.trim())
          : [];
      }
      if ('photoUrl' in body)
        updateRow.photo_url =
          typeof body.photoUrl === 'string' ? body.photoUrl.trim() || null : null;
      if ('whatsapp' in body)
        updateRow.whatsapp =
          typeof body.whatsapp === 'string' ? body.whatsapp.trim() || null : null;
      if ('socialLinks' in body)
        updateRow.social_links =
          body.socialLinks && typeof body.socialLinks === 'object' ? body.socialLinks : {};
      if (typeof body.sortOrder === 'number') updateRow.sort_order = body.sortOrder;
      if (typeof body.isActive === 'boolean') updateRow.is_active = body.isActive;

      const { data, error } = await getSupabaseAdmin()
        .from('team_members')
        .update(updateRow)
        .eq('id', id)
        .select('*')
        .single();

      if (error || !data) {
        logger.error('[Vercel Admin Team] Update error:', error);
        return res
          .status(500)
          .json({ error: 'Ekip üyesi güncellenemedi', details: error?.message });
      }

      return res.json({ member: parseTeamMember(data) });
    }

    // DELETE /api/admin/team/:id
    if (teamAdminIdMatch && req.method === 'DELETE') {
      const auth = await requireAdminAuth(req);
      if (!auth) return res.status(401).json({ error: 'Unauthorized' });

      const id = teamAdminIdMatch[1];
      const { error } = await getSupabaseAdmin().from('team_members').delete().eq('id', id);

      if (error) {
        logger.error('[Vercel Admin Team] Delete error:', error);
        return res.status(500).json({ error: 'Ekip üyesi silinemedi', details: error?.message });
      }

      return res.json({ success: true, message: 'Ekip üyesi silindi' });
    }

    return res.status(404).json({ error: 'Not found' });
  } catch (err: any) {
    logger.error('API Error:', err);
    logger.error('Environment check:', {
      hasSupabaseUrl: !!supabaseUrl,
      hasSupabaseKey: !!supabaseKey,
      hasServiceRoleKey: !!serviceRoleKey,
      hasJwtSecret: !!JWT_SECRET,
    });
    const isDev = process.env.NODE_ENV !== 'production';
    return res.status(500).json({
      error: 'Internal server error',
      ...(isDev ? { message: err.message, details: err.stack } : {}),
    });
  }
}
