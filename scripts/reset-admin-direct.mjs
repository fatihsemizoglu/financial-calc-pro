/**
 * Reset Admin Password - Direct Supabase Connection
 * Usage: npx tsx scripts/reset-admin-direct.mjs [new_password] [username]
 */

import { createClient } from '@supabase/supabase-js';
import { hashPassword } from '../server/lib/auth.js';
import { randomUUID } from 'crypto';
import dotenv from 'dotenv';

// Load .env.local ONLY (takes priority)
dotenv.config({ path: '.env.local' });

const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY;

console.log('🔧 Admin Password Reset Script\n');
console.log('Supabase URL:', SUPABASE_URL);
console.log('Using service role key:', !!process.env.SUPABASE_SERVICE_ROLE_KEY);
console.log('');

if (!SUPABASE_URL || !SUPABASE_KEY) {
  console.error('❌ Missing Supabase credentials!');
  console.error('Ensure SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are set in .env.local');
  process.exit(1);
}

const newPassword = process.argv[2] || 'FinancialCalc2026!';
const username = process.argv[3] || 'admin';

const sb = createClient(SUPABASE_URL, SUPABASE_KEY);

async function resetAdminPassword() {
  // Hash the password
  const { salt, hash } = hashPassword(newPassword);
  
  console.log('✅ Password hashed successfully');
  console.log('');
  
  // Check if admin user exists
  const { data: existingUsers, error: queryError } = await sb
    .from('users')
    .select('*')
    .eq('username', username);
  
  if (queryError) {
    console.error('❌ Database query error:', queryError);
    process.exit(1);
  }
  
  if (existingUsers && existingUsers.length > 0) {
    // Update existing user
    const userId = existingUsers[0].id;
    
    console.log('📝 Found existing admin user:', userId);
    
    const { error: updateError } = await sb
      .from('users')
      .update({
        salt: salt,
        password_hash: hash,
        role: 'admin',
        is_active: true,
        updated_at: new Date().toISOString(),
      })
      .eq('id', userId);
    
    if (updateError) {
      console.error('❌ Failed to update admin user:', updateError);
      process.exit(1);
    }
    
    console.log('✅ Admin user UPDATED successfully!');
  } else {
    // Create new admin user
    const userId = randomUUID();
    
    console.log('📝 Creating new admin user...');
    
    const { error: insertError } = await sb
      .from('users')
      .insert({
        id: userId,
        username: username,
        salt: salt,
        password_hash: hash,
        role: 'admin',
        is_active: true,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      });
    
    if (insertError) {
      console.error('❌ Failed to create admin user:', insertError);
      process.exit(1);
    }
    
    console.log('✅ Admin user CREATED successfully!');
    console.log('   User ID:', userId);
  }
  
  console.log('');
  console.log('🔐 Login credentials:');
  console.log('   Username:', username);
  console.log('   Password:', newPassword);
  console.log('');
  console.log('⚠️  Change this password after logging in!');
  console.log('');
  console.log('🌐 Login at: http://localhost:5173/admin/giris');
  
  process.exit(0);
}

resetAdminPassword().catch(err => {
  console.error('❌ Script error:', err);
  process.exit(1);
});
