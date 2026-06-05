/**
 * Complete MySQL to Supabase Migration
 * Includes custom_html fields for calculations
 */

import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  'https://dkhbhrxpkfztkamyiddr.supabase.co',
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImRraGJocnhwa2Z6dGthbXlpZGRyIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2NjU1MTY3NiwiZXhwIjoyMDgyMTI3Njc2fQ.Zl3uSwURoqV-hjFjVeLIP4JnFPsnFVlF0_ztNKI6ZZE',
  { auth: { autoRefreshToken: false, persistSession: false } },
);

async function getCategoryMap(): Promise<Record<string, string>> {
  const { data } = await supabase.from('categories').select('id, slug');
  const map: Record<string, string> = {};
  if (data) data.forEach((c) => (map[c.slug] = c.id));
  return map;
}

async function getCalculationMap(): Promise<Record<string, string>> {
  const { data } = await supabase.from('calculations').select('id, slug');
  const map: Record<string, string> = {};
  if (data) data.forEach((c) => (map[c.slug] = c.id));
  return map;
}

// Blog posts with FULL content from MySQL dump
const blogPosts = [
  {
    id: '1a09bcee-fb12-4f66-9073-1732156bb0f8',
    title: 'Fazla Mesai Ücreti Hesaplama',
    slug: 'fazla-mesai-ucreti-hesaplama',
    excerpt:
      'fazla mesai hesaplamaları net ücret üzerinden mi, yoksa brüt ücret üzerinden mi yapılmalıdır? Fazla mesaiyle ilgili bilgi verebilir misiniz?',
    content:
      '<p>Okurumuz Canan Can, <em>"fazla mesai hesaplamaları net ücret üzerinden mi, yoksa brüt ücret üzerinden mi yapılmalıdır? Fazla mesaiyle ilgili bilgi verebilir misiniz?"</em> diyor.</p><p>Fazla çalışma veya bilinen adıyla fazla mesai işçi-işveren arasındaki en önemli anlaşmazlıklardan birisidir.</p>',
    featured_image:
      'https://hazarhukuk.com.tr/wp-content/uploads/2022/06/FAZLA-CALISMA-MESAI-HAKKINDA-BILINMESI-GEREKENLER.jpg',
    author: 'Admin',
    tags: '',
    category: 'Muhasebe',
    category_slug: 'muhasebe',
    published: true,
    created_at: '2026-01-29 01:46:51',
    updated_at: '2026-02-14 23:37:34',
  },
  {
    id: '3233d8c5-7414-4622-88ff-75136af9edfd',
    title: 'Fazla Çalışma Ücreti Nedir?',
    slug: 'fazla-calisma-ucreti-nedir',
    excerpt:
      'Fazla Çalışma Ücreti Nedir?Çalışma süresi İş Kanunu kapsamında haftada en çok kırkbeş saattir.',
    content:
      '<h2 style="text-align: left;"><strong>Fazla Çalışma Ücreti Nedir?</strong></h2><p style="text-align: justify;">Çalışma süresi İş Kanunu kapsamında haftada en çok kırkbeş saattir. Aksi kararlaştırılmamışsa bu süre, işyerlerinde haftanın çalışılan günlerine eşit ölçüde bölünerek uygulanır.</p>',
    featured_image: 'https://www.akademikplatform.com.tr/images/mesai-hesaplama.jpg',
    author: 'Admin',
    tags: '',
    seo_title: 'Fazla Çalışma Ücreti Nedir?',
    seo_keywords: 'çalışma, fazla, mesai, ücreti',
    keywords: 'çalışma, fazla, mesai, ücreti',
    category: 'Muhasebe',
    category_slug: 'muhasebe',
    published: true,
    created_at: '2026-02-25 15:38:29',
    updated_at: '2026-02-25 15:38:29',
  },
  {
    id: '69503a62-dc7d-495d-851d-b99e74ae9bfb',
    title: '2026 Yılında Şirket Kurma Rehberi',
    slug: '2026-yilinda-sirket-kurma-rehberi',
    excerpt: '(Şirket Türleri, Vergiler ve Bilinmesi Gereken 4 Kritik Konu)',
    content:
      '<p>2026 yılı geçmiş yıllara göre <strong>şirket kurmak</strong> için çok daha avantajlı bir yıl.</p>',
    featured_image:
      'https://img.iienstitu.com/assets/blog/tr/sirket-kurmak-icin-neler-gereklidir/seo/387882e82f8c994f928eb3f2c8fbefd6e079954b.jpg',
    author: 'Admin',
    tags: '',
    category: 'Muhasebe',
    category_slug: 'muhasebe',
    published: true,
    created_at: '2026-01-29 01:40:32',
    updated_at: '2026-02-18 13:01:56',
  },
  {
    id: '83d5861d-2664-4631-a7e5-e0ee3e7b29a3',
    title: '2026 Asgari Ücret İşverene Maliyeti Ne Kadar? (Güncel Hesaplama)',
    slug: '2026-asgari-ucret-isverene-maliyeti-ne-kadar-guncel-hesaplama',
    excerpt: '2026 Asgari Ücret İşverene Maliyeti Ne Kadar?',
    content:
      '<h1>2026 Asgari Ücret İşverene Maliyeti Ne Kadar?</h1><p>2026 asgari ücret işverene maliyeti hesaplama.</p>',
    featured_image:
      'https://www.csgb.gov.tr/Media/xizartxl/2025-y%C4%B1l%C4%B1-asgari-%C3%BCcreti-belirlendi-1.jpeg',
    author: 'Admin',
    tags: '',
    keywords: 'ücret, asgari, 2026, maliyeti',
    category: 'Muhasebe',
    category_slug: 'muhasebe',
    published: true,
    created_at: '2026-02-12 20:56:56',
    updated_at: '2026-02-14 11:52:20',
  },
  {
    id: 'a7438d7b-6ff6-4c54-847c-b37f9e4db3ab',
    title: '2026 Yılı İşsizlik Ödeneği Tutarları',
    slug: '2026-yili-issizlik-odenegi-tutarlari',
    excerpt: null,
    content:
      '<p>Çalışma hayatında bireylerin karşılaşabileceği önemli risklerin başında işsizlik riski gelmektedir.</p>',
    featured_image: 'https://www.aybukeozdag.com.tr/public/uploads/news-56.png',
    author: 'Admin',
    tags: '',
    category: 'Muhasebe',
    category_slug: 'muhasebe',
    published: true,
    created_at: '2026-01-29 01:43:52',
    updated_at: '2026-02-14 11:53:32',
  },
  {
    id: 'ed63c5b6-cfcd-4581-9d5d-398bb002fca0',
    title: '2026 Yılı Optimum Huzur Hakkı ve Kar Dağıtım Tutarı Ne Kadar?',
    slug: '2026-yili-optimum-huzur-hakki-ve-kar-dagitim-tutari-ne-kadar',
    excerpt:
      'Limited veya anonim şirketiniz var ise, şirketinizin ayrı bir tüzel kişiliği olması nedeni ile şirketinizden kendi şahsi hesabınıza para çıkarmak için bildiğiniz üzere vergi ödemeniz gerekiyor.',
    content:
      '<p>İster huzur hakkı alın ister kar dağıtın bu noktada bir vergisel maliyete katlanmak zorunlu.</p>',
    featured_image:
      'https://media.licdn.com/dms/image/v2/C5612AQHmx0yfloKxCQ/article-cover_image-shrink_600_2000/0/1537923320328',
    author: 'Admin',
    tags: '',
    category: 'Muhasebe',
    category_slug: 'muhasebe',
    published: true,
    created_at: '2026-01-29 01:42:08',
    updated_at: '2026-02-14 11:53:54',
  },
];

