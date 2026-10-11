/**
 * SSR Bot Renderer
 *
 * Bu modül Google/Bing/AI crawler'lar için hafif, sunucu taraflı HTML üretir.
 * Tam React renderı (renderToString) yerine template tabanlı yaklaşım kullanır:
 *   - Daha hızlı (veri fetch + string oluşturma → ~5-20ms)
 *   - Daha güvenli (React context bağımlılığı yok)
 *   - SEO için yeterli (başlık, açıklama, hesaplayıcı alanları, JSON-LD)
 *
 * Kullanım: meta-injector.ts içindeki botMetaMiddleware tarafından çağrılır.
 */

/** Hesaplama alanı (formdan dönüştürülmüş) */
export interface SsrCalculationField {
  label: string;
  type: string;
  placeholder?: string;
}

/** SSR için gerekli hesaplayıcı verisi */
export interface SsrCalculation {
  title: string;
  description: string | null;
  metaTitle?: string | null;
  metaDescription?: string | null;
  keywords?: string | null;
  explanation?: string | null;
  slug: string;
  categoryName?: string;
  fields?: SsrCalculationField[];
  updatedAt?: Date | string | null;
  createdAt?: Date | string | null;
}

/** SSR için gerekli blog yazısı verisi */
export interface SsrBlogPost {
  title: string;
  metaTitle?: string | null;
  seoTitle?: string | null;
  metaDescription?: string | null;
  seoDescription?: string | null;
  excerpt?: string | null;
  content?: string | null;
  slug: string;
  author?: string | null;
  featuredImage?: string | null;
  tags?: string[] | string | null;
  publishedAt?: Date | string | null;
  createdAt?: Date | string | null;
  updatedAt?: Date | string | null;
  category?: string | null;
}

/** SSR için gerekli kategori verisi */
export interface SsrCategory {
  name: string;
  slug: string;
  description?: string | null;
  metaTitle?: string | null;
  metaDescription?: string | null;
  keywords?: string | null;
}

const SITE_URL =
  process.env.BASE_URL || process.env.SITE_URL || 'https://financialcalcpro.vercel.app';
const SITE_NAME = process.env.SITE_NAME || 'FinancialCalcPro';

