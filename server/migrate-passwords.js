import crypto from 'crypto';
import { getPool } from '../database';
import crypto from 'crypto';

// Migration script to update existing users with password_hash and salt fields
async function migrateUserPasswords() {
  try {
    console.log('Starting password migration...');
    
    // Get all users who have plain passwords but no hash/salt
    const db = drizzle.getDatabase();
    const migratedUsers = await db
      .select()
      .from(users)
      .where(users.passwordHash.isNull())
      .where(users.salt.isNull())
      .where(users.password.isNotNull())
      .run();
    
    if (!migratedUsers || migratedUsers.length === 0) {
      console.log('No users need migration.');
      return;
    }
    
    console.log(`Found ${migratedUsers.length} users to migrate...`);
    
    for (const user of migratedUsers) {
      try {
        // Hash the existing plain password
        const { hash, salt } = hashPassword(user.password);
        
        // Update the user with hash and salt
        await db
          .update(users)
          .set(users.passwordHash, hash)
          .set(users.salt, salt)
          .where(users.id.eq(user.id))
          .run();
        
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

// Helper function to hash password
function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.createHmac('sha256', salt).update(password).digest('hex');
  return { hash, salt };
}

// Run the migration
migrateUserPasswords().then(() => {
  console.log('Migration script completed');
  process.exit(0);
}).catch((error) => {
  console.error('Migration failed:', error);
  process.exit(1);
});