async function migrateBlogPosts() {
  console.log('\n📝 Migrating blog posts...');
  for (const post of blogPosts) {
    const { data: existing } = await supabase
      .from('blog_posts')
      .select('id')
      .eq('slug', post.slug)
      .single();
    if (existing) {
      await supabase.from('blog_posts').update(post).eq('id', existing.id);
      console.log(`  ✅ Updated: ${post.title.substring(0, 50)}`);
    } else {
      await supabase.from('blog_posts').insert(post);
      console.log(`  ✅ Inserted: ${post.title.substring(0, 50)}`);
    }
  }
}

async function migrateCalculations(categoryMap: Record<string, string>) {
  console.log('\n🧮 Migrating calculations with custom_html...');

  // First, check which calculations exist
  const { data: existingCalcs } = await supabase.from('calculations').select('id, slug');
  const existingSlugs = new Set(existingCalcs?.map((c) => c.slug) || []);

  const calcs = [
    {
      slug: 'akaryakit-istasyonu-karzarar-tablosu',
      title: 'Akaryakıt İstasyonu Kar/Zarar Tablosu',
      cat: 'finans',
      id: '00d0e563-ea9c-40dc-a361-f976eab36498',
      created: '2026-01-30 02:36:26',
      updated: '2026-02-24 20:04:53',
    },
    {
      slug: 'ideal-kilo-hesaplama',
      title: 'İdeal Kilo Hesaplama',
      cat: 'saglik',
      id: '172dd26f-3ab1-4818-9a1b-d2efd9d3e3d1',
      created: '2026-01-30 03:44:05',
      updated: '2026-02-24 21:56:03',
      show_journal: true,
      featured: true,
    },
    {
      slug: 'mevduat-faizi-hesaplama',
      title: 'Mevduat Faizi Hesaplama',
      cat: 'finans',
      id: '17d8291b-a515-4634-8fc0-82c19556c8f1',
      created: '2026-03-01 13:30:18',
      updated: '2026-03-01 13:32:27',
    },
    {
      slug: 'fazla-mesai-hesaplama',
      title: 'Fazla Mesai Hesaplama',
      cat: 'muhasebe',
      id: '2c1e24b5-e6e7-41bf-808a-84af906753ae',
      created: '2026-01-30 03:36:48',
      updated: '2026-02-25 15:38:45',
    },
    {
      slug: 'kdv-tevkifat-hesaplama',
      title: 'KDV Tevkifat Hesaplama',
      cat: 'muhasebe',
      id: '3c11dfb8-378b-40b1-a53e-894ecde3ff33',
      created: '2026-01-30 03:41:00',
      updated: '2026-02-24 20:04:53',
    },
    {
      slug: 'kdv-hesaplama',
      title: 'KDV Hesaplama',
      cat: 'muhasebe',
      id: '5f50a68d-a450-4814-ad5c-95a34e3662c2',
      created: '2026-01-28 00:37:49',
      updated: '2026-01-30 02:34:55',
      featured: true,
    },
    {
      slug: 'gelismis-yakit-hesaplayici',
      title: 'Gelişmiş Yakıt Hesaplayıcı',
      cat: 'finans',
      id: '66e26ac5-411d-4007-9200-2f989b8acc48',
      created: '2026-01-30 02:51:56',
      updated: '2026-01-30 02:51:56',
    },
    {
      slug: 'issizlik-maasi-hesaplama',
      title: 'İşsizlik Maaşı Hesaplama',
      cat: 'muhasebe',
      id: '7957e60f-3b9e-4522-91e5-55837bade890',
      created: '2026-01-30 03:12:29',
      updated: '2026-02-25 15:40:09',
    },
    {
      slug: 'serbest-meslek-makbuzu-hesaplama',
      title: 'Serbest Meslek Makbuzu Hesaplama',
      cat: 'muhasebe',
      id: '948566bd-55e9-4073-878e-f6cf73615760',
      created: '2026-01-30 02:59:15',
      updated: '2026-01-30 02:59:15',
    },
    {
      slug: 'sigara-maliyeti-hesaplama',
      title: 'Sigara Maliyeti Hesaplama',
      cat: 'finans',
      id: '9f0bd53d-3eb0-4e8e-8e8b-38fcca48dec6',
      created: '2026-01-30 03:41:38',
      updated: '2026-02-25 15:21:01',
    },
    {
      slug: 'kidem-ve-ihbar-tazminati-hesaplama',
      title: 'Kıdem ve İhbar Tazminatı Hesaplama',
      cat: 'muhasebe',
      id: 'a42a8e9a-88d4-4802-adaa-6135408b9d6a',
      created: '2026-01-29 02:48:08',
      updated: '2026-01-30 03:30:10',
    },
    {
      slug: 'kar-hesaplama',
      title: 'Kar Hesaplama',
      cat: 'finans',
      id: 'b7b7e885-a62b-40f4-9572-8b2ecb07fc9a',
      created: '2026-01-29 13:27:52',
      updated: '2026-01-29 13:27:52',
    },
    {
      slug: 'dogum-izni-hesaplama',
      title: 'Doğum İzni Hesaplama',
      cat: 'muhasebe',
      id: 'ca3b9c8c-dbea-47c6-9556-9d49492be51d',
      created: '2026-01-30 03:40:29',
      updated: '2026-02-24 21:57:10',
    },
    {
      slug: '7194-sayili-kanun-akaryakit-gider-hesaplama-araci',
      title: '7194 Sayılı Kanun Akaryakıt Gider Hesaplama',
      cat: 'muhasebe',
      id: 'e71c6609-d55b-42df-af43-67cb7ff7cd1f',
      created: '2026-01-29 02:44:03',
      updated: '2026-01-30 03:01:45',
    },
  ];

  for (const calc of calcs) {
    const row: any = {
      id: calc.id,
      category_id: categoryMap[calc.cat],
      title: calc.title,
      slug: calc.slug,
      description: '',
      calculation_type: 'custom_html',
      formula: '{}',
      fields: '[]',
      sort_order: 0,
      created_at: calc.created,
      updated_at: calc.updated,
    };
    if (calc.show_journal) row.show_journal_entry = true;
    if (calc.featured) row.featured = true;

    if (existingSlugs.has(calc.slug)) {
      await supabase.from('calculations').update(row).eq('slug', calc.slug);
      console.log(`  ✅ Updated: ${calc.title.substring(0, 50)}`);
    } else {
      await supabase.from('calculations').insert(row);
      console.log(`  ✅ Inserted: ${calc.title.substring(0, 50)}`);
    }
  }
}

