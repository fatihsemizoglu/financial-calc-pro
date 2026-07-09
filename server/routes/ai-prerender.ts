import { type Express, type Request, type Response } from 'express';
import { storage } from '../storage';
import { asyncHandler, NotFoundError } from '../lib/error-handler';
import { apiCache } from '../lib/cache-manager.ts';
import { logger } from '../lib/logger.js';
import { getSupabase } from '../database';

const SITE_URL = 'https://financialcalcpro.vercel.app';
const SITE_NAME = 'FinancialCalcPro';

function stripHtml(html: string): string {
  return html
    .replace(/<[^>]*>/g, '')
    .replace(/&[^;]+;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function htmlTemplate(
  title: string,
  description: string,
  contentHtml: string,
  canonical: string,
): string {
  return `<!DOCTYPE html>
<html lang="tr-TR">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${title} | ${SITE_NAME}</title>
  <meta name="description" content="${description}" />
  <meta name="robots" content="index, follow" />
  <link rel="canonical" href="${SITE_URL}${canonical}" />
  <meta property="og:title" content="${title}" />
  <meta property="og:description" content="${description}" />
  <meta property="og:url" content="${SITE_URL}${canonical}" />
  <meta property="og:type" content="website" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${title}" />
  <meta name="twitter:description" content="${description}" />
  <meta name="citation_title" content="${title}" />
  <meta name="citation_description" content="${description}" />
  <meta name="citation_language" content="tr-TR" />
  <meta name="citation_publisher" content="${SITE_NAME}" />
  <meta name="citation_public_url" content="${SITE_URL}${canonical}" />
  <link rel="llms-txt" href="/llms.txt" />
  <link rel="canonical" href="${SITE_URL}${canonical}" />
</head>
<body>
  <header>
    <nav>
      <a href="/">${SITE_NAME}</a>
      <a href="/hesaplamalar">Tüm Hesaplamalar</a>
      <a href="/blog">Blog</a>
    </nav>
  </header>
  <main>
    <h1>${title}</h1>
    <p class="seo-description">${description}</p>
    <div class="content">
      ${contentHtml}
    </div>
  </main>
  <footer>
    <p>&copy; ${new Date().getFullYear()} ${SITE_NAME}. Tüm hakları saklıdır.</p>
    <nav>
      <a href="/hakkimizda">Hakkımızda</a>
      <a href="/iletisim">İletişim</a>
      <a href="/gizlilik-politikasi">Gizlilik Politikası</a>
    </nav>
  </footer>
</body>
</html>`;
}

export function registerAIPrerenderRoutes(app: Express) {
  // Pre-rendered calculation page for AI crawlers
  app.get(
    '/api/prerender/hesaplama/:slug',
    asyncHandler(async (req: Request, res: Response) => {
      const slug = req.params.slug;
      if (!slug) throw new NotFoundError('Calculation');
      const cacheKey = `prerender:calc:${slug}`;

      const cached = apiCache.get(cacheKey);
      if (cached && typeof cached === 'string') {
        res.setHeader('X-Cache', 'HIT');
        res.setHeader('Content-Type', 'text/html; charset=utf-8');
        return res.send(cached);
      }

      const calculation = await storage.getCalculationBySlug(slug);
      if (!calculation) {
        throw new NotFoundError('Calculation');
      }

      const title = calculation.metaTitle || `${calculation.title} Hesaplama Aracı`;
      const description =
        calculation.metaDescription ||
        calculation.description ||
        `${calculation.title} hesaplama aracı ile kolay ve hızlı finansal hesaplamalar yapın.`;
      const plainExplanation = calculation.explanation
        ? `<section><h2>${calculation.title} Hakkında Detaylı Bilgi</h2><p>${stripHtml(calculation.explanation)}</p></section>`
        : '';

      const contentHtml = `
        <section>
          <h2>${calculation.title} Nedir?</h2>
          <p>${description}</p>
        </section>
        ${plainExplanation}
        <section>
          <h2>${calculation.title} Kullanım Alanları</h2>
          <p>${calculation.title} hesaplama aracı, finansal işlemlerinizde size yardımcı olmak için tasarlanmıştır. Güncel mevzuat ve piyasa verilerine dayanarak doğru sonuçlar üretir.</p>
        </section>
        <section>
          <h2>Sık Sorulan Sorular</h2>
          <h3>${calculation.title} nasıl hesaplanır?</h3>
          <p>${calculation.description || `${calculation.title} aracımıza gerekli bilgileri girdikten sonra hesapla butonuna tıklayarak anında sonuç alabilirsiniz.`}</p>
          <h3>${calculation.title} ücretsiz mi?</h3>
          <p>Evet, FinancialCalcPro üzerindeki tüm hesaplama araçları tamamen ücretsizdir.</p>
        </section>
      `;

      const html = htmlTemplate(title, description, contentHtml, `/hesaplama/${calculation.slug}`);

      apiCache.set(cacheKey, html);
      res.setHeader('Content-Type', 'text/html; charset=utf-8');
      return res.send(html);
    }),
  );

  // Pre-rendered blog page for AI crawlers
  app.get(
    '/api/prerender/blog/:slug',
    asyncHandler(async (req: Request, res: Response) => {
      const slug = req.params.slug;
      if (!slug) throw new NotFoundError('Blog post');
      const cacheKey = `prerender:blog:${slug}`;

      const cached = apiCache.get(cacheKey);
      if (cached && typeof cached === 'string') {
        res.setHeader('X-Cache', 'HIT');
        res.setHeader('Content-Type', 'text/html; charset=utf-8');
        return res.send(cached);
      }

      const blog = await storage.getBlogPostBySlug(slug);
      if (!blog) {
        throw new NotFoundError('Blog post');
      }

      // Only show published posts
      const sb = getSupabase();
      const { data: post } = await sb
        .from('blog_posts')
        .select('*')
        .eq('slug', slug)
        .eq('published', true)
        .single();

      if (!post) {
        throw new NotFoundError('Blog post');
      }

      const title = blog.seoTitle || blog.metaTitle || blog.title;
      const description = blog.seoDescription || blog.metaDescription || blog.excerpt || blog.title;
      const content = blog.content ? stripHtml(blog.content) : '';
      const author = blog.author || 'FinancialCalcPro';
      const date = blog.createdAt ? new Date(blog.createdAt).toLocaleDateString('tr-TR') : '';

      const contentHtml = `
        <article>
          <header>
            <p>Yazar: ${author} | Tarih: ${date}</p>
          </header>
          <div>
            <p>${content}</p>
          </div>
        </article>
      `;

      const html = htmlTemplate(title, description, contentHtml, `/blog/${blog.slug}`);

      apiCache.set(cacheKey, html);
      res.setHeader('Content-Type', 'text/html; charset=utf-8');
      return res.send(html);
    }),
  );

  logger.info('[AIPrerender] Pre-rendering routes registered for AI crawlers');
}
