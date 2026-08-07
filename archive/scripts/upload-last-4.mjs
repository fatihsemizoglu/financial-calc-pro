import { createClient } from '@supabase/supabase-js';
import fs from 'fs';

const SUPA_URL = 'https://dkhbhrxpkfztkamyiddr.supabase.co';
const SUPA_KEY =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImRraGJocnhwa2Z6dGthbXlpZGRyIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2NjU1MTY3NiwiZXhwIjoyMDgyMTI3Njc2fQ.Zl3uSwURoqV-hjFjVeLIP4JnFPsnFVlF0_ztNKI6ZZE';
const sb = createClient(SUPA_URL, SUPA_KEY, {
  auth: { autoRefreshToken: false, persistSession: false },
});

const pages = [
  {
    file: 'sigara-icme-maliyeti-hesaplama.html',
    slugs: ['sigara-icme-maliyeti-hesaplama', 'sigara-hesaplama', 'sigara'],
  },
  {
    file: 'yakit-maliyet-karsilastirma-hesaplama.html',
    slugs: [
      'yakit-maliyet-karsilastirma-hesaplama',
      'yakit-karsilastirma-hesaplama',
      'yakit-karsilastirma',
    ],
  },
  { file: 'is-gunu-hesaplama.html', slugs: ['is-gunu-hesaplama'] },
  {
    file: 'akaryakit-istasyonu-karzarar-tablosu.html',
    slugs: ['akaryakit-istasyonu-karzarar-tablosu', 'akaryakit-karzarar-hesaplama', 'akaryakit'],
  },
];

async function main() {
  for (const page of pages) {
    if (!fs.existsSync(page.file)) {
      console.log('❌ File not found:', page.file);
      continue;
    }
    const html = fs.readFileSync(page.file, 'utf8');
    let pushed = false;

    for (const slug of page.slugs) {
      const { data, error } = await sb
        .from('calculations')
        .select('id, title')
        .eq('slug', slug)
        .maybeSingle();

      if (error) {
        console.log(`  ⚠️  Query error for slug "${slug}":`, error.message);
        continue;
      }
      if (!data) {
        console.log(`  ⚠️  No record found for slug "${slug}"`);
        continue;
      }

      const { error: updateError } = await sb
        .from('calculations')
        .update({ custom_html: html, updated_at: new Date().toISOString() })
        .eq('id', data.id);

      if (updateError) {
        console.log(`  ❌ Update error for "${slug}" (${data.id}):`, updateError.message);
      } else {
        console.log(`  ✅ Pushed "${page.file}" → "${slug}" (${data.title}, id: ${data.id})`);
        pushed = true;
      }
    }

    if (!pushed) {
      console.log(`  ❌ Could not push "${page.file}" - no matching slug found in DB`);
    }
  }
  console.log('\n🏁 Done.');
}

main().catch(console.error);
