/**
 * Check Supabase state and fix migration issues
 */

import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.SUPABASE_URL || '',
  process.env.SUPABASE_SERVICE_KEY || '',
  { auth: { autoRefreshToken: false, persistSession: false } },
);

async function checkTables() {
  console.log('🔍 Checking Supabase state...\n');

  // Check categories
  const { data: cats } = await supabase.from('categories').select('id, slug, name');
  console.log('📂 Categories:', cats?.length || 0, 'rows');
  if (cats) cats.forEach((c) => console.log(`   ${c.id} -> ${c.slug} (${c.name})`));

  // Check blog_posts
  const { data: posts } = await supabase.from('blog_posts').select('id, title, slug');
  console.log('\n📝 Blog Posts:', posts?.length || 0, 'rows');
  if (posts) posts.forEach((p) => console.log(`   ${p.id} -> ${p.slug}`));

  // Check calculations
  const { data: calcs } = await supabase.from('calculations').select('id, title, slug');
  console.log('\n🧮 Calculations:', calcs?.length || 0, 'rows');
  if (calcs) calcs.forEach((c) => console.log(`   ${c.id} -> ${c.slug}`));

  // Check site_settings
  const { data: settings } = await supabase.from('site_settings').select('id, site_name');
  console.log('\n⚙️ Site Settings:', settings?.length || 0, 'rows');

  // Check newsletter table
  const { error: nlErr } = await supabase.from('newsletter').select('id').limit(1);
  console.log('\n📧 Newsletter table:', nlErr ? 'DOES NOT EXIST' : 'EXISTS');

  // Check related articles table
  const { error: raErr } = await supabase.from('calculator_related_articles').select('id').limit(1);
  console.log('🔗 Related Articles table:', raErr ? 'DOES NOT EXIST' : 'EXISTS');
}

checkTables().catch(console.error);
