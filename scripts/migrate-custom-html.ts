/**
 * Custom HTML Migration Script for Calculations
 *
 * This script migrates the large custom_html fields from MySQL dump to Supabase.
 * Run this AFTER the main SQL migration.
 *
 * Usage:
 *   set SUPABASE_SERVICE_KEY=your_key_here
 *   npx tsx scripts/migrate-custom-html.ts
 */

import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = process.env.SUPABASE_URL || 'https://dkhbhrxpkfztkamyiddr.supabase.co';
const SUPABASE_SERVICE_KEY = process.env.SUPABASE_SERVICE_KEY;

if (!SUPABASE_SERVICE_KEY) {
  console.error('❌ SUPABASE_SERVICE_KEY environment variable is required!');
  console.error('   Get it from: Supabase Dashboard > Settings > API > service_role key');
  console.error(
    '   Then run: set SUPABASE_SERVICE_KEY=your_key && npx tsx scripts/migrate-custom-html.ts',
  );
  process.exit(1);
}

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY, {
  auth: {
    autoRefreshToken: false,
    persistSession: false,
  },
});

// Note: The custom_html fields are very large (full HTML pages).
// They should be read from the MySQL dump file directly.
// This script provides the structure - you need to fill in the custom_html content
// from your MySQL dump or run the SQL migration file directly in Supabase SQL Editor.

async function migrateCustomHtml() {
  console.log('🔄 Migrating custom_html fields for calculations...');

  // Read the MySQL dump file to extract custom_html content
  // For now, we'll update each calculation with placeholder content
  // In production, you would read from the actual dump file

  const calculations = [
    { id: '00d0e563-ea9c-40dc-a361-f976eab36498', slug: 'akaryakit-istasyonu-karzarar-tablosu' },
    { id: '172dd26f-3ab1-4818-9a1b-d2efd9d3e3d1', slug: 'ideal-kilo-hesaplama' },
    { id: '17d8291b-a515-4634-8fc0-82c19556c8f1', slug: 'mevduat-faizi-hesaplama' },
    { id: '2c1e24b5-e6e7-41bf-808a-84af906753ae', slug: 'fazla-mesai-hesaplama' },
    { id: '3c11dfb8-378b-40b1-a53e-894ecde3ff33', slug: 'kdv-tevkifat-hesaplama' },
    { id: '5f50a68d-a450-4814-ad5c-95a34e3662c2', slug: 'kdv-hesaplama' },
    { id: '66e26ac5-411d-4007-9200-2f989b8acc48', slug: 'gelismis-yakit-hesaplayici' },
    { id: '7957e60f-3b9e-4522-91e5-55837bade890', slug: 'issizlik-maasi-hesaplama' },
    { id: '948566bd-55e9-4073-878e-f6cf73615760', slug: 'serbest-meslek-makbuzu-hesaplama' },
    { id: '9f0bd53d-3eb0-4e8e-8e8b-38fcca48dec6', slug: 'sigara-maliyeti-hesaplama' },
    { id: 'a42a8e9a-88d4-4802-adaa-6135408b9d6a', slug: 'kidem-ve-ihbar-tazminati-hesaplama' },
    { id: 'b7b7e885-a62b-40f4-9572-8b2ecb07fc9a', slug: 'kar-hesaplama' },
    { id: 'ca3b9c8c-dbea-47c6-9556-9d49492be51d', slug: 'dogum-izni-hesaplama' },
    {
      id: 'e71c6609-d55b-42df-af43-67cb7ff7cd1f',
      slug: '7194-sayili-kanun-akaryakit-gider-hesaplama-araci',
    },
  ];

  for (const calc of calculations) {
    // Check current custom_html
    const { data, error: fetchError } = await supabase
      .from('calculations')
      .select('id, custom_html')
      .eq('id', calc.id)
      .single();

    if (fetchError) {
      console.error(`  ❌ Error fetching ${calc.slug}:`, fetchError.message);
      continue;
    }

    // Skip if custom_html is already populated (not a placeholder)
    if (data.custom_html && !data.custom_html.includes('<!-- custom_html will be migrated')) {
      console.log(`  ⏭️  ${calc.slug} already has custom_html, skipping`);
      continue;
    }

    console.log(`  ⚠️  ${calc.slug} needs custom_html migration`);
    console.log(`     Please run the full SQL migration in Supabase SQL Editor`);
    console.log(`     or update this script with the actual custom_html content`);
  }

  console.log('\n📝 To migrate custom_html fields:');
  console.log('   1. Open Supabase SQL Editor');
  console.log('   2. Run the UPDATE statements from the MySQL dump');
  console.log('   3. Or use the supabase-migration.sql file');
}

async function main() {
  console.log('🚀 Custom HTML Migration Script');
  console.log('================================\n');

  try {
    const { error: testError } = await supabase.from('calculations').select('id').limit(1);
    if (testError) {
      console.error('❌ Supabase connection failed:', testError.message);
      process.exit(1);
    }
    console.log('✅ Supabase connection successful\n');

    await migrateCustomHtml();

    console.log('\n================================');
    console.log('✅ Script completed');
    console.log('================================');
  } catch (error) {
    console.error('\n❌ Migration failed:', error);
    process.exit(1);
  }
}

main();