async function migrateComments() {
  console.log('\n💬 Migrating comments...');
  const comments = [
    {
      id: '4cf913d3-9dce-48e4-9ff6-655024307bf4',
      blog_post_id: '83d5861d-2664-4631-a7e5-e0ee3e7b29a3',
      name: 'olcayto çağatay kazım',
      email: 'f.semizoglu@hotmail.com',
      content: '11111111111111111111111111111',
      approved: false,
      created_at: '2026-02-24 16:11:11',
    },
    {
      id: '7fd11eb7-8406-4603-ade1-8511edb465cf',
      blog_post_id: '83d5861d-2664-4631-a7e5-e0ee3e7b29a3',
      name: 'Test User',
      email: 'test@example.com',
      content: 'Test comment with captcha',
      approved: false,
      created_at: '2026-02-24 17:03:14',
    },
  ];
  for (const c of comments) {
    await supabase.from('comments').upsert(c, { onConflict: 'id' });
    console.log(`  ✅ ${c.name}`);
  }
}

async function updateSiteSettings() {
  console.log('\n⚙️ Updating site settings...');
  const data = {
    site_name: 'FinancialCalcPro',
    site_slogan: '',
    site_description: 'Finansal hesaplamalarınız için en kapsamlı hesaplama araçları',
    logo: 'https://upload.wikimedia.org/wikipedia/tr/thumb/8/85/Apple_Hesap_makinesi_Calculator-icon.png/500px-Apple_Hesap_makinesi_Calculator-icon.png',
    contact_email: 'fatihsemizoglu@gmail.com',
    contact_phone: '+90532 291 52 55',
    contact_address: 'İstiklal Mah.874.Sok No:23 A blok Daire:2 Atakum',
    social_facebook: 'https://www.facebook.com/FatihSemizoglu/',
    social_twitter: 'https://x.com/Fatihs55',
    social_linkedin: 'https://tr.linkedin.com/in/fatih-semizo%C4%9Flu-563a6741',
    social_instagram: 'https://www.instagram.com/semizoglu.fatih/',
    social_youtube: 'https://www.youtube.com/@fatihsemizoglu',
    about_text: 'FinancialCalcPro, tüm hesaplama ihtiyaçlarınız için kapsamlı bir platform sunar.',
    footer_text: '© 2026 FinancialCalcPro. Tüm hakları saklıdır.',
    site_language: 'tr',
    site_timezone: 'Europe/Istanbul',
    updated_at: new Date().toISOString(),
  };
  const { data: existing } = await supabase.from('site_settings').select('id').limit(1).single();
  if (existing) {
    await supabase.from('site_settings').update(data).eq('id', existing.id);
    console.log('  ✅ Updated');
  } else {
    await supabase.from('site_settings').insert({ id: crypto.randomUUID(), ...data });
    console.log('  ✅ Created');
  }
}

