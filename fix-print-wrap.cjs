const { createClient } = require('@supabase/supabase-js');

const sb = createClient(
  'https://dkhbhrxpkfztkamyiddr.supabase.co',
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImRraGJocnhwa2Z6dGthbXlpZGRyIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2NjU1MTY3NiwiZXhwIjoyMDgyMTI3Njc2fQ.Zl3uSwURoqV-hjFjVeLIP4JnFPsnFVlF0_ztNKI6ZZE',
  { auth: { autoRefreshToken: false, persistSession: false } },
);

const WRAPPED = `document.getElementById('printBtn').addEventListener('click', function() { parent.postMessage({ type: 'print' }, '*'); });`;

async function main() {
  const slugs = [
    'issizlik-maasi-hesaplama',
    '7194-sayili-kanun-akaryakit-gider-hesaplama-araci',
    'altman-z-score-hesaplama-araci',
    '2026-bag-kur-primi-hesaplama-robotu',
    'yillik-izin-hesaplama',
  ];

  for (const slug of slugs) {
    const r = await sb.from('calculations').select('custom_html').eq('slug', slug).single();
    let h = r.data.custom_html;

    // Find bare parent.postMessage and wrap it
    const bare = `parent.postMessage({ type: 'print' }, '*')`;
    const idx = h.indexOf(bare);
    if (idx === -1) {
      console.log(slug + ': not found');
      continue;
    }

    // Find the full statement: parent.postMessage(...);
    let end = idx + bare.length;
    // Skip spaces and find ;
    while (end < h.length && h[end] !== ';') end++;
    if (end < h.length) end++; // include ;

    // Check if it's already wrapped (has addEventListener before it nearby)
    const beforeText = h.substring(Math.max(0, idx - 60), idx);
    if (beforeText.indexOf('addEventListener') > -1) {
      console.log(slug + ': already wrapped, skipping');
      continue;
    }

    const before = h.substring(0, idx);
    const after = h.substring(end);
    h = before + WRAPPED + after;

    await sb.from('calculations').update({ custom_html: h }).eq('slug', slug);
    console.log(slug + ': wrapped in click listener');
  }
}

main();
