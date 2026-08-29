/**
 * Vercel Edge Middleware — Bot meta injection.
 *
 * Express tarafındaki `server/lib/meta-injector.ts` ile aynı işi yapar:
 * arama motoru / sosyal medya botlarına (JS çalıştırmayanlar dahil)
 * `/hesaplama/:slug`, `/blog/:slug` ve `/kategori/:slug` sayfaları için
 * sayfa bazlı title / description / OG / Twitter / canonical meta tag'leri
 * sunar. Diğer tüm istekler değişmeden geçer.
 *
 * Veri, deployment'ın kendi API uçlarından okunur (serverless handler ile
 * aynı kaynak); böylece DB erişim mantığı iki yerde tekrarlanmaz.
 */

const SITE_URL = process.env.BASE_URL || process.env.SITE_URL || 'https://financialcalcpro.com';

const BOT_UA_PATTERN = new RegExp(
  [
    // Search engines
    'googlebot',
    'google-inspectiontool',
    'storebot-google',
    'bingbot',
    'bingpreview',
    'slurp',
    'duckduckbot',
    'baiduspider',
    'yandex(bot|images|video|mobilebot)',
    'applebot',
    // Social / messaging scrapers
    'twitterbot',
    'facebookexternalhit',
    'facebookcatalog',
    'facebot',
    'linkedinbot',
    'slackbot',
    'slack-imgproxy',
    'whatsapp',
    'telegrambot',
    'discordbot',
    'pinterest(bot)?',
    'redditbot',
    'vkshare',
    'embedly',
    // AI crawlers
    'gptbot',
    'oai-searchbot',
    'chatgpt-user',
    'perplexitybot',
    'perplexity-user',
    'claudebot',
    'claude-web',
    'anthropic-ai',
    'ccbot',
    'bytespider',
    'amazonbot',
    'meta-externalagent',
    // Generic
    'preview',
    'crawler',
    'spider',
  ].join('|'),
  'i',
);

type RouteType = 'calculation' | 'blog' | 'category';

interface RouteMatch {
  type: RouteType;
  slug: string;
}

interface PageMeta {
  title: string;
  description: string;
  url: string;
  image: string;
  type: 'website' | 'article';
  author?: string;
  publishedTime?: string;
  modifiedTime?: string;
}

const SLUG_RE = /^[a-z0-9\u00C0-\u024F-_]{1,120}$/i;

