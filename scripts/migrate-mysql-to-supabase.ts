/**
 * MySQL to Supabase Migration Script
 *
 * This script migrates data from the MySQL dump to Supabase PostgreSQL.
 * It uses the service role key to bypass RLS policies.
 *
 * Usage: SUPABASE_SERVICE_KEY=your_key npx tsx scripts/migrate-mysql-to-supabase.ts
 */

import { createClient } from '@supabase/supabase-js';
import * as fs from 'fs';
import * as path from 'path';

// ============================================================
// CONFIGURATION
// ============================================================
const SUPABASE_URL = process.env.SUPABASE_URL || 'https://dkhbhrxpkfztkamyiddr.supabase.co';
const SUPABASE_SERVICE_KEY = process.env.SUPABASE_SERVICE_KEY;

if (!SUPABASE_SERVICE_KEY) {
  console.error('❌ SUPABASE_SERVICE_KEY environment variable is required!');
  console.error('   Get it from: Supabase Dashboard > Settings > API > service_role key');
  console.error('');
  console.error(
    '   Usage: SUPABASE_SERVICE_KEY=your_key npx tsx scripts/migrate-mysql-to-supabase.ts',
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
// HELPER FUNCTIONS
// ============================================================

function mysqlBoolToPg(value: any): boolean {
  if (value === 1 || value === '1' || value === true) return true;
  return false;
}

function mysqlDateToPg(mysqlDate: string | null): string | null {
  if (!mysqlDate) return null;
  return mysqlDate.replace(' ', 'T');
}

function escapeHtmlForPg(html: string | null): string | null {
  if (!html) return null;
  // PostgreSQL handles HTML content fine in TEXT columns
  return html;
}

// ============================================================
// MIGRATION FUNCTIONS
// ============================================================

async function migrateCategories() {
  console.log('\n📁 Migrating categories...');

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

  for (const cat of categories) {
    const { error } = await supabase.from('categories').upsert(cat, { onConflict: 'id' });

    if (error) {
      console.error(`   ❌ Error upserting category ${cat.id}:`, error.message);
    } else {
      console.log(`   ✅ ${cat.name} (${cat.id})`);
    }
  }
}

async function migrateUsers() {
  console.log('\n👤 Migrating users...');

  const users = [
    {
      id: 'admin-1769529755454',
      username: 'admin',
      password:
        'b795e82f6a47024d9f842788840570db00a3a6be1e296e3a6e76698e2f9cd2b3192715a2197950d326142141bc6ef2991f5edf6cbfcf3c188f07afc40f2e2df5',
      created_at: '2026-01-27 19:02:35',
      last_login: '2026-03-01 14:08:56',
    },
  ];

  for (const user of users) {
    const { error } = await supabase.from('users').upsert(user, { onConflict: 'id' });

    if (error) {
      console.error(`   ❌ Error upserting user ${user.username}:`, error.message);
    } else {
      console.log(`   ✅ ${user.username} (${user.id})`);
    }
  }
}

async function migrateBlogPosts() {
  console.log('\n📝 Migrating blog posts...');

  // Read blog posts data from the dump file
  const dumpPath = path.join(process.cwd(), 'scripts', 'mysql-dump-data.json');

  if (!fs.existsSync(dumpPath)) {
    console.error('   ❌ mysql-dump-data.json not found. Run extract-mysql-data.ts first.');
    return;
  }

  const data = JSON.parse(fs.readFileSync(dumpPath, 'utf-8'));

  for (const post of data.blog_posts) {
    const pgPost = {
      id: post.id,
      title: post.title,
      slug: post.slug,
      excerpt: post.excerpt,
      content: post.content,
      featured_image: post.featured_image,
      author: post.author || 'Admin',
      tags: post.tags,
      seo_title: post.seo_title,
      seo_description: post.seo_description,
      seo_keywords: post.seo_keywords,
      meta_title: post.meta_title,
      meta_description: post.meta_description,
      keywords: post.keywords,
      category: post.category,
      category_slug: post.category_slug,
      published: mysqlBoolToPg(post.published),
      created_at: mysqlDateToPg(post.created_at),
      updated_at: mysqlDateToPg(post.updated_at),
    };

    const { error } = await supabase.from('blog_posts').upsert(pgPost, { onConflict: 'id' });

    if (error) {
      console.error(`   ❌ Error upserting blog post ${post.id}:`, error.message);
    } else {
      console.log(`   ✅ ${post.title.substring(0, 60)}...`);
    }
  }
}

async function migrateCalculations() {
  console.log('\n🧮 Migrating calculations...');

  // Read calculations data from the dump file
  const dumpPath = path.join(process.cwd(), 'scripts', 'mysql-dump-data.json');

  if (!fs.existsSync(dumpPath)) {
    console.error('   ❌ mysql-dump-data.json not found. Run extract-mysql-data.ts first.');
    return;
  }

  const data = JSON.parse(fs.readFileSync(dumpPath, 'utf-8'));

  for (const calc of data.calculations) {
    const pgCalc = {
      id: calc.id,
      category_id: calc.category_id,
      title: calc.title,
      slug: calc.slug,
      description: calc.description,
      calculation_type: calc.calculation_type || 'standard',
      custom_html: calc.custom_html,
      formula: calc.formula || '{}',
      fields: calc.fields || '[]',
      explanation: calc.explanation,
      example_data: calc.example_data,
      show_journal_entry: mysqlBoolToPg(calc.show_journal_entry),
      journal_template: calc.journal_template,
      featured: mysqlBoolToPg(calc.featured),
      sort_order: calc.order_index || 0,
      meta_title: calc.meta_title,
      meta_description: calc.meta_description,
      keywords: calc.keywords,
      created_at: mysqlDateToPg(calc.created_at),
      updated_at: mysqlDateToPg(calc.updated_at),
    };

    const { error } = await supabase.from('calculations').upsert(pgCalc, { onConflict: 'id' });

    if (error) {
      console.error(`   ❌ Error upserting calculation ${calc.id}:`, error.message);
    } else {
      console.log(`   ✅ ${calc.title} (${calc.id})`);
    }
  }
}

async function migrateComments() {
  console.log('\n💬 Migrating comments...');

  const dumpPath = path.join(process.cwd(), 'scripts', 'mysql-dump-data.json');

  if (!fs.existsSync(dumpPath)) {
    console.error('   ❌ mysql-dump-data.json not found. Run extract-mysql-data.ts first.');
    return;
  }

  const data = JSON.parse(fs.readFileSync(dumpPath, 'utf-8'));

  for (const comment of data.comments) {
    const pgComment = {
      id: comment.id,
      blog_post_id: comment.blog_post_id,
      name: comment.author_name || comment.name,
      email: comment.author_email || comment.email,
      content: comment.content,
      approved: mysqlBoolToPg(comment.is_approved || comment.approved),
      created_at: mysqlDateToPg(comment.created_at),
    };

    const { error } = await supabase.from('comments').upsert(pgComment, { onConflict: 'id' });

    if (error) {
      console.error(`   ❌ Error upserting comment ${comment.id}:`, error.message);
    } else {
      console.log(`   ✅ Comment by ${pgComment.name} on ${pgComment.blog_post_id}`);
    }
  }
}

async function migrateSiteSettings() {
  console.log('\n⚙️ Migrating site settings...');

  const settings = {
    id: 'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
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
    about_text: 'FinancialCalcPro, tüm hesaplama ihtiyaçlarınız için kapsamlı bir platform sunar.',
    footer_text: '© 2026 FinancialCalcPro. Tüm hakları saklıdır.',
    meta_description: 'Finansal hesaplamalarınız için en kapsamlı hesaplama araçları',
  };

  // Check if settings exist
  const { data: existing } = await supabase.from('site_settings').select('id').limit(1).single();

  if (existing) {
    const { error } = await supabase.from('site_settings').update(settings).eq('id', existing.id);

    if (error) {
      console.error('   ❌ Error updating site settings:', error.message);
    } else {
      console.log('   ✅ Site settings updated');
    }
  } else {
    const { error } = await supabase.from('site_settings').insert(settings);

    if (error) {
      console.error('   ❌ Error inserting site settings:', error.message);
    } else {
      console.log('   ✅ Site settings inserted');
    }
  }
}

async function migrateNewsletter() {
  console.log('\n📧 Migrating newsletter subscribers...');

  const subscribers = [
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

  for (const sub of subscribers) {
    const { error } = await supabase.from('newsletter').upsert(sub, { onConflict: 'id' });

    if (error) {
      console.error(`   ❌ Error upserting newsletter ${sub.email}:`, error.message);
    } else {
      console.log(`   ✅ ${sub.email}`);
    }
  }
}

async function migrateRelatedArticles() {
  console.log('\n🔗 Migrating calculator related articles...');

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

  for (const article of relatedArticles) {
    const { error } = await supabase
      .from('calculator_related_articles')
      .upsert(article, { onConflict: 'id' });

    if (error) {
      console.error(`   ❌ Error upserting related article ${article.id}:`, error.message);
    } else {
      console.log(`   ✅ ${article.calculator_id} → ${article.blog_post_id}`);
    }
  }
}

// ============================================================
// MAIN
// ============================================================

async function main() {
  console.log('🚀 Starting MySQL → Supabase Migration');
  console.log(`   Supabase URL: ${SUPABASE_URL}`);
  console.log('');

  try {
    // Test connection
    const { error: testError } = await supabase.from('categories').select('id').limit(1);
    if (testError) {
      console.error('❌ Supabase connection failed:', testError.message);
      process.exit(1);
    }
    console.log('✅ Supabase connection successful');

    // Run migrations
    await migrateCategories();
    await migrateUsers();
    await migrateBlogPosts();
    await migrateCalculations();
    await migrateComments();
    await migrateSiteSettings();
    await migrateNewsletter();
    await migrateRelatedArticles();

    console.log('\n✅ Migration completed successfully!');
    console.log('\n📊 Summary:');

    // Count records
    const tables = [
      'categories',
      'users',
      'blog_posts',
      'calculations',
      'comments',
      'site_settings',
      'newsletter',
      'calculator_related_articles',
    ];
    for (const table of tables) {
      const { count } = await supabase.from(table).select('*', { count: 'exact', head: true });
      console.log(`   ${table}: ${count || 0} records`);
    }
  } catch (error) {
    console.error('❌ Migration failed:', error);
    process.exit(1);
  }
}

main();
