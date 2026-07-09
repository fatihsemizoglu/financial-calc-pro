/**
 * Dynamic Sitemap Route (TEK SİSTEM)
 * Ana sitemap: /sitemap.xml
 * Geriye uyumluluk: /api/sitemap.xml (redirect)
 * RSS: /feed.xml
 * Statik client/public/sitemap.xml yerine DB'den dinamik üretilir.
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

function buildRssXml(entries: SitemapEntry[]): string {
  const items = entries
    .map(
      (e) =>
        `  <item>\n` +
        `    <title>${escapeXml(e.loc.split('/').pop() || '')}</title>\n` +
        `    <link>${escapeXml(e.loc)}</link>\n` +
        (e.lastmod ? `    <pubDate>${new Date(e.lastmod).toUTCString()}</pubDate>\n` : '') +
        `    <guid>${escapeXml(e.loc)}</guid>\n` +
        `  </item>`,
    )
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>FinancialCalcPro Blog</title>
    <link>${SITE_URL}/blog</link>
    <description>Türkiye'nin kapsamlı finansal hesaplama platformu blog yazıları</description>
    <language>tr-tr</language>
    <atom:link href="${SITE_URL}/feed.xml" rel="self" type="application/rss+xml"/>
${items}
  </channel>
</rss>`;
}

const STATIC_PAGES: SitemapEntry[] = [
  { loc: `${SITE_URL}/`, changefreq: 'daily', priority: 1.0, lastmod: formatDate(new Date()) },
  { loc: `${SITE_URL}/hesaplamalar`, changefreq: 'daily', priority: 0.9 },
  { loc: `${SITE_URL}/blog`, changefreq: 'daily', priority: 0.8 },
  { loc: `${SITE_URL}/iletisim`, changefreq: 'monthly', priority: 0.5 },
  { loc: `${SITE_URL}/hakkimizda`, changefreq: 'monthly', priority: 0.4 },
  { loc: `${SITE_URL}/gizlilik-politikasi`, changefreq: 'yearly', priority: 0.2 },
  { loc: `${SITE_URL}/kullanim-sartlari`, changefreq: 'yearly', priority: 0.2 },
  { loc: `${SITE_URL}/kvkk`, changefreq: 'yearly', priority: 0.2 },
  { loc: `${SITE_URL}/cerez-politikasi`, changefreq: 'yearly', priority: 0.2 },
  { loc: `${SITE_URL}/editorun-secimleri`, changefreq: 'weekly', priority: 0.7 },
];

let cachedSitemap: string | null = null;
let cachedRss: string | null = null;
let cacheTimestamp = 0;
const CACHE_TTL = 5 * 60 * 1000;

export function registerSitemapRoute(app: Express): void {
  // Ana sitemap (robots.txt burayı işaret eder)
  app.get(
    '/sitemap.xml',
    asyncHandler(async (_req: Request, res: Response) => {
      if (cachedSitemap && Date.now() - cacheTimestamp < CACHE_TTL) {
        res.setHeader('Content-Type', 'application/xml; charset=utf-8');
        res.setHeader('Cache-Control', 'public, max-age=300');
        return res.send(cachedSitemap);
      }

      const [calculations, blogPosts, categories] = await Promise.all([
        getCalculationEntries(),
        getBlogEntries(),
        getCategoryEntries(),
      ]);

      const allEntries = [...STATIC_PAGES, ...calculations, ...blogPosts, ...categories];
      const xml = buildSitemapXml(allEntries);

      cachedSitemap = xml;
      cacheTimestamp = Date.now();

      res.setHeader('Content-Type', 'application/xml; charset=utf-8');
      res.setHeader('Cache-Control', 'public, max-age=300');
      return res.send(xml);
    }),
  );

  // Geriye uyumluluk: /api/sitemap.xml → /sitemap.xml
  app.get(
    '/api/sitemap.xml',
    asyncHandler(async (_req: Request, res: Response) => {
      res.redirect(301, '/sitemap.xml');
    }),
  );

  // RSS Feed (blog yazıları)
  app.get(
    '/feed.xml',
    asyncHandler(async (_req: Request, res: Response) => {
      if (cachedRss && Date.now() - cacheTimestamp < CACHE_TTL) {
        res.setHeader('Content-Type', 'application/rss+xml; charset=utf-8');
        res.setHeader('Cache-Control', 'public, max-age=300');
        return res.send(cachedRss);
      }

      const blogPosts = await getBlogEntries();
      const rss = buildRssXml(blogPosts);

      cachedRss = rss;
      cacheTimestamp = Date.now();

      res.setHeader('Content-Type', 'application/rss+xml; charset=utf-8');
      res.setHeader('Cache-Control', 'public, max-age=300');
      return res.send(rss);
    }),
  );

  logger.info('[Sitemap] Consolidated sitemap route registered at /sitemap.xml');
}
