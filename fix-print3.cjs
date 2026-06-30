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

  const newHandler = "parent.postMessage({ type: 'print' }, '*');";

  for (const slug of slugs) {
    const r = await sb.from('calculations').select('custom_html').eq('slug', slug).single();
    let h = r.data.custom_html;

    const marker = "document.getElementById('printBtn').addEventListener('click', function() {";
    const idx = h.indexOf(marker);
    if (idx === -1) {
      console.log(slug + ': marker not found, trying shorter form');
      const m2 = "document.getElementById('printBtn')";
      const idx2 = h.indexOf(m2);
      if (idx2 === -1) {
        console.log(slug + ': no printBtn handler at all');
        continue;
      }
      // Find the addEventListener call
      const afterMarker = h.substring(idx2);
      const addIdx = afterMarker.indexOf('.addEventListener(');
      if (addIdx === -1) {
        console.log(slug + ': no addEventListener');
        continue;
      }
      // Find the matching closing for the whole statement
      let i = idx2 + addIdx + '.addEventListener('.length;
      let parens = 1;
      while (parens > 0 && i < h.length) {
        if (h[i] === '(') parens++;
        else if (h[i] === ')') parens--;
        i++;
      }
      // i is past the closing ). The statement likely ends with );
      // Let's find the };
      let braces = 0;
      let foundOpen = false;
      while (i < h.length) {
        if (h[i] === '{' && !foundOpen) {
          braces++;
          foundOpen = true;
        } else if (h[i] === '{') braces++;
        else if (h[i] === '}') braces--;
        i++;
        if (foundOpen && braces === 0) break;
      }
      const before = h.substring(0, idx2);
      const after = h.substring(i);
      h = before + newHandler + after;
      await sb.from('calculations').update({ custom_html: h }).eq('slug', slug);
      console.log(slug + ': updated (alt path)');
      continue;
    }

    // Count braces to find the end of the handler
    let braces = 0;
    let i = idx + marker.length;
    while (i < h.length) {
      if (h[i] === '{') braces++;
      else if (h[i] === '}') braces--;
      i++;
      if (braces === 0) break;
    }

    const before = h.substring(0, idx);
    const after = h.substring(i);
    h = before + newHandler + after;

    await sb.from('calculations').update({ custom_html: h }).eq('slug', slug);
    console.log(slug + ': updated');
  }
})();
