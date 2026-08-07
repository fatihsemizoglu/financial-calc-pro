import fs from 'fs';
import fetch from 'node-fetch';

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

const res = await fetch(
  SUPABASE_URL + '/rest/v1/calculations?select=custom_html&slug=eq.gelismis-yakit-hesaplayici',
  {
    headers: { apikey: SERVICE_KEY, Authorization: 'Bearer ' + SERVICE_KEY },
  },
);
const data = await res.json();
const html = data[0].custom_html;
const htmlLines = html.split('\n');

let mode1Inputs = 0,
  mode2Inputs = 0,
  mode3Inputs = 0;
for (const line of htmlLines) {
  if (line.includes('id=\"mode1-')) mode1Inputs++;
  if (line.includes('id=\"mode2-')) mode2Inputs++;
  if (line.includes('id=\"mode3-')) mode3Inputs++;
}
console.log('Mode 1 inputs:', mode1Inputs);
console.log('Mode 2 inputs:', mode2Inputs);
console.log('Mode 3 inputs:', mode3Inputs);
console.log('Has parseTurkishNumber:', html.includes('parseTurkishNumber'));
console.log('Has value=:', html.includes('value='));
console.log('Has section id=\"mode2\":', html.includes('section id=\"mode2\"'));
console.log('Has section id=\"mode3\":', html.includes('section id=\"mode3\"'));
console.log('Has calculateMode1:', html.includes('calculateMode1'));
console.log('Has resetMode1:', html.includes('resetMode1'));
