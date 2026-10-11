import type { Request, Response, NextFunction } from 'express';
import { runWithServiceRole } from '../database.js';
import { storage } from '../storage/index.js';
import { isBotRequest } from './bot-detector.js';
import * as cache from './server-cache.js';
import { logger } from './logger.js';
import { renderCalculationHtml, renderBlogHtml, renderCategoryHtml } from './ssr-renderer.js';

const SITE_URL =
  process.env.BASE_URL || process.env.SITE_URL || 'https://financialcalcpro.vercel.app';
const BOT_META_TTL = 10 * 60 * 1000;

interface PageMeta {
  title: string;
  description: string;
  keywords: string;
  url: string;
  image: string;
  type: string;
  author?: string;
  publishedTime?: string;
  modifiedTime?: string;
  schema?: Record<string, unknown>;
}

function toIsoString(date: Date | string | null | undefined): string | undefined {
  if (!date) return undefined;
  if (typeof date === 'string') return date;
  return date.toISOString();
}

interface RouteMatch {
  type: 'calculation' | 'blog' | 'category';
  slug: string;
}

const ROUTE_MATCHERS: Array<{ re: RegExp; type: 'calculation' | 'blog' | 'category' }> = [
  { re: /^\/hesaplama\/([^/?#]+)\/?$/, type: 'calculation' },
  { re: /^\/blog\/([^/?#]+)\/?$/, type: 'blog' },
  { re: /^\/kategori\/([^/?#]+)\/?$/, type: 'category' },
];

const SLUG_RE = /^[a-z0-9\u00C0-\u024F-_]{1,120}$/i;

function escapeHtmlText(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function escapeHtmlAttr(text: string): string {
  return escapeHtmlText(text).replace(/'/g, '&#39;');
}

function stripHtml(html: string): string {
  return html
    .replace(/<[^>]*>/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function truncate(text: string, maxLen: number): string {
  if (text.length <= maxLen) return text;
  return text.substring(0, maxLen - 3) + '...';
}

function matchRoute(path: string): RouteMatch | null {
  for (const { re, type } of ROUTE_MATCHERS) {
    const m = path.match(re);
    if (m && m[1] && SLUG_RE.test(m[1])) {
      return { type, slug: m[1] };
    }
  }
  return null;
}

async function loadMeta(type: string, slug: string): Promise<PageMeta | null> {
  return cache.getOrSet(
    `botmeta:${type}:${slug}`,
    async () => {
      if (type === 'calculation') {
        const c = await runWithServiceRole(async () => storage.getCalculationBySlug(slug));
        if (!c) return null;
        const categoryName = (c as any)?.categories?.name || c.category;
        return {
          title: c.metaTitle || `${c.title} | Finansal Hesaplama Aracı`,
          description: truncate(
            c.metaDescription ||
              c.description ||
              `${c.title} hesaplama aracı. Hızlı ve güvenli finansal hesaplama.`,
            300,
          ),
          keywords: c.keywords || `${c.title}, hesaplama aracı, ${categoryName || 'finans'}`,
          url: `${SITE_URL}/hesaplama/${slug}`,
          image: `${SITE_URL}/og-image.png`,
          type: 'website',
          modifiedTime: toIsoString(c.updatedAt || c.createdAt),
        };
      }

      if (type === 'blog') {
        const p = await runWithServiceRole(async () => storage.getBlogPostBySlug(slug));
        if (!p || !p.published) return null;
        const desc =
          p.metaDescription ||
          p.seoDescription ||
          p.excerpt ||
          (p.content ? stripHtml(p.content) : '');
        const keywords =
          p.seoKeywords ||
          p.keywords ||
          (p.tags ? (Array.isArray(p.tags) ? p.tags.join(', ') : p.tags) : '');
        return {
          title: p.metaTitle || p.seoTitle || p.title,
          description: truncate(desc, 300),
          keywords: keywords || p.title,
          url: `${SITE_URL}/blog/${slug}`,
          image: p.featuredImage
            ? p.featuredImage.startsWith('http')
              ? p.featuredImage
              : `${SITE_URL}${p.featuredImage}`
            : `${SITE_URL}/og-image.png`,
          type: 'article',
          author: p.author || undefined,
          publishedTime: toIsoString(p.createdAt),
          modifiedTime: toIsoString(p.updatedAt || p.createdAt),
        };
      }

      if (type === 'category') {
        const cat = await runWithServiceRole(async () => storage.getCategoryBySlug(slug));
        if (!cat) return null;
        return {
          title: cat.metaTitle || `${cat.name} Hesaplama Araçları | FinancialCalcPro`,
          description: truncate(
            cat.metaDescription ||
              cat.description ||
              `${cat.name} kategorisi için finansal hesaplama araçları.`,
            300,
          ),
          keywords: cat.keywords || `${cat.name}, hesaplama, finans`,
          url: `${SITE_URL}/kategori/${slug}`,
          image: `${SITE_URL}/og-image.png`,
          type: 'website',
        };
      }

      return null;
    },
    BOT_META_TTL,
  );
}

function injectMeta(html: string, meta: PageMeta): string {
  const esc = escapeHtmlAttr;
  let result = html;

  result = result.replace(
    /<title>[\s\S]*?<\/title>/i,
    `<title>${escapeHtmlText(meta.title)}</title>`,
  );
  result = result.replace(
    /<meta name="description"[^>]*>/i,
    `<meta name="description" content="${esc(meta.description)}" />`,
  );
  result = result.replace(
    /<meta name="keywords"[^>]*>/i,
    `<meta name="keywords" content="${esc(meta.keywords)}" />`,
  );
  result = result.replace(
    /<meta property="og:title"[^>]*>/i,
    `<meta property="og:title" content="${esc(meta.title)}" />`,
  );
  result = result.replace(
    /<meta property="og:description"[^>]*>/i,
    `<meta property="og:description" content="${esc(meta.description)}" />`,
  );
  result = result.replace(
    /<meta property="og:url"[^>]*>/i,
    `<meta property="og:url" content="${esc(meta.url)}" />`,
  );
  result = result.replace(
    /<meta property="og:image"[^>]*>/i,
    `<meta property="og:image" content="${esc(meta.image)}" />`,
  );
  result = result.replace(
    /<meta property="og:type" content="website"\s*\/>/i,
    `<meta property="og:type" content="${esc(meta.type)}" />`,
  );
  result = result.replace(
    /<link rel="canonical"[^>]*>/i,
    `<link rel="canonical" href="${esc(meta.url)}" />`,
  );

  const twitterTags = [
    `<meta name="twitter:title" content="${esc(meta.title)}" />`,
    `<meta name="twitter:description" content="${esc(meta.description)}" />`,
    `<meta name="twitter:image" content="${esc(meta.image)}" />`,
  ].join('\n    ');

  const articleTags: string[] = [];
  if (meta.publishedTime) {
    articleTags.push(
      `<meta property="article:published_time" content="${esc(meta.publishedTime)}" />`,
    );
  }
  if (meta.modifiedTime) {
    articleTags.push(
      `<meta property="article:modified_time" content="${esc(meta.modifiedTime)}" />`,
    );
  }
  if (meta.author) {
    articleTags.push(`<meta property="article:author" content="${esc(meta.author)}" />`);
  }

  const extraTags = twitterTags + (articleTags.length ? '\n    ' + articleTags.join('\n    ') : '');
  result = result.replace('</head>', `    ${extraTags}\n  </head>`);

  if (meta.type === 'article' && meta.publishedTime) {
    const schema = {
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline: meta.title,
      description: meta.description,
      datePublished: meta.publishedTime,
      dateModified: meta.modifiedTime,
      author: meta.author ? { '@type': 'Person', name: meta.author } : undefined,
    };
    const jsonLd = JSON.stringify(schema).replace(/</g, '\\u003c');
    result = result.replace(
      '</body>',
      `  <script type="application/ld+json">\n  ${jsonLd}\n  </script>\n  </body>`,
    );
  }

  return result;
}

async function loadSsrHtml(
  type: 'calculation' | 'blog' | 'category',
  slug: string,
  baseTemplate: string,
): Promise<string | null> {
  return cache.getOrSet(
    `botssr:${type}:${slug}`,
    async () => {
      if (type === 'calculation') {
        const c = await runWithServiceRole(async () => storage.getCalculationBySlug(slug));
        if (!c) return null;
        const categoryName = (c as any)?.categories?.name || c.category;
        let fields: { label: string; type: string; placeholder?: string }[] = [];
        try {
          const rawSchema = (c as any).schema;
          if (typeof rawSchema === 'string') {
            const parsed = JSON.parse(rawSchema);
            fields = parsed.fields || [];
          } else if (rawSchema && typeof rawSchema === 'object') {
            fields = rawSchema.fields || [];
          }
        } catch {
          // ignore schema parsing error
        }

        return renderCalculationHtml(
          {
            title: c.title,
            description: c.description,
            metaTitle: c.metaTitle,
            metaDescription: c.metaDescription,
            keywords: c.keywords,
            explanation: (c as any).explanation || null,
            slug,
            categoryName,
            fields: fields.map((f) => ({
              label: f.label || (f as any).name || 'Alan',
              type: f.type || 'text',
              placeholder: f.placeholder,
            })),
            updatedAt: c.updatedAt,
            createdAt: c.createdAt,
          },
          baseTemplate,
        );
      }

      if (type === 'blog') {
        const p = await runWithServiceRole(async () => storage.getBlogPostBySlug(slug));
        if (!p || !p.published) return null;
        return renderBlogHtml(
          {
            title: p.title,
            metaTitle: p.metaTitle,
            seoTitle: p.seoTitle,
            metaDescription: p.metaDescription,
            seoDescription: p.seoDescription,
            excerpt: p.excerpt,
            content: p.content,
            slug,
            author: p.author,
            featuredImage: p.featuredImage,
            tags: p.tags,
            createdAt: p.createdAt,
            updatedAt: p.updatedAt,
            category: p.category,
          },
          baseTemplate,
        );
      }

      if (type === 'category') {
        const cat = await runWithServiceRole(async () => storage.getCategoryBySlug(slug));
        if (!cat) return null;
        return renderCategoryHtml(
          {
            name: cat.name,
            slug,
            description: cat.description,
            metaTitle: cat.metaTitle,
            metaDescription: cat.metaDescription,
            keywords: cat.keywords,
          },
          baseTemplate,
        );
      }

      return null;
    },
    BOT_META_TTL,
  );
}

export function botMetaMiddleware(getTemplate: () => string) {
  return async function (req: Request, res: Response, next: NextFunction): Promise<void> {
    if (req.method !== 'GET' && req.method !== 'HEAD') return next();
    if (!isBotRequest(req)) return next();

    const path = req.path ?? (req.originalUrl || '').split('?')[0];
    const match = matchRoute(path);
    if (!match) return next();

    try {
      const template = getTemplate();

      // 1. Bot crawler için tam içerikli hafif SSR render dene
      const ssrHtml = await loadSsrHtml(match.type, match.slug, template);
      if (ssrHtml) {
        res.setHeader('Content-Type', 'text/html; charset=utf-8');
        res.setHeader('Cache-Control', 'public, max-age=300, s-maxage=600');
        res.setHeader('Vary', 'User-Agent');
        res.setHeader('X-Bot-SSR', match.type);
        res.send(ssrHtml);
        return;
      }

      // 2. Yedek: meta-tag enjeksiyonu
      const meta = await loadMeta(match.type, match.slug);
      if (!meta) return next();

      const html = injectMeta(template, meta);

      res.setHeader('Content-Type', 'text/html; charset=utf-8');
      res.setHeader('Cache-Control', 'public, max-age=300, s-maxage=600');
      res.setHeader('Vary', 'User-Agent');
      res.setHeader('X-Bot-Meta', '1');
      res.send(html);
    } catch (err) {
      logger.warn('[BotMeta] SSR / injection failed, falling back to SPA shell', {
        err: err instanceof Error ? err.message : String(err),
        path: req.path,
      });
      next();
    }
  };
}

export function invalidateBotMeta(type: 'calculation' | 'blog' | 'category', slug: string): void {
  cache.del(`botmeta:${type}:${slug}`);
  cache.del(`botssr:${type}:${slug}`);
}
