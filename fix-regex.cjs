const { createClient } = require('@supabase/supabase-js');

const sb = createClient(
  'https://dkhbhrxpkfztkamyiddr.supabase.co',
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImRraGJocnhwa2Z6dGthbXlpZGRyIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2NjU1MTY3NiwiZXhwIjoyMDgyMTI3Njc2fQ.Zl3uSwURoqV-hjFjVeLIP4JnFPsnFVlF0_ztNKI6ZZE',
  { auth: { autoRefreshToken: false, persistSession: false } },
);

(async () => {
  const slug = 'issizlik-maasi-hesaplama';
  const r = await sb.from('calculations').select('custom_html').eq('slug', slug).single();
  let h = r.data.custom_html;

  // Check how many occurrences of the broken regex exist
  const broken = "String(v).replace(/./g, '').replace(',', '.')";
  const fixed = "String(v).replace(/\\./g, '').replace(',', '.')";

  const beforeCount = h.split(broken).length - 1;
  console.log('Broken regex occurrences:', beforeCount);

  if (beforeCount === 0) {
    console.log('No broken regex found — already fixed or different format.');
    console.log('Searching for replace(/./g...');
    // Try to find any unescaped dot in replace regex
    const idx = h.indexOf('replace(/./');
    console.log('Found at index:', idx);
    if (idx > 0) console.log('Context:', h.substring(Math.max(0, idx - 20), idx + 40));
    return;
  }

  h = h.split(broken).join(fixed);

  const afterCount = h.split(broken).length - 1;
  console.log('After fix, broken regex count:', afterCount);

  const upd = await sb.from('calculations').update({ custom_html: h }).eq('slug', slug);
  if (upd.error) console.error('Update error:', upd.error);
  else console.log('Regex fix applied successfully');
})();
