import 'dotenv/config';
import mysql from 'mysql2/promise';

async function checkCalculationsTable() {
  const pool = mysql.createPool({
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '3306'),
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'financialcalc',
  });

  try {
    const connection = await pool.getConnection();

    console.log('📋 Calculations table columns:');
    const [cols] = await connection.query('SHOW COLUMNS FROM calculations');
    console.table(cols);

    console.log('\n📋 Sample calculations:');
    const [rows] = await connection.query('SELECT id, title, calculation_type FROM calculations LIMIT 3');
    console.table(rows);

    connection.release();
  } catch (error) {
    console.error('Error:', error);
  } finally {
    await pool.end();
  }
}

checkCalculationsTable();
