import { type Request, type Response, type NextFunction } from 'express';
import { storage } from '../storage';
import { apiCache } from './cache-manager.ts';
import { logger } from './logger.js';

const CRAWLER_PATTERNS = [
  /Googlebot/i,
  /Google-InspectionTool/i,
  /Google-Extended/i,
  /GPTBot/i,
  /ClaudeBot/i,
  /Claude-Web/i,
  /anthropic-ai/i,
  /PerplexityBot/i,
  /bingbot/i,
  /BingPreview/i,
  /facebookexternalhit/i,
  /Twitterbot/i,
  /LinkedInBot/i,
  /Slackbot/i,
  /WhatsApp/i,
  /TelegramBot/i,
  /Discordbot/i,
  /Applebot/i,
  /Applebot-Extended/i,
  /Bytespider/i,
  /CCBot/i,
  /cohere-ai/i,
  /meta-externalagent/i,
  /YandexBot/i,
  /Baiduspider/i,
  /SeekportBot/i,
  /SemrushBot/i,
  /AhrefsBot/i,
  /MJ12bot/i,
];

function isCrawler(userAgent: string): boolean {
  return CRAWLER_PATTERNS.some((pattern) => pattern.test(userAgent));
}

function stripHtml(html: string): string {
  return html
    .replace(/<[^>]*>/g, '')
    .replace(/&[^;]+;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function prerenderTemplate(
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
  <title>${title} | FinancialCalcPro</title>
  <meta name="description" content="${description}" />
  <meta name="robots" content="index, follow" />
  <link rel="canonical" href="https://financialcalcpro.vercel.app${canonical}" />
  <meta property="og:title" content="${title}" />
  <meta property="og:description" content="${description}" />
  <meta property="og:url" content="https://financialcalcpro.vercel.app${canonical}" />
  <meta property="og:type" content="website" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${title}" />
  <meta name="twitter:description" content="${description}" />
  <meta name="citation_title" content="${title}" />
  <meta name="citation_description" content="${description}" />
  <meta name="citation_language" content="tr-TR" />
  <meta name="citation_publisher" content="FinancialCalcPro" />
  <meta name="citation_public_url" content="https://financialcalcpro.vercel.app${canonical}" />
  <link rel="llms-txt" href="/llms.txt" />
</head>
<body>
  <header>
    <nav>
      <a href="/">FinancialCalcPro</a>
      <a href="/hesaplamalar">Tüm Hesaplamalar</a>
      <a href="/blog">Blog</a>
    </nav>
  </header>
  <main>
    <h1>${title}</h1>
    <p>${description}</p>
    <div class="content">${contentHtml}</div>
  </main>
  <footer>
    <p>&copy; ${new Date().getFullYear()} FinancialCalcPro</p>
    <nav>
      <a href="/hakkimizda">Hakkımızda</a>
      <a href="/iletisim">İletişim</a>
      <a href="/gizlilik-politikasi">Gizlilik Politikası</a>
    </nav>
  </footer>
</body>
</html>`;
}

export function crawlerPrerenderMiddleware(req: Request, res: Response, next: NextFunction) {
  const userAgent = (req.headers['user-agent'] || '').trim();

  // Only intercept crawlers for GET requests to HTML pages
  if (
    !userAgent ||
    req.method !== 'GET' ||
    req.path.startsWith('/api/') ||
    req.path.startsWith('/assets/')
  ) {
    return next();
  }

  if (!isCrawler(userAgent)) {
    return next();
  }

  logger.info(
    `[CrawlerPrerender] Serving pre-rendered content for ${req.path} (UA: ${userAgent.substring(0, 60)})`,
  );

  // Match routes and serve pre-rendered content
  const calculationMatch = req.path.match(/^\/hesaplama\/(.+)/);
  if (calculationMatch) {
    const slug = calculationMatch[1]!;
    const cacheKey = `prerender:crawler:calc:${slug}`;
    const cached = apiCache.get(cacheKey);
    if (cached && typeof cached === 'string') {
      res.setHeader('X-Prerender', 'HIT');
      return res.send(cached);
    }

    storage
      .getCalculationBySlug(slug)
      .then((calculation) => {
        if (!calculation) {
          return next();
        }

        const title = calculation.metaTitle || `${calculation.title} Hesaplama Aracı`;
        const description =
          calculation.metaDescription ||
          calculation.description ||
          `${calculation.title} hesaplama aracı.`;
        const explanation = calculation.explanation
          ? `<section><h2>${calculation.title} Detaylı Açıklama</h2><p>${stripHtml(calculation.explanation)}</p></section>`
          : '';

        const html = prerenderTemplate(
          title,
          description,
          `<section><h2>${calculation.title} Nedir?</h2><p>${description}</p></section>${explanation}`,
          `/hesaplama/${slug}`,
        );
        apiCache.set(cacheKey, html);
        res.setHeader('X-Prerender', 'MISS');
        res.send(html);
      })
      .catch(() => next());

    return;
  }

  const blogMatch = req.path.match(/^\/blog\/(.+)/);
  if (blogMatch) {
    const slug = blogMatch[1]!;
    const cacheKey = `prerender:crawler:blog:${slug}`;
    const cached = apiCache.get(cacheKey);
    if (cached && typeof cached === 'string') {
      res.setHeader('X-Prerender', 'HIT');
      return res.send(cached);
    }

    storage
      .getBlogPostBySlug(slug)
      .then((blog) => {
        if (!blog) {
          return next();
        }

        const title = blog.seoTitle || blog.metaTitle || blog.title;
        const description =
          blog.seoDescription || blog.metaDescription || blog.excerpt || blog.title;
        const content = blog.content ? stripHtml(blog.content).substring(0, 2000) : '';
        const author = blog.author || 'FinancialCalcPro';

        const html = prerenderTemplate(
          title,
          description,
          `<article><p>Yazar: ${author}</p><p>${content}</p></article>`,
          `/blog/${slug}`,
        );
        apiCache.set(cacheKey, html);
        res.setHeader('X-Prerender', 'MISS');
        res.send(html);
      })
      .catch(() => next());

    return;
  }

  // For other pages, pass through
  next();
}
