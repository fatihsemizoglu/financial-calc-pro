const { createClient } = require('@supabase/supabase-js');

const sb = createClient(
  'https://dkhbhrxpkfztkamyiddr.supabase.co',
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImRraGJocnhwa2Z6dGthbXlpZGRyIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2NjU1MTY3NiwiZXhwIjoyMDgyMTI3Njc2fQ.Zl3uSwURoqV-hjFjVeLIP4JnFPsnFVlF0_ztNKI6ZZE',
  { auth: { autoRefreshToken: false, persistSession: false } },
);

const REPLACEMENT = "parent.postMessage({ type: 'print' }, '*');";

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

    // Pattern 1: Old handler still intact (document.getElementById('printBtn')...)
    const oldStart = "document.getElementById('printBtn').addEventListener('click', function() {";
    const tryCatchEnd = "} catch(e) { alert('Yazdirma baslatilamadi: ' + e.message); }";

    const startIdx = h.indexOf(oldStart);
    const endMarkerIdx = h.indexOf(tryCatchEnd);
    const closeIdx = h.indexOf('});', endMarkerIdx > -1 ? endMarkerIdx : 0);

    if (startIdx > -1 && endMarkerIdx > -1 && closeIdx > -1) {
      // Replace the full handler
      const before = h.substring(0, startIdx);
      const after = h.substring(closeIdx + 3); // past });
      h = before + REPLACEMENT + after;
      await sb.from('calculations').update({ custom_html: h }).eq('slug', slug);
      console.log(slug + ': replaced full handler');
      continue;
    }

    // Pattern 2: parent.postMessage already prepended to old handler (broken state)
    const pmCode = "parent.postMessage({ type: 'print' }, '*');";
    const pmIdx = h.indexOf(pmCode);
    if (pmIdx > -1 && endMarkerIdx > -1 && closeIdx > -1) {
      // Remove from after pmCode to closeIdx
      const pmEnd = pmIdx + pmCode.length;
      if (closeIdx > pmEnd) {
        const before = h.substring(0, pmEnd);
        const after = h.substring(closeIdx + 3);
        h = before + after;
        await sb.from('calculations').update({ custom_html: h }).eq('slug', slug);
        console.log(slug + ': cleaned up prepended handler');
        continue;
      }
    }

    // Pattern 3: tryCatchEnd exists without oldStart or pmCode (might be part of a different structure)
    if (endMarkerIdx > -1 && closeIdx > -1) {
      // Find what comes before tryCatchEnd to determine context
      const beforeContext = h.substring(Math.max(0, endMarkerIdx - 100), endMarkerIdx);
      console.log(
        slug +
          ': found tryCatch but no handler start. Context: ...' +
          beforeContext.substring(beforeContext.length - 80),
      );

      // Try to find any addEventListener before it
      const addIdx = h.lastIndexOf('addEventListener(', endMarkerIdx);
      if (addIdx > -1) {
        // Find the start of the statement
        const stmtStart = h.lastIndexOf('document.getElementById', endMarkerIdx);
        if (stmtStart > -1 && stmtStart < endMarkerIdx) {
          const before = h.substring(0, stmtStart);
          const after = h.substring(closeIdx + 3);
          h = before + REPLACEMENT + after;
          await sb.from('calculations').update({ custom_html: h }).eq('slug', slug);
          console.log(slug + ': replaced via context search');
          continue;
        }
      }
    }

    console.log(slug + ': no handler found to fix');
  }
}

main();
