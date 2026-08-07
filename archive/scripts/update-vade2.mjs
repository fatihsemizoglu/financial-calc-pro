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

const CALC_ID = 'd61675af-155c-49f9-8eed-b9e173282e9d';

function getEnv(key, fallback) {
  const val = env[key] || fallback;
  return val.replace(/^["']|["']$/g, '');
}

const SUPABASE_URL = getEnv('SUPABASE_URL', 'https://dkhbhrxpkfztkamyiddr.supabase.co');
const SERVICE_KEY = getEnv('SUPABASE_SERVICE_ROLE_KEY') || getEnv('SUPABASE_ANON_KEY');

const newHtmlPath = './vade-new-html.txt';
if (!fs.existsSync(newHtmlPath)) {
  console.error('vade-new-html.txt not found!');
  process.exit(1);
}

const newHtml = fs.readFileSync(newHtmlPath, 'utf8');

async function main() {
  console.log('URL:', SUPABASE_URL);
  console.log('Key (first 20):', SERVICE_KEY?.slice(0, 20), '...');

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
