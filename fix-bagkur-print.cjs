const { createClient } = require('@supabase/supabase-js');

const sb = createClient(
  'https://dkhbhrxpkfztkamyiddr.supabase.co',
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImRraGJocnhwa2Z6dGthbXlpZGRyIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2NjU1MTY3NiwiZXhwIjoyMDgyMTI3Njc2fQ.Zl3uSwURoqV-hjFjVeLIP4JnFPsnFVlF0_ztNKI6ZZE',
  { auth: { autoRefreshToken: false, persistSession: false } },
);

(async () => {
  const slug = '2026-bag-kur-primi-hesaplama-robotu';
  const r = await sb.from('calculations').select('custom_html').eq('slug', slug).single();
  let h = r.data.custom_html;

  // 1. Fix hazineCheck change handler: remove the wrong `var r = parent.postMessage(...)` from it
  // Find the exact pattern
  const bad =
    "document.getElementById('hazineCheck').addEventListener('change', function() {\n  var r = parent.postMessage({ type: 'print' }, '*');;;\n</script>";
  const good =
    "document.getElementById('hazineCheck').addEventListener('change', function() {\n  hesapla();\n});\n</script>";
  const bad2 =
    "document.getElementById('hazineCheck').addEventListener('change', function() {\n  var r = parent.postMessage({ type: 'print' }, '*');;;\n</script>";

  // Try exact match
  let idx = h.indexOf(bad2);
  if (idx > -1) {
    console.log('Found bad2 pattern at ' + idx);
    h = h.replace(bad2, good);
  } else {
    // Try flexible search
    const hcIdx = h.indexOf('hazineCheck');
    // Find the addEventListener line
    const addLine = h.indexOf("addEventListener('change', function()", hcIdx);
    if (addLine > -1) {
      console.log('Found addEventListener at ' + addLine);
      // Find the parent.postMessage in this handler
      const pmLine = h.indexOf('parent.postMessage', addLine);
      if (pmLine > -1 && pmLine - addLine < 200) {
        // Find the </script> after pmLine
        const scriptEnd = h.indexOf('</script>', pmLine);
        console.log('parent.postMessage at ' + pmLine + ', scriptEnd at ' + scriptEnd);
        // Replace from addEventListener( to </script> with proper handler
        const addLineContent = h.substring(addLine, scriptEnd);
        console.log('Current content: ' + addLineContent.substring(0, 100));
        const replacement = "addEventListener('change', function() {\n  hesapla();\n});\n</script>";
        h = h.replace(addLineContent, replacement);
      }
    }
  }

  // 2. Add printBtn click handler at the end of the script
  const scriptEnd = h.lastIndexOf('</script>');
  if (scriptEnd > -1) {
    // Check if printBtn click handler already exists
    if (h.indexOf("document.getElementById('printBtn').addEventListener") === -1) {
      const handler =
        "\ndocument.getElementById('printBtn').addEventListener('click', function() { parent.postMessage({ type: 'print' }, '*'); });\n";
      h = h.substring(0, scriptEnd) + handler + h.substring(scriptEnd);
      console.log('Added printBtn click handler');
    } else {
      console.log('printBtn handler already exists');
    }
  }

  await sb.from('calculations').update({ custom_html: h }).eq('slug', slug);
  console.log(slug + ': fixed');
})();
