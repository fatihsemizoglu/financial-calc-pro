/**
 * Full MySQL to Supabase Migration Script
 *
 * This script reads the MySQL dump SQL file and migrates ALL data to Supabase,
 * including the large custom_html fields for calculations.
 *
 * Usage:
 *   1. Save the MySQL dump as scripts/mysql-dump.sql
 *   2. Set SUPABASE_SERVICE_KEY environment variable
 *   3. Run: npx tsx scripts/mysql-to-supabase-full.ts
 */

import { createClient } from '@supabase/supabase-js';
import * as fs from 'fs';
import * as path from 'path';

const SUPABASE_URL = process.env.SUPABASE_URL || 'https://dkhbhrxpkfztkamyiddr.supabase.co';
const SUPABASE_SERVICE_KEY = process.env.SUPABASE_SERVICE_KEY;

if (!SUPABASE_SERVICE_KEY) {
  console.error('❌ SUPABASE_SERVICE_KEY environment variable is required!');
  console.error('   Get it from: Supabase Dashboard > Settings > API > service_role key');
  process.exit(1);
}

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY, {
  auth: {
    autoRefreshToken: false,
    persistSession: false,
  },
});

// ============================================================
// SQL DUMP PARSER
// ============================================================

function parseInsertStatements(sqlContent: string, tableName: string): any[] {
  const results: any[] = [];
  const regex = new RegExp(`INSERT INTO \`${tableName}\`[^;]+;`, 'gi');
  const matches = sqlContent.match(regex) || [];

  for (const match of matches) {
    // Extract column names
    const columnsMatch = match.match(/INSERT INTO `\w+`\s*\(([^)]+)\)\s*VALUES/i);
    if (!columnsMatch) continue;

    const columns = columnsMatch[1].split(',').map((col) => col.trim().replace(/`/g, ''));

    // Extract VALUES
    const valuesMatch = match.match(/VALUES\s*([\s\S]+?)$/i);
    if (!valuesMatch) continue;

    // Parse rows - handle multi-line values with proper parenthesis matching
    const valuesStr = valuesMatch[1];
    const rows = parseValueRows(valuesStr);

    for (const row of rows) {
      const values = parseValues(row);
      if (values.length === columns.length) {
        const obj: any = {};
        columns.forEach((col, i) => {
          obj[col] = values[i];
        });
        results.push(obj);
      }
    }
  }

  return results;
}

function parseValueRows(valuesStr: string): string[] {
  const rows: string[] = [];
  let current = '';
  let depth = 0;
  let inString = false;
  let stringChar = '';
  let escaped = false;

  for (let i = 0; i < valuesStr.length; i++) {
    const char = valuesStr[i];

    if (escaped) {
      current += char;
      escaped = false;
      continue;
    }

    if (char === '\\' && inString) {
      current += char;
      escaped = true;
      continue;
    }

    if ((char === "'" || char === '"') && !inString) {
      inString = true;
      stringChar = char;
      current += char;
      continue;
    }

    if (char === stringChar && inString) {
      // Check for escaped quote
      if (valuesStr[i + 1] === stringChar) {
        current += char + stringChar;
        i++;
        continue;
      }
      inString = false;
      current += char;
      continue;
    }

    if (char === '(' && !inString) {
      depth++;
      if (depth === 1) {
        current = '';
        continue;
      }
      current += char;
      continue;
    }

    if (char === ')' && !inString) {
      depth--;
      if (depth === 0) {
        rows.push(current);
        current = '';
        continue;
      }
      current += char;
      continue;
    }

    if (depth > 0) {
      current += char;
    }
  }

  return rows;
}

function parseValues(rowStr: string): any[] {
  const values: any[] = [];
  let current = '';
  let inString = false;
  let stringChar = '';
  let escaped = false;

  for (let i = 0; i < rowStr.length; i++) {
    const char = rowStr[i];

    if (escaped) {
      switch (char) {
        case 'n':
          current += '\n';
          break;
        case 'r':
          current += '\r';
          break;
        case 't':
          current += '\t';
          break;
        case "'":
          current += "'";
          break;
        case '"':
          current += '"';
          break;
        case '\\':
          current += '\\';
          break;
        case '0':
          current += '\0';
          break;
        default:
          current += '\\' + char;
          break;
      }
      escaped = false;
      continue;
    }

    if (char === '\\' && inString) {
      escaped = true;
      continue;
    }

    if ((char === "'" || char === '"') && !inString) {
      inString = true;
      stringChar = char;
      continue;
    }

    if (char === stringChar && inString) {
      // Check for escaped quote ('')
      if (i + 1 < rowStr.length && rowStr[i + 1] === stringChar) {
        current += char;
        i++;
        continue;
      }
      inString = false;
      continue;
    }

    if (char === ',' && !inString) {
      values.push(parseValue(current.trim()));
      current = '';
      continue;
    }

    current += char;
  }

  if (current.trim()) {
    values.push(parseValue(current.trim()));
  }

  return values;
}

function parseValue(val: string): any {
  if (val === 'NULL') return null;
  if (val === 'CURRENT_TIMESTAMP') return new Date().toISOString();

  // Check for number
  if (/^-?\d+(\.\d+)?$/.test(val)) {
    return parseFloat(val);
  }

  // Unquoted string
  return val;
}

// ============================================================
// COLUMN MAPPERS
// ============================================================

function mapCategory(row: any) {
  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    description: row.description,
    icon: row.icon,
    sort_order: row.order_index || 0,
    meta_title: row.meta_title,
    meta_description: row.meta_description,
    keywords: row.keywords,
    created_at: row.created_at,
    updated_at: row.updated_at,
  };
}

function mapCalculation(row: any) {
  return {
    id: row.id,
    category_id: row.category_id,
    title: row.title,
    slug: row.slug,
    description: row.description,
    calculation_type: row.calculation_type || 'standard',
    custom_html: row.custom_html,
    formula: row.formula || '{}',
    fields: row.fields || '[]',
    explanation: row.explanation,
    example_data: row.example_data,
    show_journal_entry: row.show_journal_entry === 1,
    journal_template: row.journal_template,
    featured: row.featured === 1,
    sort_order: row.order_index || 0,
    meta_title: row.meta_title,
    meta_description: row.meta_description,
    keywords: row.keywords,
    badge: row.badge,
    layout_type: row.layout_type || 'sidebar-right',
    main_image: row.main_image,
    created_at: row.created_at,
    updated_at: row.updated_at,
  };
}

function mapBlogPost(row: any) {
  return {
    id: row.id,
    title: row.title,
    slug: row.slug,
    excerpt: row.excerpt,
    content: row.content,
    featured_image: row.featured_image,
    author: row.author || 'Admin',
    tags: row.tags,
    seo_title: row.seo_title,
    seo_description: row.seo_description,
    seo_keywords: row.seo_keywords,
    meta_title: row.meta_title,
    meta_description: row.meta_description,
    keywords: row.keywords,
    category: row.category,
    category_slug: row.category_slug,
    published: row.published === 1,
    created_at: row.created_at,
    updated_at: row.updated_at,
    badge: row.badge,
    featured: row.featured === 1,
  };
}

function mapComment(row: any) {
  return {
    id: row.id,
    blog_post_id: row.blog_post_id,
    name: row.author_name,
    email: row.author_email,
    content: row.content,
    approved: row.is_approved === 1,
    created_at: row.created_at,
  };
}

function mapSiteSettings(row: any) {
  return {
    id: row.id,
    site_name: row.site_name,
    site_slogan: row.site_slogan,
    site_description: row.site_description,
    logo: row.logo_url || row.logo,
    favicon: row.favicon_url || row.favicon,
    contact_email: row.contact_email,
    contact_phone: row.contact_phone,
    contact_address: row.contact_address,
    social_facebook: row.social_facebook,
    social_twitter: row.social_twitter,
    social_linkedin: row.social_linkedin,
    social_instagram: row.social_instagram,
    social_youtube: row.social_youtube,
    about_text: row.about_text,
    footer_text: row.footer_text,
    meta_description: row.meta_description,
    theme_settings: row.theme_settings,
    ui_settings: row.ui_settings,
    site_language: row.site_language || 'tr',
    site_timezone: row.site_timezone || 'Europe/Istanbul',
    updated_at: row.updated_at,
  };
}

function mapUser(row: any) {
  return {
    id: row.id,
    username: row.username,
    password: row.password_hash || row.password,
    email: row.email,
    salt: row.salt,
    password_hash: row.password_hash,
    role: row.role || 'admin',
    permissions: row.permissions,
    is_active: row.is_active === 1,
    created_at: row.created_at,
    updated_at: row.updated_at,
    last_login: row.last_login,
  };
}

function mapNewsletter(row: any) {
  return {
    id: row.id,
    email: row.email,
    subscribed_at: row.subscribed_at,
    active: row.active === 1,
  };
}

function mapRelatedArticle(row: any) {
  return {
    id: row.id,
    calculator_id: row.calculator_id,
    blog_post_id: row.blog_post_id,
    sort_order: row.sort_order || 0,
    created_at: row.created_at,
    updated_at: row.updated_at,
  };
}

// ============================================================
// MIGRATION
// ============================================================

async function migrateTable(tableName: string, data: any[], mapFn: (row: any) => any) {
  console.log(`\n📋 Migrating ${tableName} (${data.length} rows)...`);

  let success = 0;
  let errors = 0;

  for (const row of data) {
    const mapped = mapFn(row);
    const conflictCol = tableName === 'newsletter' ? 'email' : 'id';

    const { error } = await supabase.from(tableName).upsert(mapped, { onConflict: conflictCol });

    if (error) {
      console.error(`  ❌ ${tableName}: ${error.message}`);
      errors++;
    } else {
      success++;
    }
  }

  console.log(`  ✅ ${success} succeeded, ${errors} failed`);
}

async function main() {
  console.log('🚀 Full MySQL → Supabase Migration');
  console.log('===================================\n');

  // Read SQL dump
  const dumpPath = path.join(process.cwd(), 'scripts', 'mysql-dump.sql');

  if (!fs.existsSync(dumpPath)) {
    console.error(`❌ MySQL dump not found at: ${dumpPath}`);
    console.error('   Please save your MySQL dump as scripts/mysql-dump.sql');
    process.exit(1);
  }

  console.log(`📄 Reading dump from: ${dumpPath}`);
  const sqlContent = fs.readFileSync(dumpPath, 'utf-8');
  console.log(`   Size: ${(sqlContent.length / 1024 / 1024).toFixed(2)} MB\n`);

  // Test connection
  const { error: testError } = await supabase.from('categories').select('id').limit(1);
  if (testError) {
    console.error('❌ Supabase connection failed:', testError.message);
    process.exit(1);
  }
  console.log('✅ Supabase connected\n');

  // Parse and migrate in order
  const categoriesData = parseInsertStatements(sqlContent, 'categories');
  if (categoriesData.length > 0) {
    await migrateTable('categories', categoriesData, mapCategory);
  }

  const usersData = parseInsertStatements(sqlContent, 'users');
  if (usersData.length > 0) {
    await migrateTable('users', usersData, mapUser);
  }

  const blogPostsData = parseInsertStatements(sqlContent, 'blog_posts');
  if (blogPostsData.length > 0) {
    await migrateTable('blog_posts', blogPostsData, mapBlogPost);
  }

  const calculationsData = parseInsertStatements(sqlContent, 'calculations');
  if (calculationsData.length > 0) {
    await migrateTable('calculations', calculationsData, mapCalculation);
  }

  const commentsData = parseInsertStatements(sqlContent, 'comments');
  if (commentsData.length > 0) {
    await migrateTable('comments', commentsData, mapComment);
  }

  const siteSettingsData = parseInsertStatements(sqlContent, 'site_settings');
  if (siteSettingsData.length > 0) {
    await migrateTable('site_settings', siteSettingsData, mapSiteSettings);
  }

  const newsletterData = parseInsertStatements(sqlContent, 'newsletter');
  if (newsletterData.length > 0) {
    await migrateTable('newsletter', newsletterData, mapNewsletter);
  }

  const relatedArticlesData = parseInsertStatements(sqlContent, 'calculator_related_articles');
  if (relatedArticlesData.length > 0) {
    await migrateTable('calculator_related_articles', relatedArticlesData, mapRelatedArticle);
  }

  console.log('\n===================================');
  console.log('✅ Migration completed!');
  console.log('===================================');
}

main().catch(console.error);
