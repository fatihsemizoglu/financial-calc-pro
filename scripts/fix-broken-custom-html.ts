/**
 * Fix corrupted customHtml records:
 * - sigara-maliyeti-hesaplama: contains an <iframe src="/calculators/..."> reference
 *   instead of the actual calculator HTML (causes infinite nested-iframe loop).
 * - fazla-mesai-hesaplama: customHtml is empty.
 * Replaces content from archive HTML files.
 *
 * Usage: npx tsx scripts/fix-broken-custom-html.ts
 */
import { createClient } from '@supabase/supabase-js';
import { readFileSync } from 'fs';
import dotenv from 'dotenv';

dotenv.config({ path: '.env.local' });

const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
  console.error('Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY');
  process.exit(1);
}

const sb = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
  auth: { autoRefreshToken: false, persistSession: false },
});

interface FixEntry {
  slug: string;
  file: string;
}

const FIXES: FixEntry[] = [
  {
    slug: 'sigara-maliyeti-hesaplama',
    file: 'archive/sigara-icme-maliyeti-hesaplama.html',
  },
  {
    slug: 'fazla-mesai-hesaplama',
    file: 'archive/fazla-mesai-hesaplama.html',
  },
];

async function main() {
  for (const fix of FIXES) {
    const html = readFileSync(fix.file, 'utf8');
    console.log(`[${fix.slug}] replacement HTML: ${html.length} chars`);

    const { data: existing, error: fetchErr } = await sb
      .from('calculations')
      .select('id, slug, custom_html')
      .eq('slug', fix.slug)
      .single();

    if (fetchErr || !existing) {
      console.error(`[${fix.slug}] not found in DB:`, fetchErr?.message);
      continue;
    }

    const currentLen = (existing.custom_html as string | null)?.length ?? 0;
    console.log(`[${fix.slug}] current DB length: ${currentLen}`);

    const { error: updateErr } = await sb
      .from('calculations')
      .update({ custom_html: html })
      .eq('id', existing.id as string);

    if (updateErr) {
      console.error(`[${fix.slug}] update failed:`, updateErr.message);
    } else {
      console.log(`[${fix.slug}] UPDATED OK (${currentLen} -> ${html.length} chars)`);
    }
  }

  // Report empty custom_html calculators (no automatic fix — flag only)
  const { data: empties } = await sb
    .from('calculations')
    .select('slug')
    .eq('calculation_type', 'custom_html')
    .or('custom_html.is.null,custom_html.eq.');

  if (empties && empties.length > 0) {
    console.warn('\nWARNING — empty custom_html records need manual fixes:');
    for (const e of empties) console.warn(' -', e.slug);
  }
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
