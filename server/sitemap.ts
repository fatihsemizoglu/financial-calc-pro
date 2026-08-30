/**
 * Single sitemap generator module.
 *
 * Consolidates the former dual implementation into one:
 *  - server/sitemap.ts        → SitemapService (admin preview generators)
 *  - server/routes/sitemap.ts → public /api/sitemap.xml (lean DB queries + cache)
 *
 * Both the Express app (via `registerSitemapRoute`) and the Vercel serverless
 * function (api/index.ts) now share this single generator, so the two
 * deployments can never drift apart again.
 */
import { type Express, type Request, type Response } from 'express';
import type { SupabaseClient } from '@supabase/supabase-js';
import { getSupabase, runWithServiceRole } from './database.js';
import { asyncHandler } from './lib/asyncHandler.js';
import { logger } from './lib/logger.js';

// Single canonical origin. Both legacy env names (BASE_URL / SITE_URL) are
// honored; the default matches the domain used across the app (index.html
// canonical, JSON-LD, robots.txt).
const SITE_URL = process.env.BASE_URL || process.env.SITE_URL || 'https://financialcalcpro.com';

/** Minimal row shape the sitemap generators rely on */
interface SitemapSlugRow {
  slug: string;
  updatedAt?: string | Date | null;
  createdAt?: string | Date | null;
}

interface SitemapBlogPost extends SitemapSlugRow {
  title: string;
  featuredImage?: string | null;
  excerpt?: string | null;
  description?: string | null;
}

interface RssBlogPost {
  slug: string;
  title: string;
  excerpt?: string | null;
  description?: string | null;
  featuredImage?: string | null;
  content?: string | null;
  createdAt?: string | Date | null;
}

interface SitemapImageEntry {
  loc: string;
  caption: string;
}

interface SitemapXmlUrl {
  loc: string;
  lastmod?: string | Date | null;
  changefreq: string;
  priority: string;
  image?: SitemapImageEntry[] | undefined;
}

/** Structural subset of storage used by admin preview generators */
interface SitemapStorage {
  getAllBlogPosts: () => Promise<SitemapBlogPost[]>;
  getAllCategories: () => Promise<SitemapSlugRow[]>;
  getAllCalculations: () => Promise<SitemapSlugRow[]>;
}

export class SitemapService {
  private baseUrl = SITE_URL;
  private storage: SitemapStorage | null;

  constructor(storage?: SitemapStorage | null) {
    this.storage = storage ?? null;
  }

  // Ana sitemap
  async generateMainSitemap() {
    const currentDate = new Date().toISOString();

    const urls = [
      {
        loc: this.baseUrl,
        lastmod: currentDate,
        changefreq: 'daily',
        priority: '1.0',
      },
      {
        loc: `${this.baseUrl}/blog`,
        lastmod: currentDate,
        changefreq: 'daily',
        priority: '0.9',
      },
      {
        loc: `${this.baseUrl}/iletisim`,
        lastmod: currentDate,
        changefreq: 'monthly',
        priority: '0.8',
      },
    ];

    return this.generateXML(urls);
  }

  // Blog sitemap
  async generateBlogSitemap(blogPosts?: SitemapBlogPost[]) {
    const posts = blogPosts || (this.storage ? await this.storage.getAllBlogPosts() : []);
    const urls = posts.map((post) => ({
      loc: `${this.baseUrl}/blog/${post.slug}`,
      lastmod: post.updatedAt || post.createdAt,
      changefreq: 'weekly',
      priority: '0.8',
      image: post.featuredImage
        ? [
            {
              loc: post.featuredImage,
              caption: post.title,
            },
          ]
        : undefined,
    }));

    return this.generateXML(urls);
  }

