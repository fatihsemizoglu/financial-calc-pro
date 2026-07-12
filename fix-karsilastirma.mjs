import fs from 'fs';
import fetch from 'node-fetch';

// Fix value attributes
let html = fs.readFileSync('yakit-karsilastirma.html', 'utf8');

// Remove all value="..." attributes while preserving everything else
html = html.replace(/ value="[^"]*"/g, '');

fs.writeFileSync('yakit-karsilastirma.html', html);

console.log('Fixed. Length:', html.length);
console.log('Remaining value=:', html.includes('value='));

// Deploy
const envContent = fs.readFileSync('.env.local', 'utf8');
const envLines = envContent.split('\n');
const env = {};
for (const line of envLines) {
  const idx = line.indexOf('=');
  if (idx > 0) {
    const key = line.slice(0, idx).trim();
    const val = line.slice(idx + 1).trim();
    env[key] = val;
  }
}
function getEnv(key, fallback) {
  const val = env[key] || fallback;
  return val.replace(/^["']|["']$/g, '');
}
const SUPABASE_URL = getEnv('SUPABASE_URL');
const SERVICE_KEY = getEnv('SUPABASE_SERVICE_ROLE_KEY') || getEnv('SUPABASE_ANON_KEY');
const CALC_ID = '2ef98057-97b7-48e2-b7b1-00011148d987';

const resp = await fetch(`${SUPABASE_URL}/rest/v1/calculations?id=eq.${CALC_ID}`, {
  method: 'PATCH',
  headers: {
    apikey: SERVICE_KEY,
    Authorization: `Bearer ${SERVICE_KEY}`,
    'Content-Type': 'application/json',
    Prefer: 'return=minimal',
  },
  body: JSON.stringify({ custom_html: html }),
});
console.log('Status:', resp.status);
