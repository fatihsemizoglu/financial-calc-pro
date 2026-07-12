/**
 * Create missing tables and insert remaining data
 */

import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  'https://dkhbhrxpkfztkamyiddr.supabase.co',
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImRraGJocnhwa2Z6dGthbXlpZGRyIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2NjU1MTY3NiwiZXhwIjoyMDgyMTI3Njc2fQ.Zl3uSwURoqV-hjFjVeLIP4JnFPsnFVlF0_ztNKI6ZZE',
  { auth: { autoRefreshToken: false, persistSession: false } },
);

async function main() {
  console.log('🔧 Creating missing tables...\n');

  // Create newsletter table
  console.log('📧 Creating newsletter table...');
  const { error: nlError } = await supabase.rpc('exec_sql', {
    sql: `
      CREATE TABLE IF NOT EXISTS newsletter (
        id VARCHAR(36) PRIMARY KEY,
        email VARCHAR(255) NOT NULL UNIQUE,
        subscribed_at TIMESTAMPTZ DEFAULT now(),
        active BOOLEAN DEFAULT true
      );
    `,
  });

  if (nlError) {
    console.log('  ⚠️ RPC not available, trying direct insert...');
    // Table might not exist, let's try to insert and see what happens
  }

  // Create calculator_related_articles table
  console.log('🔗 Creating calculator_related_articles table...');
  const { error: raError } = await supabase.rpc('exec_sql', {
    sql: `
      CREATE TABLE IF NOT EXISTS calculator_related_articles (
        id VARCHAR(36) PRIMARY KEY,
        calculator_id VARCHAR(36) NOT NULL,
        blog_post_id VARCHAR(36) NOT NULL,
        sort_order INTEGER DEFAULT 0,
        created_at TIMESTAMPTZ DEFAULT now(),
        updated_at TIMESTAMPTZ DEFAULT now(),
        UNIQUE(calculator_id, blog_post_id)
      );
    `,
  });

  if (raError) {
    console.log('  ⚠️ RPC not available for table creation');
    console.log('  ℹ️ Please run the following SQL in Supabase SQL Editor:');
    console.log('');
    console.log('  CREATE TABLE IF NOT EXISTS newsletter (');
    console.log('    id VARCHAR(36) PRIMARY KEY,');
    console.log('    email VARCHAR(255) NOT NULL UNIQUE,');
    console.log('    subscribed_at TIMESTAMPTZ DEFAULT now(),');
    console.log('    active BOOLEAN DEFAULT true');
    console.log('  );');
    console.log('');
    console.log('  CREATE TABLE IF NOT EXISTS calculator_related_articles (');
    console.log('    id VARCHAR(36) PRIMARY KEY,');
    console.log('    calculator_id VARCHAR(36) NOT NULL,');
    console.log('    blog_post_id VARCHAR(36) NOT NULL,');
    console.log('    sort_order INTEGER DEFAULT 0,');
    console.log('    created_at TIMESTAMPTZ DEFAULT now(),');
    console.log('    updated_at TIMESTAMPTZ DEFAULT now(),');
    console.log('    UNIQUE(calculator_id, blog_post_id)');
    console.log('  );');
    console.log('');
    return;
  }

  // Try to insert newsletter data
  console.log('\n📧 Inserting newsletter data...');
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

  // Try to insert related articles
  console.log('\n🔗 Inserting related articles...');
  const articles = [
    {
      id: '5e6709f4-0b9e-44e2-a7f9-23b70858b9e1',
      calculator_id: '2c1e24b5-e6e7-41bf-808a-84af906753ae',
      blog_post_id: '1a09bcee-fb12-4f66-9073-1732156bb0f8',
      sort_order: 0,
    },
    {
      id: 'a4002488-246e-42fd-915f-3160ae28a795',
      calculator_id: '2c1e24b5-e6e7-41bf-808a-84af906753ae',
      blog_post_id: '3233d8c5-7414-4622-88ff-75136af9edfd',
      sort_order: 1,
    },
  ];

  for (const article of articles) {
    const { error } = await supabase
      .from('calculator_related_articles')
      .upsert(article, { onConflict: 'id' });
    if (error) console.error(`  ❌ ${error.message.substring(0, 100)}`);
    else console.log(`  ✅ ${article.calculator_id} → ${article.blog_post_id}`);
  }

  console.log('\n✅ Done!');
}

main().catch(console.error);