function matchRoute(pathname: string): RouteMatch | null {
  const m = pathname.match(/^\/(?:hesaplama|blog|kategori)\/([^/?#]+)\/?$/);
  if (!m || !m[1] || !SLUG_RE.test(m[1])) return null;
  const slug = m[1];
  const type: RouteType = pathname.startsWith('/hesaplama/')
    ? 'calculation'
    : pathname.startsWith('/blog/')
      ? 'blog'
      : 'category';
  return { type, slug };
}

interface LoadMetaResult {
  kind: 'ok' | 'not-found' | 'error';
  meta?: PageMeta;
}

async function loadMeta(match: RouteMatch, origin: string): Promise<LoadMetaResult> {
  if (match.type === 'calculation') {
    const res = await fetch(`${origin}/api/calculations/${match.slug}`);
    if (res.status === 404) return { kind: 'not-found' };
    if (!res.ok) return { kind: 'error' };
    const c = await res.json();
    if (!c || !c.slug) return { kind: 'not-found' };
    return {
      kind: 'ok',
      meta: {
        title: c.metaTitle || `${c.title} | Finansal Hesaplama Aracı`,
        description: truncate(
          c.metaDescription || c.description || `${c.title} hesaplama aracı.`,
          300,
        ),
        url: `${SITE_URL}/hesaplama/${match.slug}`,
        image: c.imageUrl || c.mainImage || `${SITE_URL}/og-image.png`,
        type: 'website',
        modifiedTime: c.updatedAt || c.createdAt,
      },
    };
  }

  if (match.type === 'blog') {
    const res = await fetch(`${origin}/api/blog/${match.slug}`);
    if (res.status === 404) return { kind: 'not-found' };
    if (!res.ok) return { kind: 'error' };
    const p = await res.json();
    if (!p || !p.published) return { kind: 'not-found' };
    const desc =
      p.metaDescription ||
      p.excerpt ||
      (p.content ? truncate(stripHtml(p.content), 300) : `${p.title} — FinancialCalcPro Blog`);
    return {
      kind: 'ok',
      meta: {
        title: p.metaTitle || `${p.title} | FinancialCalcPro Blog`,
        description: truncate(desc, 300),
        url: `${SITE_URL}/blog/${match.slug}`,
        image: p.imageUrl || p.featuredImage || `${SITE_URL}/blog-og-image.png`,
        type: 'article',
        author: p.author,
        publishedTime: p.createdAt,
        modifiedTime: p.updatedAt || p.createdAt,
      },
    };
  }

  // category
  const res = await fetch(`${origin}/api/categories/${match.slug}`);
  if (res.status === 404) return { kind: 'not-found' };
  if (!res.ok) return { kind: 'error' };
  const cat = await res.json();
  if (!cat || !cat.name) return { kind: 'not-found' };
  return {
    kind: 'ok',
    meta: {
      title: `${cat.name} Hesaplama Araçları | FinancialCalcPro`,
      description: truncate(
        cat.description || `${cat.name} kategorisindeki tüm finansal hesaplama araçları.`,
        300,
      ),
      url: `${SITE_URL}/kategori/${match.slug}`,
      image: `${SITE_URL}/calculations-og-image.png`,
      type: 'website',
    },
  };
}

function injectMeta(html: string, meta: PageMeta): string {
  const esc = escapeHtmlAttr;
  let result = html;

  result = result.replace(/<title>[\s\S]*?<\/title>/i, `<title>${esc(meta.title)}</title>`);
  result = result.replace(
    /<meta name="description"[^>]*>/i,
    `<meta name="description" content="${esc(meta.description)}" />`,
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

  const ogImageExtraTags = [
    `<meta property="og:image:alt" content="${esc(meta.title)}" />`,
    `<meta property="og:image:width" content="1200" />`,
    `<meta property="og:image:height" content="630" />`,
  ].join('\n    ');

  const extraTags =
    twitterTags +
    '\n    ' +
    ogImageExtraTags +
    (articleTags.length ? '\n    ' + articleTags.join('\n    ') : '');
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

export const config = {
  // Yalnızca bot açısından meta'lanabilir detay sayfaları; /api ve statik dosyalar hariç
  matcher: ['/hesaplama/:slug', '/blog/:slug', '/kategori/:slug'],
};

export default async function middleware(request: Request): Promise<Response | undefined> {
  if (request.method !== 'GET' && request.method !== 'HEAD') return undefined;

  const ua = request.headers.get('user-agent') || '';
  const url = new URL(request.url);
  const escapedFragment = url.searchParams.has('_escaped_fragment_');
  if (!escapedFragment && !ua) return undefined;
  if (ua && !BOT_UA_PATTERN.test(ua)) return undefined;

  const match = matchRoute(url.pathname);
  if (!match) return undefined;

  try {
    const [result, templateRes] = await Promise.all([
      loadMeta(match, url.origin),
      fetch(`${url.origin}/index.html`),
    ]);
    if (!templateRes.ok) return undefined;
    const html = await templateRes.text();

    // Soft-404 düzeltmesi: kayıt gerçekten yoksa botlara 404 + noindex döndür.
    // (Kullanıcılar normal SPA akışında kalır; bu davranış yalnızca bot UA'sına uygulanır.)
    if (result.kind === 'not-found') {
      const notFoundHtml = html
        .replace(/<title>[\s\S]*?<\/title>/i, '<title>Sayfa Bulunamadı | FinancialCalcPro</title>')
        .replace(/<meta name="robots"[^>]*>/i, '<meta name="robots" content="noindex, follow" />');
      return new Response(notFoundHtml, {
        status: 404,
        headers: {
          'Content-Type': 'text/html; charset=utf-8',
          'Cache-Control': 'public, max-age=60, s-maxage=300',
          Vary: 'User-Agent',
          'X-Bot-Meta': '404',
        },
      });
    }
    if (result.kind !== 'ok' || !result.meta) return undefined;

    const injected = injectMeta(html, result.meta);

    return new Response(injected, {
      status: 200,
      headers: {
        'Content-Type': 'text/html; charset=utf-8',
        'Cache-Control': 'public, max-age=300, s-maxage=600',
        Vary: 'User-Agent',
        'X-Bot-Meta': '1',
      },
    });
  } catch {
    // Herhangi bir hata durumunda normal SPA akışına bırak
    return undefined;
  }
}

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
    .replace(/<[^>]*>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function truncate(text: string, maxLen: number): string {
  return text.length <= maxLen ? text : text.substring(0, maxLen - 3) + '...';
}