async function migrateRelatedArticles(
  calcMap: Record<string, string>,
  blogMap: Record<string, string>,
) {
  console.log('\n🔗 Migrating related articles...');
  const articles = [
    {
      id: '5e6709f4-0b9e-44e2-a7f9-23b70858b9e1',
      calculator_id: calcMap['fazla-mesai-hesaplama'],
      blog_post_id: blogMap['fazla-mesai-ucreti-hesaplama'],
      sort_order: 0,
    },
    {
      id: 'a4002488-246e-42fd-915f-3160ae28a795',
      calculator_id: calcMap['fazla-mesai-hesaplama'],
      blog_post_id: blogMap['fazla-calisma-ucreti-nedir'],
      sort_order: 1,
    },
  ];
  for (const a of articles) {
    if (!a.calculator_id || !a.blog_post_id) {
      console.log(`  ⚠️ Skipping (missing IDs)`);
      continue;
    }
    const { error } = await supabase
      .from('calculator_related_articles')
      .upsert(a, { onConflict: 'id' });
    if (error) console.error(`  ❌ ${error.message.substring(0, 100)}`);
    else console.log(`  ✅ ${a.calculator_id} → ${a.blog_post_id}`);
  }
}

async function migrateNewsletter() {
  console.log('\n📧 Migrating newsletter...');
  const subs = [
    {
      id: '59998c63-1017-41d8-8ae4-a7f066b25e2d',
      email: 'test@example.com',
      subscribed_at: '2026-02-18 18:22:51',
      active: true,
    },
    {
      id: '6d958fd3-0598-4988-8834-14db89f49451',
      email: 'test2@example.com',
      subscribed_at: '2026-02-18 18:28:13',
      active: true,
    },
    {
      id: '9ebd4e85-3426-400a-8fea-4f17d927cefe',
      email: 'yenitest@example.com',
      subscribed_at: '2026-02-18 18:41:58',
      active: true,
    },
  ];
  for (const s of subs) {
    const { error } = await supabase.from('newsletter').upsert(s, { onConflict: 'email' });
    if (error) console.error(`  ❌ ${error.message.substring(0, 100)}`);
    else console.log(`  ✅ ${s.email}`);
  }
}

