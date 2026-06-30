const { createClient } = require('@supabase/supabase-js');

const sb = createClient(
  'https://dkhbhrxpkfztkamyiddr.supabase.co',
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImRraGJocnhwa2Z6dGthbXlpZGRyIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2NjU1MTY3NiwiZXhwIjoyMDgyMTI3Njc2fQ.Zl3uSwURoqV-hjFjVeLIP4JnFPsnFVlF0_ztNKI6ZZE',
  { auth: { autoRefreshToken: false, persistSession: false } },
);

(async () => {
  const slugs = [
    'issizlik-maasi-hesaplama',
    '7194-sayili-kanun-akaryakit-gider-hesaplama-araci',
    'altman-z-score-hesaplama-araci',
    '2026-bag-kur-primi-hesaplama-robotu',
    'yillik-izin-hesaplama',
  ];

  const newHandler = `document.getElementById('printBtn').addEventListener('click', function() {
  try { window.focus(); setTimeout(function() { window.print(); }, 100); }
  catch(e) { alert('Yazdırma başlatılamadı: ' + e.message); }
});`;

  for (const slug of slugs) {
    const r = await sb.from('calculations').select('custom_html').eq('slug', slug).single();
    let h = r.data.custom_html;

    // Find the printBtn addEventListener line
    const marker = "document.getElementById('printBtn')";
    const idx = h.indexOf(marker);
    if (idx === -1) {
      console.log(slug + ': no printBtn handler');
      continue;
    }

    // Find the full statement: from marker to the closing });
    // Count parens to find matching closing
    let parens = 0;
    let i = idx + marker.length;
    // Skip past .addEventListener('click', function() {
    // We find the first ( after marker
    while (i < h.length && h[i] !== '(') i++;
    parens = 1;
    i++;
    while (parens > 0 && i < h.length) {
      if (h[i] === '(') parens++;
      else if (h[i] === ')') parens--;
      i++;
    }
    // i is now past the closing ) of addEventListener(...)
    // The handler ends with ); - i is at the char after )
    // So the full old statement is from idx to i

    const before = h.substring(0, idx);
    const after = h.substring(i);
    h = before + newHandler + after;

    await sb.from('calculations').update({ custom_html: h }).eq('slug', slug);
    console.log(slug + ': print handler replaced');
  }
})();
