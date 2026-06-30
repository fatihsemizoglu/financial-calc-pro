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
  try {
    var css = Array.from(document.querySelectorAll('style')).map(function(s) { return s.textContent; }).join('');
    var results = document.getElementById('results-section').cloneNode(true);
    Array.from(results.querySelectorAll('.no-print')).forEach(function(el) { el.remove(); });
    var infos = Array.from(document.querySelectorAll('.info-box')).map(function(el) { return el.outerHTML; }).join('');
    var title = document.title || 'Rapor';
    var html = '<!DOCTYPE html><html><head><meta charset=\"UTF-8\"><title>' + title + '</title><style>body{font-family:Inter,sans-serif;padding:24px;color:#0f172a;background:#fff}@media print{body{background:#fff!important;-webkit-print-color-adjust:exact;print-color-adjust:exact}}</style><style>' + css + '</style></head><body><div style=\"max-width:780px;margin:0 auto\">' + results.innerHTML + infos + '</div></body></html>';
    var w = window.open('', '_blank');
    w.document.write(html);
    w.document.close();
    w.focus();
    setTimeout(function() { w.print(); }, 300);
  } catch(e) { alert('Yazdirma baslatilamadi: ' + e.message); }
});`;

  for (const slug of slugs) {
    const r = await sb.from('calculations').select('custom_html').eq('slug', slug).single();
    let h = r.data.custom_html;

    const marker = "document.getElementById('printBtn')";
    const idx = h.indexOf(marker);
    if (idx === -1) {
      console.log(slug + ': no printBtn');
      continue;
    }

    let parens = 0;
    let i = idx + marker.length;
    while (i < h.length && h[i] !== '(') i++;
    if (i >= h.length) {
      console.log(slug + ': no paren');
      continue;
    }
    parens = 1;
    i++;
    while (parens > 0 && i < h.length) {
      if (h[i] === '(') parens++;
      else if (h[i] === ')') parens--;
      i++;
    }

    const before = h.substring(0, idx);
    const after = h.substring(i);
    h = before + newHandler + after;

    await sb.from('calculations').update({ custom_html: h }).eq('slug', slug);
    console.log(slug + ': updated');
  }
})();