function escapeAttr(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function escapeText(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function stripHtml(html: string): string {
  return html
    .replace(/<[^>]*>/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function truncate(s: string, n: number): string {
  return s.length <= n ? s : s.slice(0, n - 3) + '...';
}

function toIso(d: Date | string | null | undefined): string | null {
  if (!d) return null;
  if (typeof d === 'string') return d;
  return d.toISOString();
}

// ─── Hesaplayıcı SSR ─────────────────────────────────────────────────────────

export function renderCalculationHtml(calc: SsrCalculation, baseHtml: string): string {
  const title = calc.metaTitle || `${calc.title} | Finansal Hesaplama Aracı`;
  const desc = truncate(
    calc.metaDescription ||
      calc.description ||
      `${calc.title} hesaplama aracı. Hızlı ve ücretsiz finansal hesaplama.`,
    300,
  );
  const keywords =
    calc.keywords || `${calc.title}, hesaplama aracı, ${calc.categoryName || 'finans'}`;
  const url = `${SITE_URL}/hesaplama/${calc.slug}`;
  const image = `${SITE_URL}/og-image.png`;
  const modifiedTime = toIso(calc.updatedAt || calc.createdAt);

  // Alanları SEO için listele
  const fieldsHtml = (calc.fields || [])
    .map((f) => `<li>${escapeText(f.label)}</li>`)
    .join('\n          ');

  // JSON-LD — WebApplication schema (FinancialCalcPro için ideal)
  const jsonLd = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: calc.title,
    description: desc,
    url,
    applicationCategory: 'FinanceApplication',
    operatingSystem: 'All',
    inLanguage: 'tr-TR',
    ...(calc.categoryName ? { about: { '@type': 'Thing', name: calc.categoryName } } : {}),
    ...(modifiedTime ? { dateModified: modifiedTime } : {}),
    provider: {
      '@type': 'Organization',
      name: SITE_NAME,
      url: SITE_URL,
    },
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'TRY' },
  }).replace(/</g, '\\u003c');

  // Hafif içerik HTML — Googlebot bu içeriği görecek
  const contentHtml = `
    <header>
      <h1>${escapeText(calc.title)}</h1>
      ${calc.categoryName ? `<p class="category">${escapeText(calc.categoryName)}</p>` : ''}
    </header>
    <section class="description">
      <p>${escapeText(desc)}</p>
    </section>
    ${
      fieldsHtml
        ? `<section class="fields">
      <h2>Hesaplama Girdileri</h2>
      <ul>${fieldsHtml}</ul>
    </section>`
        : ''
    }
    ${
      calc.explanation
        ? `<section class="explanation">
      <h2>Açıklama</h2>
      <p>${escapeText(stripHtml(calc.explanation))}</p>
    </section>`
        : ''
    }
    <script type="application/ld+json">${jsonLd}</script>
  `;

  return injectIntoBase(baseHtml, {
    title,
    desc,
    keywords,
    url,
    image,
    type: 'website',
    modifiedTime,
    contentHtml,
    extraMeta: modifiedTime
      ? `<meta property="article:modified_time" content="${escapeAttr(modifiedTime)}" />`
      : '',
  });
}

// ─── Blog SSR ─────────────────────────────────────────────────────────────────

export function renderBlogHtml(post: SsrBlogPost, baseHtml: string): string {
  const rawDesc =
    post.metaDescription ||
    post.seoDescription ||
    post.excerpt ||
    (post.content ? stripHtml(post.content) : '');
  const desc = truncate(rawDesc, 300);
  const title = post.metaTitle || post.seoTitle || post.title;
  const keywords = post.tags
    ? Array.isArray(post.tags)
      ? post.tags.join(', ')
      : post.tags
    : post.title;
  const url = `${SITE_URL}/blog/${post.slug}`;
  const image = post.featuredImage
    ? post.featuredImage.startsWith('http')
      ? post.featuredImage
      : `${SITE_URL}${post.featuredImage}`
    : `${SITE_URL}/og-image.png`;
  const publishedTime = toIso(post.publishedAt || post.createdAt);
  const modifiedTime = toIso(post.updatedAt || post.publishedAt || post.createdAt);

  const jsonLd = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: title,
    description: desc,
    url,
    image,
    inLanguage: 'tr-TR',
    ...(publishedTime ? { datePublished: publishedTime } : {}),
    ...(modifiedTime ? { dateModified: modifiedTime } : {}),
    ...(post.author ? { author: { '@type': 'Person', name: post.author } } : {}),
    publisher: {
      '@type': 'Organization',
      name: SITE_NAME,
      url: SITE_URL,
      logo: { '@type': 'ImageObject', url: `${SITE_URL}/og-image.png` },
    },
  }).replace(/</g, '\\u003c');

  const contentHtml = `
    <header>
      <h1>${escapeText(title)}</h1>
      ${post.author ? `<p class="author">Yazar: ${escapeText(post.author)}</p>` : ''}
      ${publishedTime ? `<time datetime="${escapeAttr(publishedTime)}">${new Date(publishedTime).toLocaleDateString('tr-TR')}</time>` : ''}
    </header>
    <section class="excerpt">
      <p>${escapeText(desc)}</p>
    </section>
    <script type="application/ld+json">${jsonLd}</script>
  `;

  const extraMeta = [
    publishedTime
      ? `<meta property="article:published_time" content="${escapeAttr(publishedTime)}" />`
      : '',
    modifiedTime
      ? `<meta property="article:modified_time" content="${escapeAttr(modifiedTime)}" />`
      : '',
    post.author ? `<meta property="article:author" content="${escapeAttr(post.author)}" />` : '',
  ]
    .filter(Boolean)
    .join('\n    ');

  return injectIntoBase(baseHtml, {
    title,
    desc,
    keywords,
    url,
    image,
    type: 'article',
    publishedTime,
    modifiedTime,
    contentHtml,
    extraMeta,
  });
}

