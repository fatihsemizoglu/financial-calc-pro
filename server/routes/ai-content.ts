import { type Express, type Request, type Response } from 'express';
import { storage } from '../storage';
import { asyncHandler, NotFoundError } from '../lib/error-handler';
import { apiCache } from '../lib/cache-manager.ts';
import { logger } from '../lib/logger.js';

function stripHtml(html: string): string {
  return html
    .replace(/<[^>]*>/g, '')
    .replace(/&[^;]+;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function registerAIContentRoutes(app: Express) {
  // GET /api/content/calculations/:slug - Machine-readable calculation content for AI
  app.get(
    '/api/content/calculations/:slug',
    asyncHandler(async (req: Request, res: Response) => {
      const slug = req.params.slug;
      if (!slug) throw new NotFoundError('Calculation');
      const cacheKey = `ai-content:calc:${slug}`;

      const cached = apiCache.get(cacheKey);
      if (cached) {
        res.setHeader('X-Cache', 'HIT');
        return res.json(cached);
      }

      const calculation = await storage.getCalculationBySlug(slug);
      if (!calculation) {
        throw new NotFoundError('Calculation');
      }

      const plainExplanation = calculation.explanation ? stripHtml(calculation.explanation) : null;

      const result = {
        title: calculation.title,
        description: calculation.description,
        explanation: plainExplanation,
        category: calculation.category || null,
        slug: calculation.slug,
        formula: calculation.formula,
        fields: (() => {
          try {
            return JSON.parse(calculation.fields || '[]');
          } catch {
            return [];
          }
        })(),
        faq: [
          {
            question: `${calculation.title} nedir?`,
            answer: calculation.description || `${calculation.title} hesaplama aracı.`,
          },
          {
            question: `${calculation.title} nasıl hesaplanır?`,
            answer: `${calculation.title} için gerekli değerleri girip hesapla butonuna tıklayın.`,
          },
          {
            question: `${calculation.title} ücretsiz mi?`,
            answer: 'Evet, FinancialCalcPro üzerindeki tüm hesaplama araçları ücretsizdir.',
          },
        ],
        lastUpdated: calculation.updatedAt?.toISOString() || calculation.createdAt?.toISOString(),
        source: {
          name: 'FinancialCalcPro',
          url: `https://financialcalcpro.vercel.app/hesaplama/${calculation.slug}`,
          type: 'Financial Calculator',
        },
      };

      apiCache.set(cacheKey, result);
      res.setHeader('X-Cache', 'MISS');
      return res.json(result);
    }),
  );

  // GET /api/content/blog/:slug - Machine-readable blog content for AI
  app.get(
    '/api/content/blog/:slug',
    asyncHandler(async (req: Request, res: Response) => {
      const slug = req.params.slug;
      if (!slug) throw new NotFoundError('Blog post');
      const cacheKey = `ai-content:blog:${slug}`;

      const cached = apiCache.get(cacheKey);
      if (cached) {
        res.setHeader('X-Cache', 'HIT');
        return res.json(cached);
      }

      const blog = await storage.getBlogPostBySlug(slug);
      if (!blog) {
        throw new NotFoundError('Blog post');
      }

      const plainContent = blog.content ? stripHtml(blog.content) : null;
      const plainExcerpt = blog.excerpt ? stripHtml(blog.excerpt) : null;

      const tags = (() => {
        if (Array.isArray(blog.tags)) return blog.tags;
        if (typeof blog.tags === 'string' && blog.tags) {
          return blog.tags
            .split(',')
            .map((t) => t.trim())
            .filter(Boolean);
        }
        return [];
      })();

      const result = {
        title: blog.title,
        excerpt: plainExcerpt,
        content: plainContent,
        author: blog.author,
        tags,
        category: blog.category || null,
        slug: blog.slug,
        publishedDate: blog.createdAt?.toISOString(),
        lastUpdated: blog.updatedAt?.toISOString() || blog.createdAt?.toISOString(),
        source: {
          name: 'FinancialCalcPro',
          url: `https://financialcalcpro.vercel.app/blog/${blog.slug}`,
          type: 'Blog Post',
        },
      };

      apiCache.set(cacheKey, result);
      res.setHeader('X-Cache', 'MISS');
      return res.json(result);
    }),
  );

  // GET /api/content - List all content for AI crawlers
  app.get(
    '/api/content',
    asyncHandler(async (_req: Request, res: Response) => {
      const cacheKey = 'ai-content:index';
      const cached = apiCache.get(cacheKey);
      if (cached) {
        res.setHeader('X-Cache', 'HIT');
        return res.json(cached);
      }

      const [calculations, blogPosts] = await Promise.all([
        storage.getAllCalculations(),
        storage.getAllPublishedBlogPosts(),
      ]);

      const result = {
        siteName: 'FinancialCalcPro',
        description: "Türkiye'nin kapsamlı finansal hesaplama platformu",
        language: 'tr-TR',
        baseUrl: 'https://financialcalcpro.vercel.app',
        calculations: (calculations || []).map((c: any) => ({
          title: c.title,
          slug: c.slug,
          description: c.description,
          category: c.category,
          url: `/hesaplama/${c.slug}`,
          lastUpdated: c.updatedAt?.toISOString() || c.createdAt?.toISOString(),
        })),
        blogPosts: (blogPosts || []).map((b: any) => ({
          title: b.title,
          slug: b.slug,
          excerpt: b.excerpt ? stripHtml(b.excerpt) : null,
          author: b.author,
          category: b.category,
          tags: (() => {
            if (Array.isArray(b.tags)) return b.tags;
            if (typeof b.tags === 'string' && b.tags) {
              return b.tags
                .split(',')
                .map((t: string) => t.trim())
                .filter(Boolean);
            }
            return [];
          })(),
          url: `/blog/${b.slug}`,
          publishedDate: b.createdAt?.toISOString(),
          lastUpdated: b.updatedAt?.toISOString() || b.createdAt?.toISOString(),
        })),
      };

      apiCache.set(cacheKey, result);
      return res.json(result);
    }),
  );

  logger.info('[AIContent] Machine-readable content API routes registered');
}
