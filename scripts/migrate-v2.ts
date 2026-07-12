/**
 * MySQL to Supabase Migration v2
 * Handles UUID mapping for categories
 *
 * Usage: npx tsx scripts/migrate-v2.ts <SUPABASE_SERVICE_KEY>
 */

import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = 'https://dkhbhrxpkfztkamyiddr.supabase.co';
const SUPABASE_SERVICE_KEY = process.argv[2] || process.env.SUPABASE_SERVICE_KEY;

if (!SUPABASE_SERVICE_KEY) {
  console.error('❌ Usage: npx tsx scripts/migrate-v2.ts <SUPABASE_SERVICE_KEY>');
  process.exit(1);
}

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY, {
  auth: { autoRefreshToken: false, persistSession: false },
});

// UUID mapping for categories
const categoryUuidMap: Record<string, string> = {
  'cat-003': 'a1b2c3d4-0003-4000-8000-000000000003',
  'cat-005': 'a1b2c3d4-0005-4000-8000-000000000005',
  'cat-007': 'a1b2c3d4-0007-4000-8000-000000000007',
  'cat-008': 'a1b2c3d4-0008-4000-8000-000000000008',
  'cat-009': 'a1b2c3d4-0009-4000-8000-000000000009',
  'cat-010': 'a1b2c3d4-0010-4000-8000-000000000010',
};

const categories = [
  {
    id: categoryUuidMap['cat-003'],
    name: 'Finans',
    slug: 'finans',
    description: 'Basit faiz, bileşik faiz ve mevduat hesaplamaları',
    icon: 'TrendingUp',
    sort_order: 3,
    meta_title: 'Faiz Hesaplamaları',
    meta_description: 'Mevduat faizi ve bileşik getiri hesaplamaları',
    keywords: 'faiz,mevduat,bileşik,basit',
    created_at: '2026-01-27 12:05:12',
    updated_at: '2026-02-02 23:46:50',
  },
  {
    id: categoryUuidMap['cat-005'],
    name: 'Muhasebe',
    slug: 'muhasebe',
    description: 'Amortisman, kar ve zarar hesaplamaları',
    icon: 'DollarSign',
    sort_order: 5,
    meta_title: 'Muhasebe Hesaplamaları',
    meta_description: 'Muhasebe ve finansal analiz hesaplamaları',
    keywords: 'muhasebe,amortisman,kar,zarar',
    created_at: '2026-01-27 12:05:12',
    updated_at: '2026-02-02 23:46:34',
  },
  {
    id: categoryUuidMap['cat-007'],
    name: 'Matematik',
    slug: 'matematik',
    description: 'Temel matematik ve istatistik hesaplamaları',
    icon: 'calculator',
    sort_order: 7,
    meta_title: 'Matematik Hesaplamaları',
    meta_description: 'Yüzde, oran ve temel matematik hesaplamaları',
    keywords: 'matematik,yüzde,oran,istatistik',
    created_at: '2026-01-27 12:05:12',
    updated_at: '2026-01-28 00:34:32',
  },
  {
    id: categoryUuidMap['cat-008'],
    name: 'Sağlık',
    slug: 'saglik',
    description: 'Beden kitle indeksi, kalori ve sağlık hesaplamaları',
    icon: 'Shield',
    sort_order: 8,
    meta_title: 'Sağlık Hesaplamaları',
    meta_description: 'Vücut kitle indeksi, kalori ve sağlık hesaplamaları',
    keywords: 'sağlık,bmi,kalori,kilo',
    created_at: '2026-01-27 12:05:12',
    updated_at: '2026-02-02 23:46:10',
  },
  {
    id: categoryUuidMap['cat-009'],
    name: 'Zaman',
    slug: 'zaman',
    description: 'Tarih farkı, yaş hesaplama ve geri sayım',
    icon: 'Clock',
    sort_order: 9,
    meta_title: 'Zaman Hesaplamaları',
    meta_description: 'Tarih farkı, yaş hesaplama ve süre hesaplamaları',
    keywords: 'tarih,yaş,süre,gerisayım',
    created_at: '2026-01-27 12:05:12',
    updated_at: '2026-02-02 23:45:39',
  },
  {
    id: categoryUuidMap['cat-010'],
    name: 'Dini',
    slug: 'dini',
    description: 'Zekat, fitre ve kurban hesaplamaları',
    icon: 'Globe',
    sort_order: 10,
    meta_title: 'Dini Hesaplamaları',
    meta_description: 'Zekat, fitre ve kurban hesaplamaları',
    keywords: 'zekat,fitre,kuran,dini',
    created_at: '2026-01-27 12:05:12',
    updated_at: '2026-02-02 23:45:23',
  },
];

