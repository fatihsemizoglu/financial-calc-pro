#!/usr/bin/env node
/**
 * FinancialCalcPro - Blog Category Migration
 * Plan C: Add category columns to blog_posts table
 * 
 * Usage: node server/migrate-blog-category.js
 */

import mysql from 'mysql2/promise';
import 'dotenv/config';

async function migrate() {
  console.log('📝 Blog Category Migration');
  console.log('============================\n');

  const connection = await mysql.createConnection({
    host: process.env.DB_HOST || '127.0.0.1',
    port: parseInt(process.env.DB_PORT || '3306'),
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'financial_calc_pro',
  });

  console.log('📦 Connected to database\n');

  try {
    // Add category column
    console.log('📋 Adding category column...');
    try {
      await connection.query('ALTER TABLE blog_posts ADD COLUMN category VARCHAR(255) NULL');
      console.log('   ✅ Added category column');
    } catch (err) {
      if (err.code === 'ER_DUP_FIELDNAME') {
        console.log('   ℹ️  category column already exists');
      } else {
        throw err;
      }
    }

    // Add category_slug column
    console.log('📋 Adding category_slug column...');
    try {
      await connection.query('ALTER TABLE blog_posts ADD COLUMN category_slug VARCHAR(255) NULL');
      console.log('   ✅ Added category_slug column');
    } catch (err) {
      if (err.code === 'ER_DUP_FIELDNAME') {
        console.log('   ℹ️  category_slug column already exists');
      } else {
        throw err;
      }
    }

    console.log('\n🎉 Migration complete!');
    console.log('   Blog posts can now have categories.');
  } catch (error) {
    console.error('❌ Migration failed:', error.message);
    process.exit(1);
  } finally {
    await connection.end();
  }
}

migrate().catch(console.error);
