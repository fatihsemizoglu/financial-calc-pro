/**
 * MySQL to Supabase Migration Script
 *
 * This script migrates data from the MySQL dump to Supabase PostgreSQL.
 * It handles schema differences and maps MySQL data to PostgreSQL format.
 *
 * Usage:
 *   set SUPABASE_SERVICE_KEY=your_service_key_here
 *   npx tsx scripts/mysql-to-supabase-migration.ts
 */

import { createClient } from '@supabase/supabase-js';

// ============================================================
// CONFIGURATION
// ============================================================
const SUPABASE_URL = process.env.SUPABASE_URL || 'https://dkhbhrxpkfztkamyiddr.supabase.co';
const SUPABASE_SERVICE_KEY = process.env.SUPABASE_SERVICE_KEY;

if (!SUPABASE_SERVICE_KEY) {
  console.error('❌ SUPABASE_SERVICE_KEY environment variable is required!');
  console.error('   Get it from: Supabase Dashboard > Settings > API > service_role key');
  console.error(
    '   Then run: set SUPABASE_SERVICE_KEY=your_key && npx tsx scripts/mysql-to-supabase-migration.ts',
  );
  process.exit(1);
}

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY, {
  auth: {
    autoRefreshToken: false,
    persistSession: false,
  },
});

// ============================================================
// DATA FROM MYSQL DUMP
// ============================================================

