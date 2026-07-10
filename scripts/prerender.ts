/**
 * Build-time prerender script
 * Tüm hesaplama ve blog sayfaları için statik HTML oluşturur.
 * Vercel bu dosyaları doğrudan serve eder → anında yükleme, crawler dostu.
 *
 * Kullanım: node scripts/prerender.ts  (build:client'den sonra çalıştırılır)
 */
import fs from 'node:fs';
import path from 'node:path';
import { createClient } from '@supabase/supabase-js';

const SITE_URL = process.env.SITE_URL || 'https://financialcalcpro.vercel.app';
const SUPABASE_URL = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || '';
const SUPABASE_KEY = process.env.SUPABASE_ANON_KEY || process.env.VITE_SUPABASE_ANON_KEY || '';
const DIST_DIR = path.resolve(import.meta.dirname, '..', 'dist', 'public');
const BUILT_INDEX_PATH = path.join(DIST_DIR, 'index.html');

/**
 * Read the actual hashed module/style URLs from the Vite build output
 * so prerendered pages load the JS bundle that the browser can fetch.
 */
function readBuiltAssets(): { scripts: string[]; styles: string[] } {
  try {
    const html = fs.readFileSync(BUILT_INDEX_PATH, 'utf-8');
    const scripts = Array.from(
      html.matchAll(/<script[^>]*\bsrc=["']([^"']+\.js)["'][^>]*>/g),
      (m) => m[1],
    );
    const styles = Array.from(
      html.matchAll(/<link[^>]*\bhref=["']([^"']+\.css)["'][^>]*>/g),
      (m) => m[1],
    );
    if (scripts.length === 0) {
      console.warn(
        '[Prerender] No <script src=".js"> found in built index.html — falling back to /assets/js/index.js',
      );
      scripts.push('/assets/js/index.js');
    }
    return { scripts, styles };
  } catch (err) {
    console.warn('[Prerender] Could not read built index.html:', err.message);
    return { scripts: ['/assets/js/index.js'], styles: [] };
  }
}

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
  canonical: string,
  contentHtml: string,
  builtAssets: { scripts: string[]; styles: string[] },
): string {
  const scriptTags = builtAssets.scripts
    .map((src) => `  <script type="module" crossorigin src="${src}"></script>`)
    .join('\n  ');
  const styleTags = builtAssets.styles
    .map((href) => `  <link rel="stylesheet" crossorigin href="${href}">`)
    .join('\n  ');
  return `<!DOCTYPE html>
<html lang="tr-TR">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${title} | FinancialCalcPro</title>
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
  <meta name="citation_publisher" content="FinancialCalcPro" />
  <meta name="citation_public_url" content="${SITE_URL}${canonical}" />
  <link rel="llms-txt" href="/llms.txt" />
  <script type="application/ld+json">{"@context":"https://schema.org","@type":"WebPage","name":"${title}","description":"${description}","url":"${SITE_URL}${canonical}","speakable":{"@type":"SpeakableSpecification","cssSelector":["h1","h2"]},"inLanguage":"tr-TR"}</script>
${styleTags}
${scriptTags}
</head>
<body>
  <div id="root">
    <header>
      <nav>
        <a href="/">FinancialCalcPro</a>
        <a href="/hesaplamalar">Hesaplamalar</a>
        <a href="/blog">Blog</a>
     </nav>
   </header>
    <main>
      <h1>${title}</h1>
      <p>${description}</p>
      <div>${contentHtml}</div>
   </main>
    <footer>
      <p>&copy; ${new Date().getFullYear()} FinancialCalcPro</p>
   </footer>
 </div>
</body>
</html>`;
}

