import crypto from 'crypto';
import { getSupabase } from './database.js';
import { hashPassword } from './lib/auth.js';

// Migration script to update existing users with password_hash and salt fields
async function migrateUserPasswords() {
  try {
    console.log('Starting password migration...');
    
    const sb = getSupabase();
    
    // Get all users
    const { data: allUsers, error: fetchError } = await sb.from('users').select('*');
    
    if (fetchError) {
      throw fetchError;
    }
    
    // Filter users who have plaintext passwords but no hash/salt
    const migratedUsers = (allUsers || []).filter(user => user.password && !user.password_hash);
    
    if (migratedUsers.length === 0) {
      console.log('No users need migration.');
      return;
    }
    
    console.log(`Found ${migratedUsers.length} users to migrate...`);
    
    for (const user of migratedUsers) {
      try {
        // Hash the existing plain password using our standard auth hashing function
        const { hash, salt } = await hashPassword(user.password);
        
        // Update the user with hash and salt
        const { error: updateError } = await sb
          .from('users')
          .update({ password_hash: hash, salt })
          .eq('id', user.id);
          
        if (updateError) {
          throw updateError;
        }
        
        console.log(`Migrated user: ${user.username}`);
      } catch (error) {
        console.error(`Failed to migrate user ${user.username}:`, error);
      }
    }
    
    console.log('Password migration completed successfully!');
    
  } catch (error) {
    console.error('Migration failed:', error);
    process.exit(1);
  }
}

// Run the migration
migrateUserPasswords().then(() => {
  console.log('Migration script completed');
  process.exit(0);
}).catch((error) => {
  console.error('Migration failed:', error);
  process.exit(1);
});