// Categories
const categories = [
  {
    id: 'cat-003',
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
    id: 'cat-005',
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
    id: 'cat-007',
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
    id: 'cat-008',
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
    id: 'cat-009',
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
    id: 'cat-010',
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

// Blog Posts
const blogPosts = [
  {
    id: '1a09bcee-fb12-4f66-9073-1732156bb0f8',
    title: 'Fazla Mesai Ücreti Hesaplama',
    slug: 'fazla-mesai-ucreti-hesaplama',
    excerpt:
      'fazla mesai hesaplamaları net ücret üzerinden mi, yoksa brüt ücret üzerinden mi yapılmalıdır? Fazla mesaiyle ilgili bilgi verebilir misiniz?',
    featured_image:
      'https://hazarhukuk.com.tr/wp-content/uploads/2022/06/FAZLA-CALISMA-MESAI-HAKKINDA-BILINMESI-GEREKENLER.jpg',
    author: 'Admin',
    tags: '',
    seo_title: null,
    seo_description: null,
    seo_keywords: null,
    meta_title: null,
    meta_description: null,
    keywords: null,
    category: 'Muhasebe',
    category_slug: 'muhasebe',
    published: true,
    created_at: '2026-01-29 01:46:51',
    updated_at: '2026-02-14 23:37:34',
    badge: null,
    featured: false,
  },
  {
    id: '3233d8c5-7414-4622-88ff-75136af9edfd',
    title: 'Fazla Çalışma Ücreti Nedir?',
    slug: 'fazla-calisma-ucreti-nedir',
    excerpt:
      'Fazla Çalışma Ücreti Nedir?Çalışma süresi İş Kanunu kapsamında haftada en çok kırkbeş saattir.',
    featured_image: 'https://www.akademikplatform.com.tr/images/mesai-hesaplama.jpg',
    author: 'Admin',
    tags: '',
    seo_title: 'Fazla Çalışma Ücreti Nedir?',
    seo_description:
      'Fazla Çalışma Ücreti Nedir?Çalışma süresi İş Kanunu kapsamında haftada en çok kırkbeş saattir...',
    seo_keywords: 'çalışma, fazla, mesai, ücreti, saat, haftalık, olarak, süresi',
    meta_title: null,
    meta_description: null,
    keywords: 'çalışma, fazla, mesai, ücreti, saat, haftalık, olarak, süresi',
    category: 'Muhasebe',
    category_slug: 'muhasebe',
    published: true,
    created_at: '2026-02-25 15:38:29',
    updated_at: '2026-02-25 15:38:29',
    badge: null,
    featured: true,
  },
  {
    id: '69503a62-dc7d-495d-851d-b99e74ae9bfb',
    title: '2026 Yılında Şirket Kurma Rehberi',
    slug: '2026-yilinda-sirket-kurma-rehberi',
    excerpt: '(Şirket Türleri, Vergiler ve Bilinmesi Gereken 4 Kritik Konu)',
    featured_image:
      'https://img.iienstitu.com/assets/blog/tr/sirket-kurmak-icin-neler-gereklidir/seo/387882e82f8c994f928eb3f2c8fbefd6e079954b.jpg',
    author: 'Admin',
    tags: '',
    seo_title: null,
    seo_description: null,
    seo_keywords: null,
    meta_title: null,
    meta_description: null,
    keywords: null,
    category: 'Muhasebe',
    category_slug: 'muhasebe',
    published: true,
    created_at: '2026-01-29 01:40:32',
    updated_at: '2026-02-18 13:01:56',
    badge: null,
    featured: true,
  },
  {
    id: '83d5861d-2664-4631-a7e5-e0ee3e7b29a3',
    title: '2026 Asgari Ücret İşverene Maliyeti Ne Kadar? (Güncel Hesaplama)',
    slug: '2026-asgari-ucret-isverene-maliyeti-ne-kadar-guncel-hesaplama',
    excerpt: '2026 Asgari Ücret İşverene Maliyeti Ne Kadar? (Güncel Hesaplama)',
    featured_image:
      'https://www.csgb.gov.tr/Media/xizartxl/2025-y%C4%B1l%C4%B1-asgari-%C3%BCcreti-belirlendi-1.jpeg',
    author: 'Admin',
    tags: '',
    seo_title: '2026 Asgari Ücret İşverene Maliyeti Ne Kadar? (Güncel Hesapl',
    seo_description: '2026 Asgari Ücret İşverene Maliyeti Ne Kadar? (Güncel Hesaplama)',
    seo_keywords: 'ücret, asgari, 2026, primi, prim, maliyeti, sigortası, maliyet',
    meta_title: null,
    meta_description: null,
    keywords: 'ücret, asgari, 2026, primi, prim, maliyeti, sigortası, maliyet',
    category: 'Muhasebe',
    category_slug: 'muhasebe',
    published: true,
    created_at: '2026-02-12 20:56:56',
    updated_at: '2026-02-14 11:52:20',
    badge: null,
    featured: false,
  },
  {
    id: 'a7438d7b-6ff6-4c54-847c-b37f9e4db3ab',
    title: '2026 Yılı İşsizlik Ödeneği Tutarları',
    slug: '2026-yili-issizlik-odenegi-tutarlari',
    excerpt: null,
    featured_image: 'https://www.aybukeozdag.com.tr/public/uploads/news-56.png',
    author: 'Admin',
    tags: '',
    seo_title: null,
    seo_description: null,
    seo_keywords: null,
    meta_title: null,
    meta_description: null,
    keywords: null,
    category: 'Muhasebe',
    category_slug: 'muhasebe',
    published: true,
    created_at: '2026-01-29 01:43:52',
    updated_at: '2026-02-14 11:53:32',
    badge: null,
    featured: false,
  },
  {
    id: 'ed63c5b6-cfcd-4581-9d5d-398bb002fca0',
    title: '2026 Yılı Optimum Huzur Hakkı ve Kar Dağıtım Tutarı Ne Kadar?',
    slug: '2026-yili-optimum-huzur-hakki-ve-kar-dagitim-tutari-ne-kadar',
    excerpt:
      'Limited veya anonim şirketiniz var ise, şirketinizin ayrı bir tüzel kişiliği olması nedeni ile şirketinizden kendi şahsi hesabınıza para çıkarmak için bildiğiniz üzere vergi ödemeniz gerekiyor.',
    featured_image:
      'https://media.licdn.com/dms/image/v2/C5612AQHmx0yfloKxCQ/article-cover_image-shrink_600_2000/0/1537923320328',
    author: 'Admin',
    tags: '',
    seo_title: null,
    seo_description: null,
    seo_keywords: null,
    meta_title: null,
    meta_description: null,
    keywords: null,
    category: 'Muhasebe',
    category_slug: 'muhasebe',
    published: true,
    created_at: '2026-01-29 01:42:08',
    updated_at: '2026-02-14 11:53:54',
    badge: null,
    featured: false,
  },
];

// Comments
const comments = [
  {
    id: '4cf913d3-9dce-48e4-9ff6-655024307bf4',
    blog_post_id: '83d5861d-2664-4631-a7e5-e0ee3e7b29a3',
    author_name: 'olcayto çağatay kazım',
    author_email: 'f.semizoglu@hotmail.com',
    content: '11111111111111111111111111111',
    approved: false,
    created_at: '2026-02-24 16:11:11',
  },
  {
    id: '7fd11eb7-8406-4603-ade1-8511edb465cf',
    blog_post_id: '83d5861d-2664-4631-a7e5-e0ee3e7b29a3',
    author_name: 'Test User',
    author_email: 'test@example.com',
    content: 'Test comment with captcha',
    approved: false,
    created_at: '2026-02-24 17:03:14',
  },
];

// Newsletter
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

// Calculator Related Articles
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

// Site Settings
const siteSettings = {
  site_name: 'FinancialCalcPro',
  site_slogan: '',
  site_description: 'Finansal hesaplamalarınız için en kapsamlı hesaplama araçları',
  logo: 'https://upload.wikimedia.org/wikipedia/tr/thumb/8/85/Apple_Hesap_makinesi_Calculator-icon.png/500px-Apple_Hesap_makinesi_Calculator-icon.png',
  favicon: null,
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
  meta_description: 'Finansal hesaplamalarınız için en kapsamlı hesaplama araçları',
  theme_settings: JSON.stringify({
    mode: 'light',
    colorScheme: 'blue-dark',
    primaryColor: '#60a5fa',
    secondaryColor: '#818cf8',
    accentColor: '#fbbf24',
    backgroundColor: '#ffffff',
    textColor: '#1f2937',
    borderRadius: 'lg',
    spacing: 'normal',
    typography: {
      fontFamily: 'Inter',
      fontFamilyHeading: 'Inter',
      fontSizeBase: 16,
      fontSizeHeading: 32,
      lineHeight: 1.6,
      letterSpacing: 0,
      fontWeightNormal: 400,
      fontWeightMedium: 500,
      fontWeightBold: 700,
    },
    customColors: {
      primary: '#10b981',
      secondary: '#059669',
      accent: '#f59e0b',
      muted: '#6b7280',
      card: '#ffffff',
      border: '#e5e7eb',
    },
  }),
  ui_settings: JSON.stringify({
    animations: true,
    reducedMotion: false,
    glassmorphism: true,
    shadows: true,
    gradients: true,
  }),
  site_language: 'tr',
  site_timezone: 'Europe/Istanbul',
  updated_at: new Date().toISOString(),
};

// Users
const users = [
  {
    id: 'admin-1769529755454',
    username: 'admin',
    password:
      'b795e82f6a47024d9f842788840570db00a3a6be1e296e3a6e76698e2f9cd2b3192715a2197950d326142141bc6ef2991f5edf6cbfcf3c188f07afc40f2e2df5',
    salt: '8e230270901435667beba27097e2431eb0cbb875e76ac2452f73f9ec44b1055a',
    password_hash:
      'b795e82f6a47024d9f842788840570db00a3a6be1e296e3a6e76698e2f9cd2b3192715a2197950d326142141bc6ef2991f5edf6cbfcf3c188f07afc40f2e2df5',
    email: 'f.semizoglu@hotmail.com',
    role: 'admin',
    permissions: '{"all": true}',
    is_active: true,
    created_at: '2026-01-27 19:02:35',
    updated_at: '2026-03-01 14:08:56',
    last_login: '2026-03-01 14:08:56',
  },
];

// Note: Calculations with custom_html are very large and will be migrated separately
// The custom_html contains full HTML pages (Akaryakıt, İdeal Kilo, Mevduat, Fazla Mesai, etc.)

// ============================================================
// MIGRATION FUNCTIONS
// ============================================================

async function migrateCategories() {
  console.log('\n📁 Migrating categories...');

  for (const cat of categories) {
    const { error } = await supabase.from('categories').upsert(cat, { onConflict: 'id' });

    if (error) {
      console.error(`  ❌ Error upserting category ${cat.id}:`, error.message);
    } else {
      console.log(`  ✅ ${cat.name} (${cat.id})`);
    }
  }
}

async function migrateBlogPosts() {
  console.log('\n📝 Migrating blog posts...');

  for (const post of blogPosts) {
    const { error } = await supabase.from('blog_posts').upsert(post, { onConflict: 'id' });

    if (error) {
      console.error(`  ❌ Error upserting blog post ${post.id}:`, error.message);
    } else {
      console.log(`  ✅ ${post.title} (${post.id})`);
    }
  }
}

async function migrateComments() {
  console.log('\n💬 Migrating comments...');

  for (const comment of comments) {
    const { error } = await supabase.from('comments').upsert(comment, { onConflict: 'id' });

    if (error) {
      console.error(`  ❌ Error upserting comment ${comment.id}:`, error.message);
    } else {
      console.log(`  ✅ Comment by ${comment.author_name} (${comment.id})`);
    }
  }
}

async function migrateNewsletter() {
  console.log('\n📧 Migrating newsletter subscribers...');

  for (const sub of newsletter) {
    const { error } = await supabase.from('newsletter').upsert(sub, { onConflict: 'id' });

    if (error) {
      console.error(`  ❌ Error upserting newsletter ${sub.id}:`, error.message);
    } else {
      console.log(`  ✅ ${sub.email} (${sub.id})`);
    }
  }
}

async function migrateRelatedArticles() {
  console.log('\n🔗 Migrating related articles...');

  for (const article of relatedArticles) {
    const { error } = await supabase
      .from('calculator_related_articles')
      .upsert(article, { onConflict: 'id' });

    if (error) {
      console.error(`  ❌ Error upserting related article ${article.id}:`, error.message);
    } else {
      console.log(`  ✅ Related article (${article.id})`);
    }
  }
}

async function migrateSiteSettings() {
  console.log('\n⚙️ Migrating site settings...');

  // Check if settings exist
  const { data: existing } = await supabase.from('site_settings').select('id').limit(1).single();

  if (existing) {
    // Update existing
    const { error } = await supabase
      .from('site_settings')
      .update(siteSettings)
      .eq('id', existing.id);

    if (error) {
      console.error('  ❌ Error updating site settings:', error.message);
    } else {
      console.log('  ✅ Site settings updated');
    }
  } else {
    // Insert new
    const { error } = await supabase.from('site_settings').insert({
      id: crypto.randomUUID(),
      ...siteSettings,
    });

    if (error) {
      console.error('  ❌ Error inserting site settings:', error.message);
    } else {
      console.log('  ✅ Site settings inserted');
    }
  }
}

async function migrateUsers() {
  console.log('\n👤 Migrating users...');

  for (const user of users) {
    // Check if user exists
    const { data: existing } = await supabase
      .from('users')
      .select('id')
      .eq('username', user.username)
      .single();

    if (existing) {
      // Update
      const { error } = await supabase.from('users').update(user).eq('id', existing.id);

      if (error) {
        console.error(`  ❌ Error updating user ${user.username}:`, error.message);
      } else {
        console.log(`  ✅ User ${user.username} updated`);
      }
    } else {
      // Insert
      const { error } = await supabase.from('users').insert(user);

      if (error) {
        console.error(`  ❌ Error inserting user ${user.username}:`, error.message);
      } else {
        console.log(`  ✅ User ${user.username} inserted`);
      }
    }
  }
}

// ============================================================
// MAIN MIGRATION
// ============================================================

async function main() {
  console.log('🚀 MySQL → Supabase Migration Script');
  console.log('=====================================');
  console.log(`📍 Supabase URL: ${SUPABASE_URL}`);
  console.log('');

  try {
    // Test connection
    const { data, error } = await supabase.from('categories').select('id').limit(1);
    if (error) {
      console.error('❌ Supabase connection failed:', error.message);
      process.exit(1);
    }
    console.log('✅ Supabase connection successful');

    // Run migrations in order (respecting foreign key dependencies)
    await migrateUsers();
    await migrateCategories();
    await migrateBlogPosts();
    await migrateComments();
    await migrateSiteSettings();
    await migrateNewsletter();
    await migrateRelatedArticles();

    console.log('\n=====================================');
    console.log('✅ Migration completed successfully!');
    console.log('=====================================');
    console.log('\n⚠️  Note: Calculations with custom_html were NOT migrated.');
    console.log('   They need to be migrated separately due to their large size.');
    console.log('   Run the custom_html migration script next.');
  } catch (error) {
    console.error('\n❌ Migration failed:', error);
    process.exit(1);
  }
}

main();
