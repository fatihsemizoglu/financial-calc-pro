import { getSupabase } from '../server/database';
import bcrypt from 'bcrypt';

const BCRYPT_ROUNDS = 12;

async function resetAdminPassword() {
  const newPassword = process.argv[2];
  const pepper = process.env.PASSWORD_PEPPER || '';

  if (!newPassword || newPassword.length < 6) {
    console.error('Usage: npx tsx scripts/reset-admin-password.ts <new-password>');
    console.error('Password must be at least 6 characters');
    process.exit(1);
  }

  const sb = getSupabase();

  try {
    const combined = newPassword + pepper;
    const salt = await bcrypt.genSalt(BCRYPT_ROUNDS);
    const hash = await bcrypt.hash(combined, salt);

    const { data: user } = await sb
      .from('users')
      .select('id, username')
      .eq('username', 'admin')
      .single();

    if (!user) {
      console.error('Admin user not found in database');
      process.exit(1);
    }

    const { error } = await sb
      .from('users')
      .update({ password_hash: hash, salt: salt })
      .eq('id', user.id);

    if (error) {
      console.error('Failed to update password:', error);
      process.exit(1);
    }

    console.log('✅ Admin password reset successfully!');
    console.log(`Username: admin`);
    console.log(`Password: ${newPassword}`);
    console.log('');
    console.log('⚠️  Restart your server for changes to take effect');
  } catch (err) {
    console.error('Error:', err);
    process.exit(1);
  }

  process.exit(0);
}

resetAdminPassword();