  // Hesaplama kategorileri sitemap
  async generateCalculationsSitemap(
    categories?: SitemapSlugRow[],
    calculations?: SitemapSlugRow[],
  ) {
    const cats = categories || (this.storage ? await this.storage.getAllCategories() : []);
    const calcs = calculations || (this.storage ? await this.storage.getAllCalculations() : []);

    const categoryUrls = cats.map((cat) => ({
      loc: `${this.baseUrl}/kategori/${cat.slug}`,
      lastmod: cat.updatedAt || cat.createdAt,
      changefreq: 'weekly',
      priority: '0.7',
    }));

    const calculationUrls = calcs.map((calc) => ({
      loc: `${this.baseUrl}/hesaplama/${calc.slug}`,
      lastmod: calc.updatedAt || calc.createdAt,
      changefreq: 'monthly',
      priority: '0.6',
    }));

    return this.generateXML([...categoryUrls, ...calculationUrls]);
  }

  // Categories sitemap
  async generateCategoriesSitemap() {
    const categories = this.storage ? await this.storage.getAllCategories() : [];
    const urls = categories.map((cat) => ({
      loc: `${this.baseUrl}/kategori/${cat.slug}`,
      lastmod: cat.updatedAt || cat.createdAt || new Date().toISOString(),
      changefreq: 'weekly',
      priority: '0.7',
    }));

    return this.generateXML(urls);
  }

  // RSS Feed
  async generateRSSFeed() {
    const blogPosts = this.storage ? await this.storage.getAllBlogPosts() : [];
    return generateRSSFeedInternal(blogPosts || [], this.baseUrl);
  }

