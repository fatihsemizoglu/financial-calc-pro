import fs from 'fs';
import fetch from 'node-fetch';

let html = fs.readFileSync('yakit-karsilastirma.html', 'utf8');

const placeholders = {
  benzinFiyat: '51,20',
  dizelFiyat: '51,20',
  evAcFiyat: '3,50',
  istasyonAcFiyat: '5,50',
  istasyonDcFiyat: '9,50',
  istasyonHpcFiyat: '14,50',
  evAcKayip: '10',
  istasyonAcKayip: '10',
  istasyonDcKayip: '5',
  istasyonHpcKayip: '5',
  mesafe: '100',
  benzinTuketim: '7,0',
  dizelTuketim: '5,5',
  elektrikTuketim: '18,0',
  benzinServis: '0',
  dizelServis: '0',
  elektrikServis: '0',
};

for (const [id, placeholder] of Object.entries(placeholders)) {
  const pattern = `id="${id}"`;
  const replacement = `id="${id}" placeholder="${placeholder}"`;
  // Only replace if placeholder not already present
  if (html.includes(pattern) && !html.includes(`id="${id}" placeholder`)) {
    html = html.replaceAll(pattern, replacement);
    console.log(`Added placeholder to ${id}: ${placeholder}`);
  } else {
    console.log(`Skipped ${id} (already has or not found)`);
  }
}

fs.writeFileSync('yakit-karsilastirma.html', html);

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
console.log('Deploy Status:', resp.status);