// ─── Kategori SSR ─────────────────────────────────────────────────────────────

export function renderCategoryHtml(cat: SsrCategory, baseHtml: string): string {
  const title = cat.metaTitle || `${cat.name} Hesaplama Araçları | ${SITE_NAME}`;
  const desc = truncate(
    cat.metaDescription ||
      cat.description ||
      `${cat.name} kategorisi için ücretsiz finansal hesaplama araçları.`,
    300,
  );
  const keywords = cat.keywords || `${cat.name}, hesaplama, finans`;
  const url = `${SITE_URL}/kategori/${cat.slug}`;
  const image = `${SITE_URL}/og-image.png`;

  const jsonLd = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: title,
    description: desc,
    url,
    inLanguage: 'tr-TR',
    provider: { '@type': 'Organization', name: SITE_NAME, url: SITE_URL },
  }).replace(/</g, '\\u003c');

  const contentHtml = `
    <header>
      <h1>${escapeText(cat.name)} Hesaplama Araçları</h1>
    </header>
    <section>
      <p>${escapeText(desc)}</p>
    </section>
    <script type="application/ld+json">${jsonLd}</script>
  `;

  return injectIntoBase(baseHtml, {
    title,
    desc,
    keywords,
    url,
    image,
    type: 'website',
    contentHtml,
    extraMeta: '',
  });
}

// ─── HTML Injection Yardımcısı ────────────────────────────────────────────────

interface InjectOptions {
  title: string;
  desc: string;
  keywords: string;
  url: string;
  image: string;
  type: string;
  publishedTime?: string | null;
  modifiedTime?: string | null;
  contentHtml: string;
  extraMeta: string;
}

function injectIntoBase(html: string, opts: InjectOptions): string {
  const e = escapeAttr;
  let result = html;

  // Temel meta etiketleri
  result = result.replace(/<title>[^<]*<\/title>/i, `<title>${escapeText(opts.title)}</title>`);
  result = result.replace(
    /<meta name="description"[^>]*>/i,
    `<meta name="description" content="${e(opts.desc)}" />`,
  );
  result = result.replace(
    /<meta name="keywords"[^>]*>/i,
    `<meta name="keywords" content="${e(opts.keywords)}" />`,
  );

  // Open Graph
  result = result.replace(
    /<meta property="og:title"[^>]*>/i,
    `<meta property="og:title" content="${e(opts.title)}" />`,
  );
  result = result.replace(
    /<meta property="og:description"[^>]*>/i,
    `<meta property="og:description" content="${e(opts.desc)}" />`,
  );
  result = result.replace(
    /<meta property="og:url"[^>]*>/i,
    `<meta property="og:url" content="${e(opts.url)}" />`,
  );
  result = result.replace(
    /<meta property="og:image"[^>]*>/i,
    `<meta property="og:image" content="${e(opts.image)}" />`,
  );
  result = result.replace(
    /<meta property="og:type"[^>]*>/i,
    `<meta property="og:type" content="${e(opts.type)}" />`,
  );
  result = result.replace(
    /<link rel="canonical"[^>]*>/i,
    `<link rel="canonical" href="${e(opts.url)}" />`,
  );

  // Twitter card
  const twitterTags = [
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${e(opts.title)}" />`,
    `<meta name="twitter:description" content="${e(opts.desc)}" />`,
    `<meta name="twitter:image" content="${e(opts.image)}" />`,
  ].join('\n    ');

  result = result.replace('</head>', `    ${twitterTags}\n    ${opts.extraMeta}\n  </head>`);

  // Gerçek içeriği <div id="root"> içine yerleştir — Googlebot okur
  const ssrContent = `<div id="root" data-ssr="bot">
    <div style="max-width:900px;margin:0 auto;padding:1.5rem;font-family:system-ui,sans-serif">
      ${opts.contentHtml}
    </div>
  </div>`;

  result = result.replace(/<div id="root"[^>]*>(\s*<\/div>)?/, ssrContent);

  return result;
}