  // XML oluştur
  private generateXML(urls: SitemapXmlUrl[]) {
    let xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1"
        xmlns:news="http://www.google.com/schemas/sitemap-news/0.9">`;

    urls.forEach((url) => {
      xml += `
  <url>
    <loc>${escapeXml(url.loc)}</loc>
    <lastmod>${escapeXml(url.lastmod ?? '')}</lastmod>
    <changefreq>${escapeXml(url.changefreq)}</changefreq>
    <priority>${escapeXml(url.priority)}</priority>`;

      // Image sitemap desteği
      if (url.image) {
        url.image.forEach((img) => {
          xml += `
    <image:image>
      <image:loc>${escapeXml(img.loc)}</image:loc>
      <image:caption>${escapeXml(img.caption)}</image:caption>
    </image:image>`;
        });
      }

      xml += `
  </url>`;
    });

    xml += `
</urlset>`;

    return xml;
  }

  // Sitemap index oluştur
  // Eski çok parçalı yapı (sitemap-main/blog/calculations.xml) legacy'ydi ve yalnızca
  // Express dağıtımında çalışıyordu; Vercel tek sitemap (/api/sitemap.xml) kullanıyor.
  // İki dağıtımı da tek noktaya hizalayan basit bir index döndürülür.
  async generateSitemapIndex() {
    const currentDate = new Date().toISOString();

    return `<?xml version="1.0" encoding="UTF-8"?>
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <sitemap>
    <loc>${escapeXml(`${this.baseUrl}/api/sitemap.xml`)}</loc>
    <lastmod>${currentDate}</lastmod>
  </sitemap>
</sitemapindex>`;
  }

  /**
   * Complete public sitemap (single urlset): static pages, calculations,
   * published blog posts and active categories — fetched with lean column
   * selection (slug + dates only, never full HTML payloads).
   *
   * Accepts an optional Supabase client so the SAME generator runs inside the
   * Express app (request-scoped context) and the Vercel serverless function
   * (which has its own client). Without an injected client, a service-role
   * client is used to bypass RLS.
   */
  async generateFullSitemap(sb?: SupabaseClient): Promise<string> {
    let client: SupabaseClient;
    try {
      client = sb || runWithServiceRole(() => getSupabase());
    } catch (err) {
      // Degraded scenario (e.g. DB pool unavailable): serve the static pages
      // instead of hard-failing the sitemap endpoint with a 500.
      logger.warn('[Sitemap] Supabase client unavailable, serving static-only sitemap:', err);
      return buildSitemapXml(STATIC_PAGES);
    }

    const [calculations, blogPosts, categories, landings] = await Promise.all([
      fetchCalculationEntries(client),
      fetchBlogEntries(client),
      fetchCategoryEntries(client),
      fetchLandingEntries(client),
    ]);

    return buildSitemapXml([
      ...STATIC_PAGES,
      ...calculations,
      ...blogPosts,
      ...categories,
      ...landings,
    ]);
  }
}

/** Fetch active SEO landing page slugs (/hesapla/:slug) */
async function fetchLandingEntries(sb: SupabaseClient): Promise<SitemapEntry[]> {
  try {
    const { data, error } = await sb
      .from('seo_landing_pages')
      .select('slug, updated_at')
      .eq('is_active', true)
      .limit(500);

    if (error || !data) return [];

    return data.map((row: Record<string, unknown>) => ({
      loc: `${SITE_URL}/hesapla/${row['slug']}`,
      lastmod: formatDate(row['updated_at']),
      changefreq: 'weekly',
      priority: 0.8,
    }));
  } catch (err) {
    logger.warn('[Sitemap] Failed to fetch landing pages:', err);
    return [];
  }
}

interface SitemapEntry {
  loc: string;
  lastmod?: string;
  changefreq: string;
  priority: number;
}

/** Fetch all calculation slugs with their updated dates (deleted excluded) */
async function fetchCalculationEntries(sb: SupabaseClient): Promise<SitemapEntry[]> {
  try {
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
async function fetchBlogEntries(sb: SupabaseClient): Promise<SitemapEntry[]> {
  try {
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

/** Fetch active category slugs */
async function fetchCategoryEntries(sb: SupabaseClient): Promise<SitemapEntry[]> {
  try {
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

// XML escaping — slug, başlık ve görsel URL'leri & < > " ' içerebilir; kaçırılmazsa
// geçersiz XML üretilir ve sitemap/RSS arama motorlarında bozulur.
function escapeXml(str: string | Date): string {
  return String(str)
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
  { loc: `${SITE_URL}/vergi-takvimi`, changefreq: 'daily', priority: 0.8 },
  { loc: `${SITE_URL}/mali-parametreler`, changefreq: 'weekly', priority: 0.8 },
  { loc: `${SITE_URL}/tcmb-kurlar`, changefreq: 'daily', priority: 0.7 },
  { loc: `${SITE_URL}/tufe-endeks`, changefreq: 'monthly', priority: 0.7 },
  { loc: `${SITE_URL}/yif-endeks`, changefreq: 'monthly', priority: 0.6 },
  { loc: `${SITE_URL}/tuik-istatistik`, changefreq: 'monthly', priority: 0.6 },
  { loc: `${SITE_URL}/birim-donusum`, changefreq: 'monthly', priority: 0.5 },
  { loc: `${SITE_URL}/editor-picks`, changefreq: 'weekly', priority: 0.7 },
  { loc: `${SITE_URL}/iletisim`, changefreq: 'monthly', priority: 0.5 },
  { loc: `${SITE_URL}/hakkimizda`, changefreq: 'monthly', priority: 0.4 },
  { loc: `${SITE_URL}/gizlilik`, changefreq: 'yearly', priority: 0.2 },
  { loc: `${SITE_URL}/kullanim`, changefreq: 'yearly', priority: 0.2 },
  { loc: `${SITE_URL}/kvkk`, changefreq: 'yearly', priority: 0.2 },
  { loc: `${SITE_URL}/cerez`, changefreq: 'yearly', priority: 0.2 },
];

// --- Public route registration (was server/routes/sitemap.ts) ---
// In-memory cache (5 minutes)
let cachedSitemap: string | null = null;
let cacheTimestamp = 0;
const CACHE_TTL = 5 * 60 * 1000;

/** Recent published posts for the RSS feed (full content fields) */
async function fetchRecentBlogPosts(sb: SupabaseClient) {
  try {
    const { data, error } = await sb
      .from('blog_posts')
      .select('slug, title, excerpt, description, featured_image, created_at, updated_at')
      .eq('published', true)
      .order('created_at', { ascending: false })
      .limit(20);

    if (error || !data) return [];
    return data.map((row: Record<string, unknown>) => ({
      slug: String(row['slug'] ?? ''),
      title: String(row['title'] ?? ''),
      excerpt: row['excerpt'] ? String(row['excerpt']) : undefined,
      description: row['description'] ? String(row['description']) : undefined,
      featuredImage: row['featured_image'] ? String(row['featured_image']) : undefined,
      createdAt: row['created_at'] ? String(row['created_at']) : undefined,
    }));
  } catch (err) {
    logger.warn('[Sitemap] Failed to fetch blog posts for RSS:', err);
    return [];
  }
}

export function registerSitemapRoute(app: Express): void {
  const sitemapService = new SitemapService();

  const sitemapHandler = asyncHandler(async (_req: Request, res: Response) => {
    // Return cached version if fresh
    if (cachedSitemap && Date.now() - cacheTimestamp < CACHE_TTL) {
      res.setHeader('Content-Type', 'application/xml; charset=utf-8');
      res.setHeader('Cache-Control', 'public, max-age=300');
      res.send(cachedSitemap);
      return;
    }

    const xml = await sitemapService.generateFullSitemap();

    // Update cache
    cachedSitemap = xml;
    cacheTimestamp = Date.now();

    res.setHeader('Content-Type', 'application/xml; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=300');
    res.send(xml);
  });

  // Canonical URL (robots.txt points here) + legacy alias. Both are registered
  // before express.static so the dynamic DB-driven sitemap always wins over
  // any stale build-time file.
  app.get(['/sitemap.xml', '/api/sitemap.xml'], sitemapHandler);

  app.get(
    '/feed.xml',
    asyncHandler(async (_req: Request, res: Response) => {
      let client: SupabaseClient | null = null;
      try {
        client = runWithServiceRole(() => getSupabase());
      } catch (err) {
        logger.warn('[RSS] Supabase client unavailable:', err);
      }
      const posts = client ? await fetchRecentBlogPosts(client) : [];
      res.setHeader('Content-Type', 'application/rss+xml; charset=utf-8');
      res.setHeader('Cache-Control', 'public, max-age=900');
      res.send(generateRSSFeedInternal(posts, SITE_URL));
    }),
  );
}

// RSS Feed oluşturucu (internal)
function generateRSSFeedInternal(blogPosts: RssBlogPost[], baseUrl: string) {
  const currentDate = new Date().toISOString();

  let rss = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:content="http://purl.org/rss/1.0/modules/content/" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>FinancialCalcPro Blog</title>
    <description>Finansal hesaplama, muhasebe ve yatırım konularında güncel bilgiler</description>
    <link>${escapeXml(`${baseUrl}/blog`)}</link>
    <atom:link href="${escapeXml(`${baseUrl}/feed.xml`)}" rel="self" type="application/rss+xml"/>
    <language>tr-TR</language>
    <lastBuildDate>${currentDate}</lastBuildDate>
    <generator>FinancialCalcPro RSS Generator</generator>
    <image>
      <url>${escapeXml(`${baseUrl}/logo.png`)}</url>
      <title>FinancialCalcPro</title>
      <link>${escapeXml(baseUrl)}</link>
    </image>`;

  blogPosts.slice(0, 20).forEach((post) => {
    rss += `
    <item>
      <title><![CDATA[${post.title}]]></title>
      <description><![CDATA[${post.excerpt || post.description || ''}]]></description>
      <link>${escapeXml(`${baseUrl}/blog/${post.slug}`)}</link>
      <guid>${escapeXml(`${baseUrl}/blog/${post.slug}`)}</guid>
      <pubDate>${post.createdAt ? new Date(post.createdAt).toUTCString() : new Date().toUTCString()}</pubDate>
      <author>info@financialcalcpro.com (FinancialCalcPro)</author>`;

    if (post.featuredImage) {
      rss += `
      <enclosure url="${escapeXml(post.featuredImage)}" type="image/jpeg"/>`;
    }

    if (post.content) {
      rss += `
      <content:encoded><![CDATA[${post.content}]]></content:encoded>`;
    }

    rss += `
    </item>`;
  });

  rss += `
  </channel>
</rss>`;

  return rss;
}