async function prerender() {
  if (!SUPABASE_URL || !SUPABASE_KEY) {
    console.warn('[Prerender] SUPABASE_URL veya SUPABASE_ANON_KEY eksik — atlanıyor');
    return;
  }

  const sb = createClient(SUPABASE_URL, SUPABASE_KEY);
  const builtAssets = readBuiltAssets();
  let rendered = 0;

  // Hesaplama sayfaları
  const { data: calculations } = await sb
    .from('calculations')
    .select('slug, title, description, meta_title, meta_description, explanation')
    .is('deleted_at', null);

  if (calculations) {
    for (const calc of calculations) {
      const title = calc.meta_title || `${calc.title} Hesaplama Aracı`;
      const description =
        calc.meta_description || calc.description || `${calc.title} hesaplama aracı`;
      const explanation = calc.explanation ? stripHtml(calc.explanation) : '';
      const contentHtml = `<section><h2>${calc.title} Nedir?</h2><p>${description}</p></section>${explanation ? `<section><h2>Detaylı Açıklama</h2><p>${explanation}</p></section>` : ''}`;

      const html = htmlTemplate(
        title,
        description,
        `/hesaplama/${calc.slug}`,
        contentHtml,
        builtAssets,
      );

      const dir = path.join(DIST_DIR, 'hesaplama', calc.slug);
      fs.mkdirSync(dir, { recursive: true });
      fs.writeFileSync(path.join(dir, 'index.html'), html, 'utf-8');
      rendered++;
    }
    console.log(`[Prerender] ${rendered} hesaplama sayfası oluşturuldu`);
  }

  // Blog sayfaları
  const { data: blogPosts } = await sb
    .from('blog_posts')
    .select(
      'slug, title, seo_title, meta_title, excerpt, content, seo_description, meta_description, author, created_at',
    )
    .eq('published', true);

  if (blogPosts) {
    let blogRendered = 0;
    for (const post of blogPosts) {
      const title = post.seo_title || post.meta_title || post.title;
      const description =
        post.seo_description || post.meta_description || post.excerpt || post.title;
      const content = post.content ? stripHtml(post.content).substring(0, 1500) : '';
      const author = post.author || 'FinancialCalcPro';
      const date = post.created_at ? new Date(post.created_at).toLocaleDateString('tr-TR') : '';
      const contentHtml = `<article><p><strong>Yazar:</strong> ${author} | <strong>Tarih:</strong> ${date}</p><p>${content}</p></article>`;

      const html = htmlTemplate(title, description, `/blog/${post.slug}`, contentHtml, builtAssets);

      const dir = path.join(DIST_DIR, 'blog', post.slug);
      fs.mkdirSync(dir, { recursive: true });
      fs.writeFileSync(path.join(dir, 'index.html'), html, 'utf-8');
      blogRendered++;
    }
    console.log(`[Prerender] ${blogRendered} blog sayfası oluşturuldu`);
  }

  // Kategori sayfaları
  const { data: categories } = await sb
    .from('categories')
    .select('slug, name, description, meta_title, meta_description')
    .eq('active', true);

  if (categories) {
    let catRendered = 0;
    for (const cat of categories) {
      const title = cat.meta_title || `${cat.name} Hesaplamaları`;
      const description =
        cat.meta_description || cat.description || `${cat.name} kategorisi hesaplama araçları`;
      const html = htmlTemplate(
        title,
        description,
        `/kategori/${cat.slug}`,
        `<section><h2>${cat.name}</h2><p>${description}</p></section>`,
        builtAssets,
      );

      const dir = path.join(DIST_DIR, 'kategori', cat.slug);
      fs.mkdirSync(dir, { recursive: true });
      fs.writeFileSync(path.join(dir, 'index.html'), html, 'utf-8');
      catRendered++;
    }
    console.log(`[Prerender] ${catRendered} kategori sayfası oluşturuldu`);
  }

  // Statik sayfalar
  const staticPages = [
    {
      path: '/hesaplamalar',
      title: 'Tüm Finansal Hesaplama Araçları',
      description:
        'KDV, faiz, maaş, kredi ve yatırım hesaplamaları dahil 50+ ücretsiz finansal hesaplama aracı.',
    },
    {
      path: '/blog',
      title: 'Finansal Rehber Blog',
      description:
        'Muhasebe, vergi, kredi ve yatırım konularında uzman görüşleri ve rehber yazılar.',
    },
    {
      path: '/iletisim',
      title: 'İletişim',
      description:
        'FinancialCalcPro ile iletişime geçin. Öneri, görüş ve sorularınız için bize ulaşın.',
    },
    {
      path: '/hakkimizda',
      title: 'Hakkımızda',
      description: 'FinancialCalcPro - Türkiyenin kapsamlı finansal hesaplama platformu.',
    },
    {
      path: '/gizlilik-politikasi',
      title: 'Gizlilik Politikası',
      description: 'FinancialCalcPro gizlilik politikası ve kişisel verilerin korunması.',
    },
    {
      path: '/kullanim-sartlari',
      title: 'Kullanım Şartları',
      description: 'FinancialCalcPro kullanım şartları ve koşulları.',
    },
    {
      path: '/kvkk',
      title: 'KVKK Aydınlatma Metni',
      description: 'Kişisel Verilerin Korunması Kanunu kapsamında aydınlatma metni.',
    },
    {
      path: '/cerez-politikasi',
      title: 'Çerez Politikası',
      description: 'FinancialCalcPro çerez politikası ve tercihleri.',
    },
    {
      path: '/editorun-secimleri',
      title: 'Editörün Seçtikleri',
      description: 'En popüler ve güncel finansal hesaplama araçları editörün seçtikleri.',
    },
  ];

  for (const page of staticPages) {
    const html = htmlTemplate(
      page.title,
      page.description,
      page.path,
      `<section><h2>${page.title}</h2><p>${page.description}</p></section>`,
      builtAssets,
    );
    const filePath = path.join(
      DIST_DIR,
      page.path === '/' ? 'index.html' : page.path.substring(1),
      'index.html',
    );
    const dir = path.dirname(filePath);
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(filePath, html, 'utf-8');
  }
  console.log(`[Prerender] ${staticPages.length} statik sayfa oluşturuldu`);

  console.log(
    `[Prerender] Toplam: ${rendered + (blogPosts?.length || 0) + (categories?.length || 0) + staticPages.length} sayfa oluşturuldu`,
  );
}

prerender().catch((err) => {
  console.error('[Prerender] Hata:', err);
  process.exit(1);
});
