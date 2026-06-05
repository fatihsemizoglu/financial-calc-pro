import 'dotenv/config';
import mysql from 'mysql2/promise';

async function runMigration() {
  const pool = mysql.createConnection({
    host: process.env.DATABASE_HOST || '127.0.0.1',
    port: parseInt(process.env.DATABASE_PORT || '5432'),
    user: process.env.DATABASE_USER || 'postgres',
    password: process.env.DATABASE_PASSWORD || '',
    database: process.env.DATABASE_NAME || 'financial_calc_pro',
    multipleStatements: true
  });

  try {
    console.log('🔄 Running migration: Add calculationType and customHtml columns...');

    const connection = await pool;

    // Add calculation_type column
    await connection.query(`
      ALTER TABLE calculations ADD COLUMN calculation_type VARCHAR(50) DEFAULT 'standard'
    `);
    console.log('✅ Added calculation_type column');

    // Add custom_html column
    await connection.query(`
      ALTER TABLE calculations ADD COLUMN custom_html TEXT
    `);
    console.log('✅ Added custom_html column');

    // Update existing records
    await connection.query(`
      UPDATE calculations SET calculation_type = 'standard' WHERE calculation_type IS NULL
    `);
    console.log('✅ Updated existing records');

    // Verify
    const [rows] = await connection.query(`
      SELECT id, title, calculation_type, custom_html FROM calculations LIMIT 5
    `);

    console.log('\n📊 Sample records after migration:');
    console.table(rows);

    console.log('\n✅ Migration completed successfully!');
  } catch (error) {
    console.error('❌ Migration failed:', error);
    process.exit(1);
  } finally {
    await pool.end();
  }
}

runMigration();
