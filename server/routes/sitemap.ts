/**
 * Dynamic Sitemap Route
 * Generates sitemap.xml at runtime from database content.
 * Replaces the static client/public/sitemap.xml.
 */
import { type Express, type Request, type Response } from 'express';
import { getSupabase } from '../database.js';
import { asyncHandler } from '../lib/asyncHandler.js';
import { logger } from '../lib/logger.js';

const SITE_URL = process.env.SITE_URL || 'https://financialcalcpro.vercel.app';

interface SitemapEntry {
  loc: string;
  lastmod?: string;
  changefreq: string;
  priority: number;
}

/** Fetch all published calculation slugs with their updated dates */
async function getCalculationEntries(): Promise<SitemapEntry[]> {
  try {
    const sb = getSupabase();
    const { data, error } = await sb
      .from('calculations')
      .select('slug, updated_at, created_at')
      .is('deleted_at', null)
      .order('created_at', { ascending: false });

    if (error || !data) return [];

    return data.map((row: Record<string, unknown>) => ({
      loc: `${SITE_URL}/hesaplama/${row['slug']}`,
      lastmod: formatDate(row['updated_at'] || row['created_at']),
      changefreq: 'weekly',
      priority: 0.7,
    }));
  } catch (err) {
    logger.warn('[Sitemap] Failed to fetch calculations:', err);
    return [];
  }
}

/** Fetch all published blog post slugs with their updated dates */
async function getBlogEntries(): Promise<SitemapEntry[]> {
  try {
    const sb = getSupabase();
    const { data, error } = await sb
      .from('blog_posts')
      .select('slug, updated_at, created_at, published')
      .eq('published', true)
      .order('created_at', { ascending: false });

    if (error || !data) return [];

    return data.map((row: Record<string, unknown>) => ({
      loc: `${SITE_URL}/blog/${row['slug']}`,
      lastmod: formatDate(row['updated_at'] || row['created_at']),
      changefreq: 'weekly',
      priority: 0.6,
    }));
  } catch (err) {
    logger.warn('[Sitemap] Failed to fetch blog posts:', err);
    return [];
  }
}

/** Fetch category slugs */
async function getCategoryEntries(): Promise<SitemapEntry[]> {
  try {
    const sb = getSupabase();
    const { data, error } = await sb
      .from('categories')
      .select('slug, updated_at')
      .eq('active', true);

    if (error || !data) return [];

    return data.map((row: Record<string, unknown>) => ({
      loc: `${SITE_URL}/kategori/${row['slug']}`,
      lastmod: formatDate(row['updated_at']),
      changefreq: 'weekly',
      priority: 0.6,
    }));
  } catch (err) {
    logger.warn('[Sitemap] Failed to fetch categories:', err);
    return [];
  }
}

function formatDate(dateStr: unknown): string {
  const today = () => new Date().toISOString().slice(0, 10);
  if (!dateStr) return today();
  try {
    return new Date(dateStr as string).toISOString().slice(0, 10);
  } catch {
    return today();
  }
}

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function buildSitemapXml(entries: SitemapEntry[]): string {
  const urls = entries
    .map(
      (e) =>
        `  <url>\n` +
        `    <loc>${escapeXml(e.loc)}</loc>\n` +
        (e.lastmod ? `    <lastmod>${e.lastmod}</lastmod>\n` : '') +
        `    <changefreq>${e.changefreq}</changefreq>\n` +
        `    <priority>${e.priority.toFixed(1)}</priority>\n` +
        `  </url>`,
    )
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>`;
}

/** Static pages that always appear in the sitemap */
const STATIC_PAGES: SitemapEntry[] = [
  { loc: `${SITE_URL}/`, changefreq: 'daily', priority: 1.0, lastmod: formatDate(new Date()) },
  { loc: `${SITE_URL}/hesaplamalar`, changefreq: 'daily', priority: 0.9 },
  { loc: `${SITE_URL}/blog`, changefreq: 'daily', priority: 0.8 },
  { loc: `${SITE_URL}/iletisim`, changefreq: 'monthly', priority: 0.5 },
  { loc: `${SITE_URL}/hakkimizda`, changefreq: 'monthly', priority: 0.4 },
  { loc: `${SITE_URL}/gizlilik-politikasi`, changefreq: 'yearly', priority: 0.2 },
  { loc: `${SITE_URL}/kullanim-sartlari`, changefreq: 'yearly', priority: 0.2 },
  { loc: `${SITE_URL}/kvkk`, changefreq: 'yearly', priority: 0.2 },
  { loc: `${SITE_URL}/editorun-secimleri`, changefreq: 'weekly', priority: 0.7 },
];

// In-memory cache (5 minutes)
let cachedSitemap: string | null = null;
let cacheTimestamp = 0;
const CACHE_TTL = 5 * 60 * 1000;

export function registerSitemapRoute(app: Express): void {
  app.get(
    '/api/sitemap.xml',
    asyncHandler(async (_req: Request, res: Response) => {
      // Return cached version if fresh
      if (cachedSitemap && Date.now() - cacheTimestamp < CACHE_TTL) {
        res.setHeader('Content-Type', 'application/xml; charset=utf-8');
        res.setHeader('Cache-Control', 'public, max-age=300');
        res.send(cachedSitemap);
        return;
      }

      // Fetch dynamic entries
      const [calculations, blogPosts, categories] = await Promise.all([
        getCalculationEntries(),
        getBlogEntries(),
        getCategoryEntries(),
      ]);

      const allEntries = [...STATIC_PAGES, ...calculations, ...blogPosts, ...categories];

      const xml = buildSitemapXml(allEntries);

      // Update cache
      cachedSitemap = xml;
      cacheTimestamp = Date.now();

      res.setHeader('Content-Type', 'application/xml; charset=utf-8');
      res.setHeader('Cache-Control', 'public, max-age=300');
      res.send(xml);
    }),
  );
}