const users = [
  {
    id: 'admin-1769529755454',
    username: 'admin',
    password: '',
    email: 'f.semizoglu@hotmail.com',
    role: 'admin',
    salt: '8e230270901435667beba27097e2431eb0cbb875e76ac2452f73f9ec44b1055a',
    password_hash:
      'b795e82f6a47024d9f842788840570db00a3a6be1e296e3a6e76698e2f9cd2b3192715a2197950d326142141bc6ef2991f5edf6cbfcf3c188f07afc40f2e2df5',
    created_at: '2026-01-27 19:02:35',
    updated_at: '2026-03-01 14:08:56',
    last_login: '2026-03-01 14:08:56',
  },
];

const blogPosts = [
  {
    id: '1a09bcee-fb12-4f66-9073-1732156bb0f8',
    title: 'Fazla Mesai Ücreti Hesaplama',
    slug: 'fazla-mesai-ucreti-hesaplama',
    excerpt:
      '"fazla mesai hesaplamaları net ücret üzerinden mi, yoksa brüt ücret üzerinden mi yapılmalıdır?"',
    content: '<p>Fazla mesai hesaplama içeriği.</p>',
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
    excerpt: 'Fazla Çalışma Ücreti Nedir?',
    content:
      '<h2>Fazla Çalışma Ücreti Nedir?</h2><p>Çalışma süresi İş Kanunu kapsamında haftada en çok kırkbeş saattir.</p>',
    featured_image: 'https://www.akademikplatform.com.tr/images/mesai-hesaplama.jpg',
    author: 'Admin',
    tags: '',
    seo_title: 'Fazla Çalışma Ücreti Nedir?',
    keywords: 'çalışma, fazla, mesai, ücreti',
    category: 'Muhasebe',
    category_slug: 'muhasebe',
    published: true,
    featured: true,
    created_at: '2026-02-25 15:38:29',
    updated_at: '2026-02-25 15:38:29',
  },
  {
    id: '69503a62-dc7d-495d-851d-b99e74ae9bfb',
    title: '2026 Yılında Şirket Kurma Rehberi',
    slug: '2026-yilinda-sirket-kurma-rehberi',
    excerpt: '(Şirket Türleri, Vergiler ve Bilinmesi Gereken 4 Kritik Konu)',
    content: '<p>2026 yılı şirket kurma rehberi.</p>',
    featured_image:
      'https://img.iienstitu.com/assets/blog/tr/sirket-kurmak-icin-neler-gereklidir/seo/387882e82f8c994f928eb3f2c8fbefd6e079954b.jpg',
    author: 'Admin',
    tags: '',
    category: 'Muhasebe',
    category_slug: 'muhasebe',
    published: true,
    featured: true,
    created_at: '2026-01-29 01:40:32',
    updated_at: '2026-02-18 13:01:56',
  },
  {
    id: '83d5861d-2664-4631-a7e5-e0ee3e7b29a3',
    title: '2026 Asgari Ücret İşverene Maliyeti',
    slug: '2026-asgari-ucret-isverene-maliyeti-ne-kadar-guncel-hesaplama',
    excerpt: '2026 asgari ücret işverene maliyeti hesaplama.',
    content:
      '<h1>2026 Asgari Ücret İşverene Maliyeti</h1><p>2026 asgari ücret işverene maliyeti detaylı hesaplama.</p>',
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
    excerpt: 'İşsizlik ödeneği tutarları.',
    content: '<p>2026 yılı işsizlik ödeneği tutarları.</p>',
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
    title: '2026 Optimum Huzur Hakkı ve Kar Dağıtım Tutarı',
    slug: '2026-yili-optimum-huzur-hakki-ve-kar-dagitim-tutari-ne-kadar',
    excerpt: 'Huzur hakkı ve kar dağıtım tutarı.',
    content: '<p>2026 yılı optimum huzur hakkı ve kar dağıtım tutarı.</p>',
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

const newsletter = [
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

const relatedArticles = [
  {
    id: '5e6709f4-0b9e-44e2-a7f9-23b70858b9e1',
    calculator_id: '2c1e24b5-e6e7-41bf-808a-84af906753ae',
    blog_post_id: '1a09bcee-fb12-4f66-9073-1732156bb0f8',
    sort_order: 0,
    created_at: '2026-02-25 12:38:45',
    updated_at: '2026-02-25 12:38:45',
  },
  {
    id: 'a4002488-246e-42fd-915f-3160ae28a795',
    calculator_id: '2c1e24b5-e6e7-41bf-808a-84af906753ae',
    blog_post_id: '3233d8c5-7414-4622-88ff-75136af9edfd',
    sort_order: 1,
    created_at: '2026-02-25 12:38:45',
    updated_at: '2026-02-25 12:38:45',
  },
];

// Calculations with mapped category IDs
const calculations = [
  {
    id: '00d0e563-ea9c-40dc-a361-f976eab36498',
    category_id: categoryUuidMap['cat-003'],
    title: 'Akaryakıt İstasyonu Kar/Zarar Tablosu',
    slug: 'akaryakit-istasyonu-karzarar-tablosu',
    description: '',
    calculation_type: 'custom_html',
    formula: '{}',
    fields: '[]',
    featured: false,
    sort_order: 0,
    badge: 'editor_pick',
    layout_type: 'sidebar-right',
    created_at: '2026-01-30 02:36:26',
    updated_at: '2026-02-24 20:04:53',
  },
  {
    id: '172dd26f-3ab1-4818-9a1b-d2efd9d3e3d1',
    category_id: categoryUuidMap['cat-008'],
    title: 'İdeal Kilo Hesaplama',
    slug: 'ideal-kilo-hesaplama',
    description: '',
    calculation_type: 'custom_html',
    formula: '{}',
    fields: '[]',
    show_journal_entry: true,
    featured: true,
    sort_order: 0,
    badge: 'editor_pick',
    layout_type: 'sidebar-right',
    created_at: '2026-01-30 03:44:05',
    updated_at: '2026-02-24 21:56:03',
  },
  {
    id: '17d8291b-a515-4634-8fc0-82c19556c8f1',
    category_id: categoryUuidMap['cat-003'],
    title: 'Mevduat Faizi Hesaplama',
    slug: 'mevduat-faizi-hesaplama',
    description: '',
    calculation_type: 'custom_html',
    formula: '{}',
    fields: '[]',
    featured: false,
    sort_order: 0,
    layout_type: 'sidebar-right',
    created_at: '2026-03-01 13:30:18',
    updated_at: '2026-03-01 13:32:27',
  },
  {
    id: '2c1e24b5-e6e7-41bf-808a-84af906753ae',
    category_id: categoryUuidMap['cat-005'],
    title: 'Fazla Mesai Hesaplama',
    slug: 'fazla-mesai-hesaplama',
    description: '',
    calculation_type: 'custom_html',
    formula: '{}',
    fields: '[]',
    featured: false,
    sort_order: 0,
    badge: 'editor_pick',
    layout_type: 'sidebar-right',
    created_at: '2026-01-30 03:36:48',
    updated_at: '2026-02-25 15:38:45',
  },
  {
    id: '3c11dfb8-378b-40b1-a53e-894ecde3ff33',
    category_id: categoryUuidMap['cat-005'],
    title: 'KDV Tevkifat Hesaplama',
    slug: 'kdv-tevkifat-hesaplama',
    description: null,
    calculation_type: 'custom_html',
    formula: '{}',
    fields: '[]',
    featured: false,
    sort_order: 0,
    badge: 'editor_pick',
    layout_type: 'sidebar-right',
    created_at: '2026-01-30 03:41:00',
    updated_at: '2026-02-24 20:04:53',
  },
  {
    id: '5f50a68d-a450-4814-ad5c-95a34e3662c2',
    category_id: categoryUuidMap['cat-005'],
    title: 'KDV Hesaplama',
    slug: 'kdv-hesaplama',
    description: 'KDV hesaplama aracı',
    calculation_type: 'custom_html',
    formula: '{}',
    fields: '[]',
    featured: true,
    sort_order: 0,
    layout_type: 'sidebar-right',
    created_at: '2026-01-28 00:37:49',
    updated_at: '2026-01-30 02:34:55',
  },
  {
    id: '66e26ac5-411d-4007-9200-2f989b8acc48',
    category_id: categoryUuidMap['cat-003'],
    title: 'Gelişmiş Yakıt Hesaplayıcı',
    slug: 'gelismis-yakit-hesaplayici',
    description: null,
    calculation_type: 'custom_html',
    formula: '{}',
    fields: '[]',
    featured: false,
    sort_order: 0,
    layout_type: 'sidebar-right',
    created_at: '2026-01-30 02:51:56',
    updated_at: '2026-01-30 02:51:56',
  },
  {
    id: '7957e60f-3b9e-4522-91e5-55837bade890',
    category_id: categoryUuidMap['cat-005'],
    title: 'İşsizlik Maaşı Hesaplama',
    slug: 'issizlik-maasi-hesaplama',
    description: '',
    calculation_type: 'custom_html',
    formula: '{}',
    fields: '[]',
    featured: false,
    sort_order: 0,
    badge: 'editor_pick',
    layout_type: 'sidebar-right',
    created_at: '2026-01-30 03:12:29',
    updated_at: '2026-02-25 15:40:09',
  },
  {
    id: '948566bd-55e9-4073-878e-f6cf73615760',
    category_id: categoryUuidMap['cat-005'],
    title: 'Serbest Meslek Makbuzu Hesaplama',
    slug: 'serbest-meslek-makbuzu-hesaplama',
    description: null,
    calculation_type: 'custom_html',
    formula: '{}',
    fields: '[]',
    featured: false,
    sort_order: 0,
    layout_type: 'sidebar-right',
    created_at: '2026-01-30 02:59:15',
    updated_at: '2026-01-30 02:59:15',
  },
  {
    id: '9f0bd53d-3eb0-4e8e-8e8b-38fcca48dec6',
    category_id: categoryUuidMap['cat-003'],
    title: 'Sigara Maliyeti Hesaplama',
    slug: 'sigara-maliyeti-hesaplama',
    description: '',
    calculation_type: 'custom_html',
    formula: '{}',
    fields: '[]',
    featured: false,
    sort_order: 0,
    badge: 'editor_pick',
    layout_type: 'sidebar-right',
    created_at: '2026-01-30 03:41:38',
    updated_at: '2026-02-25 15:21:01',
  },
  {
    id: 'a42a8e9a-88d4-4802-adaa-6135408b9d6a',
    category_id: categoryUuidMap['cat-005'],
    title: 'Kıdem ve İhbar Tazminatı Hesaplama',
    slug: 'kidem-ve-ihbar-tazminati-hesaplama',
    description: '',
    calculation_type: 'custom_html',
    formula: '{}',
    fields: '[]',
    featured: false,
    sort_order: 0,
    layout_type: 'sidebar-right',
    created_at: '2026-01-29 02:48:08',
    updated_at: '2026-01-30 03:30:10',
  },
  {
    id: 'b7b7e885-a62b-40f4-9572-8b2ecb07fc9a',
    category_id: categoryUuidMap['cat-003'],
    title: 'Kar Hesaplama',
    slug: 'kar-hesaplama',
    description: null,
    calculation_type: 'custom_html',
    formula: '{}',
    fields: '[]',
    featured: false,
    sort_order: 0,
    layout_type: 'sidebar-right',
    created_at: '2026-01-29 13:27:52',
    updated_at: '2026-01-29 13:27:52',
  },
  {
    id: 'ca3b9c8c-dbea-47c6-9556-9d49492be51d',
    category_id: categoryUuidMap['cat-005'],
    title: 'Doğum İzni Hesaplama',
    slug: 'dogum-izni-hesaplama',
    description: '',
    calculation_type: 'custom_html',
    formula: '{}',
    fields: '[]',
    featured: false,
    sort_order: 0,
    layout_type: 'sidebar-right',
    created_at: '2026-01-30 03:40:29',
    updated_at: '2026-02-24 21:57:10',
  },
  {
    id: 'e71c6609-d55b-42df-af43-67cb7ff7cd1f',
    category_id: categoryUuidMap['cat-005'],
    title: '7194 Sayılı Kanun Akaryakıt Gider Hesaplama',
    slug: '7194-sayili-kanun-akaryakit-gider-hesaplama-araci',
    description: 'Akaryakıt gider kısıtlaması hesaplama.',
    calculation_type: 'custom_html',
    formula: '{}',
    fields: '[]',
    featured: false,
    sort_order: 0,
    layout_type: 'sidebar-right',
    created_at: '2026-01-29 02:44:03',
    updated_at: '2026-01-30 03:01:45',
  },
];

// ============================================================
// MIGRATION
// ============================================================

async function migrateTable(name: string, data: any[], conflictKey = 'id') {
  console.log(`\n📋 ${name}: ${data.length} rows`);
  let ok = 0,
    fail = 0;
  for (const row of data) {
    const { error } = await supabase.from(name).upsert(row, { onConflict: conflictKey });
    if (error) {
      console.error(`  ❌ ${error.message.substring(0, 100)}`);
      fail++;
    } else {
      ok++;
      const label = row.name || row.title || row.email || row.id;
      console.log(`  ✅ ${String(label).substring(0, 60)}`);
    }
  }
  console.log(`  📊 ${ok} success, ${fail} failed`);
}

async function migrateSiteSettings() {
  console.log('\n⚙️ site_settings');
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

async function main() {
  console.log('🚀 Migration v2 starting...\n');
  const { error } = await supabase.from('categories').select('id').limit(1);
  if (error) {
    console.error('❌ Connection failed:', error.message);
    process.exit(1);
  }
  console.log('✅ Connected to Supabase');

  // Order matters: categories first, then blog_posts, then comments, etc.
  await migrateTable('users', users);
  await migrateTable('categories', categories);
  await migrateTable('blog_posts', blogPosts);
  await migrateTable('calculations', calculations);
  await migrateTable('comments', comments);
  await migrateSiteSettings();
  await migrateTable('newsletter', newsletter, 'email');
  await migrateTable('calculator_related_articles', relatedArticles);

  console.log('\n✅ Migration v2 complete!');
}

main().catch(console.error);
