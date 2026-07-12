/**
 * Insert remaining data into newly created tables
 */

import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  'https://dkhbhrxpkfztkamyiddr.supabase.co',
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImRraGJocnhwa2Z6dGthbXlpZGRyIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2NjU1MTY3NiwiZXhwIjoyMDgyMTI3Njc2fQ.Zl3uSwURoqV-hjFjVeLIP4JnFPsnFVlF0_ztNKI6ZZE',
  { auth: { autoRefreshToken: false, persistSession: false } },
);

async function main() {
  console.log('📧 Inserting newsletter data...');
  const newsletter = [
    {
      id: '59998c63-1017-41d8-8ae4-a7f066b25e2d',
      email: 'test@example.com',
      subscribed_at: '2026-02-18T18:22:51',
      active: true,
    },
    {
      id: '6d958fd3-0598-4988-8834-14db89f49451',
      email: 'test2@example.com',
      subscribed_at: '2026-02-18T18:28:13',
      active: true,
    },
    {
      id: '9ebd4e85-3426-400a-8fea-4f17d927cefe',
      email: 'yenitest@example.com',
      subscribed_at: '2026-02-18T18:41:58',
      active: true,
    },
  ];

  for (const sub of newsletter) {
    const { error } = await supabase.from('newsletter').upsert(sub, { onConflict: 'email' });
    if (error) console.error(`  ❌ ${sub.email}: ${error.message.substring(0, 100)}`);
    else console.log(`  ✅ ${sub.email}`);
  }

  console.log('\n🔗 Inserting related articles...');
  const articles = [
    {
      id: '5e6709f4-0b9e-44e2-a7f9-23b70858b9e1',
      calculator_id: '2c1e24b5-e6e7-41bf-808a-84af906753ae',
      blog_post_id: '1a09bcee-fb12-4f66-9073-1732156bb0f8',
      sort_order: 0,
      created_at: '2026-02-25T12:38:45',
      updated_at: '2026-02-25T12:38:45',
    },
    {
      id: 'a4002488-246e-42fd-915f-3160ae28a795',
      calculator_id: '2c1e24b5-e6e7-41bf-808a-84af906753ae',
      blog_post_id: '3233d8c5-7414-4622-88ff-75136af9edfd',
      sort_order: 1,
      created_at: '2026-02-25T12:38:45',
      updated_at: '2026-02-25T12:38:45',
    },
  ];

  for (const article of articles) {
    const { error } = await supabase
      .from('calculator_related_articles')
      .upsert(article, { onConflict: 'id' });
    if (error) console.error(`  ❌ ${error.message.substring(0, 100)}`);
    else console.log(`  ✅ ${article.calculator_id} → ${article.blog_post_id}`);
  }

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
  console.log('\n✅ Done!');
}

main().catch(console.error);
