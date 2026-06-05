import { Router } from 'express';

// Sitemap generator service
export class SitemapService {
  private baseUrl = process.env.BASE_URL || 'https://financialcalcpro.vercel.app';
  private storage: any;

  constructor(storage?: any) {
    this.storage = storage;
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
  async generateBlogSitemap(blogPosts?: any[]) {
    const posts = blogPosts || (this.storage ? await this.storage.getAllBlogPosts() : []);
    const urls = posts.map((post: any) => ({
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
  async generateCalculationsSitemap(categories?: any[], calculations?: any[]) {
    const cats = categories || (this.storage ? await this.storage.getAllCategories() : []);
    const calcs = calculations || (this.storage ? await this.storage.getAllCalculations() : []);

    const categoryUrls = cats.map((cat: any) => ({
      loc: `${this.baseUrl}/kategori/${cat.slug}`,
      lastmod: cat.updatedAt || cat.createdAt,
      changefreq: 'weekly',
      priority: '0.7',
    }));

    const calculationUrls = calcs.map((calc: any) => ({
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
    const urls = categories.map((cat: any) => ({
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
  private generateXML(urls: any[]) {
    let xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1"
        xmlns:news="http://www.google.com/schemas/sitemap-news/0.9">`;

    urls.forEach((url) => {
      xml += `
  <url>
    <loc>${url.loc}</loc>
    <lastmod>${url.lastmod}</lastmod>
    <changefreq>${url.changefreq}</changefreq>
    <priority>${url.priority}</priority>`;

      // Image sitemap desteği
      if (url.image) {
        url.image.forEach((img: any) => {
          xml += `
    <image:image>
      <image:loc>${img.loc}</image:loc>
      <image:caption>${img.caption}</image:caption>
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
  async generateSitemapIndex() {
    const currentDate = new Date().toISOString();

    return `<?xml version="1.0" encoding="UTF-8"?>
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <sitemap>
    <loc>${this.baseUrl}/sitemap-main.xml</loc>
    <lastmod>${currentDate}</lastmod>
  </sitemap>
  <sitemap>
    <loc>${this.baseUrl}/sitemap-blog.xml</loc>
    <lastmod>${currentDate}</lastmod>
  </sitemap>
  <sitemap>
    <loc>${this.baseUrl}/sitemap-calculations.xml</loc>
    <lastmod>${currentDate}</lastmod>
  </sitemap>
</sitemapindex>`;
  }
}

// RSS Feed oluşturucu (internal)
function generateRSSFeedInternal(blogPosts: any[], baseUrl: string) {
  const currentDate = new Date().toISOString();

  let rss = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:content="http://purl.org/rss/1.0/modules/content/" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>FinancialCalcPro Blog</title>
    <description>Finansal hesaplama, muhasebe ve yatırım konularında güncel bilgiler</description>
    <link>${baseUrl}/blog</link>
    <atom:link href="${baseUrl}/feed.xml" rel="self" type="application/rss+xml"/>
    <language>tr-TR</language>
    <lastBuildDate>${currentDate}</lastBuildDate>
    <generator>FinancialCalcPro RSS Generator</generator>
    <image>
      <url>${baseUrl}/logo.png</url>
      <title>FinancialCalcPro</title>
      <link>${baseUrl}</link>
    </image>`;

  blogPosts.slice(0, 20).forEach((post) => {
    rss += `
    <item>
      <title><![CDATA[${post.title}]]></title>
      <description><![CDATA[${post.excerpt || post.description || ''}]]></description>
      <link>${baseUrl}/blog/${post.slug}</link>
      <guid>${baseUrl}/blog/${post.slug}</guid>
      <pubDate>${post.createdAt ? new Date(post.createdAt).toUTCString() : new Date().toUTCString()}</pubDate>
      <author>info@financialcalcpro.com (FinancialCalcPro)</author>`;

    if (post.featuredImage) {
      rss += `
      <enclosure url="${post.featuredImage}" type="image/jpeg"/>`;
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

// Sitemap router'ı
export function registerSitemapRoutes(app: any, storage: any) {
  const sitemapService = new SitemapService(storage);

  // Ana sitemap index
  app.get('/sitemap.xml', async (req: any, res: any) => {
    try {
      const xml = await sitemapService.generateSitemapIndex();
      res.header('Content-Type', 'application/xml');
      res.header('Cache-Control', 'public, max-age=3600'); // 1 saat cache
      res.send(xml);
    } catch (error) {
      res.status(500).send('Sitemap generation error');
    }
  });

  // Ana sayfa sitemap
  app.get('/sitemap-main.xml', async (req: any, res: any) => {
    try {
      const xml = await sitemapService.generateMainSitemap();
      res.header('Content-Type', 'application/xml');
      res.header('Cache-Control', 'public, max-age=3600');
      res.send(xml);
    } catch (error) {
      res.status(500).send('Main sitemap generation error');
    }
  });

  // Blog sitemap
  app.get('/sitemap-blog.xml', async (req: any, res: any) => {
    try {
      const xml = await sitemapService.generateBlogSitemap();
      res.header('Content-Type', 'application/xml');
      res.header('Cache-Control', 'public, max-age=3600');
      res.send(xml);
    } catch (error) {
      res.status(500).send('Blog sitemap generation error');
    }
  });

  // Hesaplamalar sitemap
  app.get('/sitemap-calculations.xml', async (req: any, res: any) => {
    try {
      const xml = await sitemapService.generateCalculationsSitemap();
      res.header('Content-Type', 'application/xml');
      res.header('Cache-Control', 'public, max-age=3600');
      res.send(xml);
    } catch (error) {
      res.status(500).send('Calculations sitemap generation error');
    }
  });

  // RSS Feed
  app.get('/feed.xml', async (req: any, res: any) => {
    try {
      const rss = await sitemapService.generateRSSFeed();
      res.header('Content-Type', 'application/rss+xml');
      res.header('Cache-Control', 'public, max-age=3600');
      res.send(rss);
    } catch (error) {
      res.status(500).send('RSS feed generation error');
    }
  });
}
