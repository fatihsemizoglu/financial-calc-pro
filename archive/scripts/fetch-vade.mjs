import 'dotenv/config';
const url = process.env.SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY;
const r = await fetch(`${url}/rest/v1/calculations?slug=eq.vade-hesaplama&select=id,slug,title,customHtml`, {
  headers: { apikey: key, Authorization: `Bearer ${key}` },
});
const j = await r.json();
console.log('rows:', Array.isArray(j) ? j.length : 'not-array', j.length > 0 ? 'first slug:' + j[0].slug : '');
import('fs').then(fs => {
  fs.writeFileSync('vade-raw.json', JSON.stringify(j, null, 2));
});