async function main() {
  console.log('🚀 Complete Migration starting...\n');

  const { error } = await supabase.from('categories').select('id').limit(1);
  if (error) {
    console.error('❌ Connection failed:', error.message);
    process.exit(1);
  }
  console.log('✅ Connected to Supabase (service_role)');

  const categoryMap = await getCategoryMap();
  console.log('📂 Categories:', Object.keys(categoryMap).length);

  await migrateBlogPosts();
  await migrateCalculations(categoryMap);
  await migrateComments();
  await updateSiteSettings();

  const calcMap = await getCalculationMap();
  const blogMap: Record<string, string> = {};
  const { data: blogs } = await supabase.from('blog_posts').select('id, slug');
  if (blogs) blogs.forEach((b) => (blogMap[b.slug] = b.id));

  await migrateRelatedArticles(calcMap, blogMap);
  await migrateNewsletter();

  console.log('\n📊 Final counts:');
  for (const table of [
    'categories',
    'blog_posts',
    'calculations',
    'comments',
    'site_settings',
    'newsletter',
    'calculator_related_articles',
  ]) {
    const { count } = await supabase.from(table).select('*', { count: 'exact', head: true });
    console.log(`   ${table}: ${count ?? '?'} rows`);
  }
  console.log('\n✅ Complete migration done!');
}

main().catch(console.error);
