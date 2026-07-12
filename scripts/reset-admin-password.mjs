/**
 * Reset Admin Password Script
 * Creates/updates admin user with a known password
 */

import { getSupabase } from '../server/database.js';
import { hashPassword } from '../server/lib/auth.js';
import { randomUUID } from 'crypto';

async function resetAdminPassword() {
  const newPassword = process.argv[2] || 'admin123';
  const username = process.argv[3] || 'admin';
  
  console.log('🔧 Admin Password Reset Script\n');
  console.log('Username:', username);
  console.log('New Password:', newPassword);
  console.log('');
  
  const sb = getSupabase();
  
  // Hash the password
  const { salt, hash } = hashPassword(newPassword);
  
  console.log('✅ Password hashed:');
  console.log('  Salt (first 20 chars):', salt.substring(0, 20) + '...');
  console.log('  Hash (first 20 chars):', hash.substring(0, 20) + '...');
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
    console.log('   User ID:', userId);
  } else {
    // Create new admin user
    const userId = randomUUID();
    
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
  
  console.log('\n🔐 Login credentials:');
  console.log('   Username:', username);
  console.log('   Password:', newPassword);
  console.log('\n⚠️  Change this password after logging in!');
  
  process.exit(0);
}

resetAdminPassword().catch(err => {
  console.error('❌ Script error:', err);
  process.exit(1);
});
