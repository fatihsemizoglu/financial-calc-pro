import fs from 'fs';

const envContent = fs.readFileSync('.env.local', 'utf8');
const lines = envContent.split('\n');
const env = {};
for (const line of lines) {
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

const SUPABASE_URL = getEnv('SUPABASE_URL', 'https://dkhbhrxpkfztkamyiddr.supabase.co');
const SERVICE_KEY = getEnv('SUPABASE_SERVICE_ROLE_KEY') || getEnv('SUPABASE_ANON_KEY');
const CALC_ID = '60146cdd-9c7a-4e89-b00c-a12f03ab89c4';

const newHtml = fs.readFileSync('gelismis-yakit-hesaplayici.html', 'utf8');

async function main() {
  console.log('Updating gelismis-yakit-hesaplayici...');
  const resp = await fetch(`${SUPABASE_URL}/rest/v1/calculations?id=eq.${CALC_ID}`, {
    method: 'PATCH',
    headers: {
      apikey: SERVICE_KEY,
      Authorization: `Bearer ${SERVICE_KEY}`,
      'Content-Type': 'application/json',
      Prefer: 'return=minimal',
    },
    body: JSON.stringify({ custom_html: newHtml }),
  });

  console.log('Status:', resp.status);
  const text = await resp.text();
  console.log('Response:', text || '(empty)');
}

main().catch(console.error);
