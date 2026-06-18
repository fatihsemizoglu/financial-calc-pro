import { createClient } from '@supabase/supabase-js';
import bcrypt from 'bcrypt';
import crypto from 'crypto';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, '.env') });

const SUPABASE_URL = process.env.SUPABASE_URL;
const PEPPER = process.env.PASSWORD_PEPPER || '';
const BCRYPT_ROUNDS = 12;

const SUPABASE_SERVICE_ROLE_KEY =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImRraGJocnhwa2Z6dGthbXlpZGRyIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2NjU1MTY3NiwiZXhwIjoyMDgyMTI3Njc2fQ.Zl3uSwURoqV-hjFjVeLIP4JnFPsnFVlF0_ztNKI6ZZE';

if (!SUPABASE_URL) {
  console.error('❌ SUPABASE_URL missing in .env');
  process.exit(1);
}

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
  auth: { autoRefreshToken: false, persistSession: false },
});

const USERNAME = process.argv[2] || 'admin';
const RAW_PASSWORD = crypto.randomBytes(9).toString('base64url');

async function main() {
  console.log('🔗 Connecting to Supabase...');
  const { data: existing, error: lookupErr } = await supabase
    .from('users')
    .select('id, username')
    .eq('username', USERNAME)
    .maybeSingle();

  if (lookupErr) {
    console.error('❌ Lookup error:', lookupErr.message);
    process.exit(1);
  }

  if (existing) {
    console.log(`⚠️  User "${USERNAME}" already exists (id: ${existing.id}). Updating password + role...`);
  }

  console.log('🔐 Hashing password with bcrypt + PASSWORD_PEPPER...');
  const combined = RAW_PASSWORD + PEPPER;
  const salt = await bcrypt.genSalt(BCRYPT_ROUNDS);
  const passwordHash = await bcrypt.hash(combined, salt);

  if (existing) {
    const { error: updateErr } = await supabase
      .from('users')
      .update({ password_hash: passwordHash, salt, password: '', role: 'admin', is_active: true })
      .eq('id', existing.id);
    if (updateErr) {
      console.error('❌ Update error:', updateErr.message);
      process.exit(1);
    }
    console.log('✅ Password + role updated to admin.');
  } else {
    const newId = crypto.randomUUID();
    const { error: insertErr } = await supabase.from('users').insert({
      id: newId,
      username: USERNAME,
      password: '',
      salt,
      password_hash: passwordHash,
      role: 'admin',
      is_active: true,
      email_verified: true,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    });
    if (insertErr) {
      console.error('❌ Insert error:', insertErr.message);
      process.exit(1);
    }
    console.log('✅ Admin user created.');
  }

  const { data: verify, error: verifyErr } = await supabase
    .from('users')
    .select('id, username, role, is_active')
    .eq('username', USERNAME)
    .single();
  if (verifyErr) {
    console.error('⚠️  Verify error:', verifyErr.message);
  } else {
    console.log('🔍 Verified user:', JSON.stringify(verify, null, 2));
  }

  console.log('\n==============================');
  console.log('🔐 YENİ ADMİN GİRİŞ BİLGİLERİ');
  console.log('==============================');
  console.log(`Kullanıcı adı : ${USERNAME}`);
  console.log(`Şifre          : ${RAW_PASSWORD}`);
  console.log('==============================');
  console.log('⚠️  Şifreyi güvenli bir yere kaydedin.');
}

main().catch((e) => {
  console.error('💥 Fatal:', e);
  process.exit(1);
});
