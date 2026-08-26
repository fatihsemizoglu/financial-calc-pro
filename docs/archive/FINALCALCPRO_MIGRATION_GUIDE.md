# FinancialCalcPro - MySQL to Supabase Migration Guide

Bu dokümantasyon, FinancialCalcPro projesinin MySQL'den Supabase'e geçişi için adım adım bir rehber sunar.

## 📋 Genel Bakış

| Özellik   | MySQL            | Supabase              |
| --------- | ---------------- | --------------------- |
| Database  | MySQL 8.0        | PostgreSQL 15         |
| Auth      | Custom           | Supabase Auth         |
| Real-time | Custom WebSocket | Built-in              |
| Storage   | Local/S3         | Supabase Storage      |
| API       | REST             | REST + Auto-generated |

## 🎯 Migration Stratejisi

```
┌─────────────────┐     ┌─────────────────┐     ┌─────────────────┐
│   MySQL         │ ──► │   Dual Write    │ ──► │   Supabase      │
│   (Production)  │     │   (Temporary)   │     │   (Production)  │
└─────────────────┘     └─────────────────┘     └─────────────────┘
```

## 📦 Tablo Eşleştirmesi

### 1. Users Tablosu

**MySQL Schema:**

```sql
CREATE TABLE users (
  id VARCHAR(36) PRIMARY KEY,
  username VARCHAR(255) NOT NULL,
  password VARCHAR(255) NOT NULL,
  email VARCHAR(255),
  role VARCHAR(50) DEFAULT 'admin',
  is_active BOOLEAN DEFAULT TRUE,
  last_login DATETIME,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
```

**Supabase Schema:**

```sql
-- Run in Supabase SQL Editor
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  username TEXT NOT NULL UNIQUE,
  password TEXT NOT NULL,
  email TEXT,
  role TEXT DEFAULT 'admin',
  is_active BOOLEAN DEFAULT TRUE,
  last_login TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE users ENABLE ROW LEVEL SECURITY;

-- Create policies
CREATE POLICY "Users can view own data" ON users
  FOR SELECT USING (auth.uid()::text = id::text OR role = 'admin');

CREATE POLICY "Admins can manage all users" ON users
  FOR ALL USING (role = 'admin');
```

### 2. Categories Tablosu

**MySQL Schema:**

```sql
CREATE TABLE categories (
  id VARCHAR(36) PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  slug VARCHAR(255) NOT NULL UNIQUE,
  description TEXT,
  icon VARCHAR(255),
  `order` INT DEFAULT 0,
  meta_title VARCHAR(255),
  meta_description TEXT,
  keywords TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

**Supabase Schema:**

```sql
CREATE TABLE categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  description TEXT,
  icon TEXT,
  "order" INTEGER DEFAULT 0,
  meta_title TEXT,
  meta_description TEXT,
  keywords TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;

-- Public read access
CREATE POLICY "Public categories read" ON categories
  FOR SELECT USING (true);

-- Admin write access
CREATE POLICY "Admins manage categories" ON categories
  FOR ALL USING (auth.role() = 'authenticated' AND EXISTS (
    SELECT 1 FROM users WHERE id = auth.uid()::uuid AND role = 'admin'
  ));
```

### 3. Calculations Tablosu

**MySQL Schema:**

```sql
CREATE TABLE calculations (
  id VARCHAR(36) PRIMARY KEY,
  category_id VARCHAR(36),
  title VARCHAR(255) NOT NULL,
  slug VARCHAR(255) NOT NULL,
  description TEXT,
  calculation_type VARCHAR(50) DEFAULT 'standard',
  formula JSON,
  fields JSON,
  explanation TEXT,
  example_data JSON,
  show_journal_entry BOOLEAN DEFAULT FALSE,
  journal_template TEXT,
  featured BOOLEAN DEFAULT FALSE,
  `order` INT DEFAULT 0,
  custom_html TEXT,
  meta_title VARCHAR(255),
  meta_description TEXT,
  keywords TEXT,
  badge ENUM('new', 'popular', 'editor_pick'),
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (category_id) REFERENCES categories(id)
);
```

**Supabase Schema:**

```sql
CREATE TABLE calculations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  category_id UUID REFERENCES categories(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  slug TEXT NOT NULL,
  description TEXT,
  calculation_type TEXT DEFAULT 'standard',
  formula JSONB DEFAULT '{}',
  fields JSONB DEFAULT '[]',
  explanation TEXT,
  example_data JSONB,
  show_journal_entry BOOLEAN DEFAULT FALSE,
  journal_template TEXT,
  featured BOOLEAN DEFAULT FALSE,
  "order" INTEGER DEFAULT 0,
  custom_html TEXT,
  meta_title TEXT,
  meta_description TEXT,
  keywords TEXT,
  badge TEXT CHECK (badge IS NULL OR badge IN ('new', 'popular', 'editor_pick')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE calculations ENABLE ROW LEVEL SECURITY;

-- Public read access
CREATE POLICY "Public calculations read" ON calculations
  FOR SELECT USING (true);

-- Admin write access
CREATE POLICY "Admins manage calculations" ON calculations
  FOR ALL USING (auth.role() = 'authenticated' AND EXISTS (
    SELECT 1 FROM users WHERE id = auth.uid()::uuid AND role = 'admin'
  ));

-- Full-text search index
CREATE INDEX idx_calculations_search ON calculations
  USING gin(to_tsvector('turkish', title || ' ' || COALESCE(description, '')));
```

### 4. Blog Posts Tablosu

**MySQL Schema:**

```sql
CREATE TABLE blog_posts (
  id VARCHAR(36) PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  slug VARCHAR(255) NOT NULL,
  excerpt TEXT,
  content LONGTEXT NOT NULL,
  featured_image VARCHAR(500),
  author VARCHAR(255) DEFAULT 'Admin',
  tags TEXT,
  seo_title VARCHAR(255),
  seo_description TEXT,
  seo_keywords TEXT,
  published BOOLEAN DEFAULT FALSE,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
```

**Supabase Schema:**

```sql
CREATE TABLE blog_posts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  slug TEXT NOT NULL,
  excerpt TEXT,
  content TEXT NOT NULL,
  featured_image TEXT,
  author TEXT DEFAULT 'Admin',
  tags TEXT,
  seo_title TEXT,
  seo_description TEXT,
  seo_keywords TEXT,
  published BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE blog_posts ENABLE ROW LEVEL SECURITY;

-- Public read access for published posts
CREATE POLICY "Public published posts read" ON blog_posts
  FOR SELECT USING (published = true OR auth.role() = 'authenticated');

-- Admin write access
CREATE POLICY "Admins manage blog_posts" ON blog_posts
  FOR ALL USING (auth.role() = 'authenticated' AND EXISTS (
    SELECT 1 FROM users WHERE id = auth.uid()::uuid AND role = 'admin'
  ));
```

### 5. Comments Tablosu

**MySQL Schema:**

```sql
CREATE TABLE comments (
  id VARCHAR(36) PRIMARY KEY,
  blog_post_id VARCHAR(36) NOT NULL,
  author_name VARCHAR(255) NOT NULL,
  author_email VARCHAR(255) NOT NULL,
  content TEXT NOT NULL,
  approved BOOLEAN DEFAULT FALSE,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (blog_post_id) REFERENCES blog_posts(id)
);
```

**Supabase Schema:**

```sql
CREATE TABLE comments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  blog_post_id UUID NOT NULL REFERENCES blog_posts(id) ON DELETE CASCADE,
  author_name TEXT NOT NULL,
  author_email TEXT NOT NULL,
  content TEXT NOT NULL,
  approved BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE comments ENABLE ROW LEVEL SECURITY;

-- Public read for approved comments
CREATE POLICY "Public approved comments read" ON comments
  FOR SELECT USING (approved = true);

-- Blog post authors can moderate
CREATE POLICY "Authors can manage comments" ON comments
  FOR ALL USING (auth.role() = 'authenticated' AND EXISTS (
    SELECT 1 FROM blog_posts WHERE id = comments.blog_post_id
    AND author = (SELECT username FROM users WHERE id = auth.uid()::uuid)
  ));
```

### 6. Feedback Tablosu

**MySQL Schema:**

```sql
CREATE TABLE feedback (
  id VARCHAR(36) PRIMARY KEY,
  full_name VARCHAR(255) NOT NULL,
  category VARCHAR(50) DEFAULT 'genel',
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) NOT NULL,
  subject VARCHAR(255) NOT NULL,
  message TEXT NOT NULL,
  read BOOLEAN DEFAULT FALSE,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

**Supabase Schema:**

```sql
CREATE TABLE feedback (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name TEXT NOT NULL,
  category TEXT DEFAULT 'genel',
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  subject TEXT NOT NULL,
  message TEXT NOT NULL,
  read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE feedback ENABLE ROW LEVEL SECURITY;

-- Public insert for submissions
CREATE POLICY "Public feedback insert" ON feedback
  FOR INSERT WITH CHECK (true);

-- Admin read
CREATE POLICY "Admins read feedback" ON feedback
  FOR SELECT USING (auth.role() = 'authenticated' AND EXISTS (
    SELECT 1 FROM users WHERE id = auth.uid()::uuid AND role = 'admin'
  ));
```

## 🔄 Migration Script'i

### Data Transfer Script

```javascript
// migrate-data.js
import { createClient } from '@supabase/supabase-js';
import mysql from 'mysql2/promise';
import 'dotenv/config';

const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);

const mysqlPool = mysql.createPool({
  host: process.env.MYSQL_HOST,
  user: process.env.MYSQL_USER,
  password: process.env.MYSQL_PASSWORD,
  database: process.env.MYSQL_DATABASE,
});

async function migrateTable(tableName) {
  console.log(`Migrating ${tableName}...`);

  // Fetch data from MySQL
  const [rows] = await mysqlPool.query(`SELECT * FROM ${tableName}`);

  // Transform data types
  const transformedRows = rows.map((row) => {
    const newRow = { ...row };

    // Convert VARCHAR(36) to UUID
    if (newRow.id && typeof newRow.id === 'string' && newRow.id.match(/^[0-9a-f-]{36}$/)) {
      newRow.id = newRow.id;
    }

    // Convert DATETIME to TIMESTAMP
    ['created_at', 'updated_at', 'last_login', 'published_at'].forEach((field) => {
      if (newRow[field]) {
        newRow[field] = new Date(newRow[field]).toISOString();
      }
    });

    // Convert JSON strings to JSONB
    ['formula', 'fields', 'example_data', 'metadata'].forEach((field) => {
      if (newRow[field] && typeof newRow[field] === 'string') {
        newRow[field] = JSON.parse(newRow[field]);
      }
    });

    return newRow;
  });

  // Insert to Supabase in batches
  const batchSize = 100;
  for (let i = 0; i < transformedRows.length; i += batchSize) {
    const batch = transformedRows.slice(i, i + batchSize);
    const { error } = await supabase.from(tableName).upsert(batch);

    if (error) {
      console.error(`Error inserting ${tableName}:`, error);
    } else {
      console.log(
        `Inserted ${Math.min(i + batchSize, transformedRows.length)}/${transformedRows.length} rows`,
      );
    }
  }

  console.log(`Completed ${tableName}`);
}

async function main() {
  const tables = ['users', 'categories', 'calculations', 'blog_posts', 'comments', 'feedback'];

  for (const table of tables) {
    try {
      await migrateTable(table);
    } catch (error) {
      console.error(`Failed to migrate ${table}:`, error);
    }
  }

  await mysqlPool.end();
  console.log('Migration complete!');
}

main();
```

## 📊 RLS (Row Level Security) Policies

### Supabase SQL Editor'da çalıştırılacak:

```sql
-- Enable RLS on all tables
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE calculations ENABLE ROW LEVEL SECURITY;
ALTER TABLE blog_posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE feedback ENABLE ROW LEVEL SECURITY;

-- Users Table Policies
CREATE POLICY "Users can read all" ON users FOR SELECT USING (true);
CREATE POLICY "Users can update own" ON users FOR UPDATE USING (auth.uid()::text = id::text);
CREATE POLICY "Admins can manage users" ON users FOR ALL USING (
  EXISTS (SELECT 1 FROM users WHERE id = auth.uid()::uuid AND role = 'admin')
);

-- Categories Table Policies
CREATE POLICY "Public categories read" ON categories FOR SELECT USING (true);
CREATE POLICY "Admins manage categories" ON categories FOR ALL USING (
  EXISTS (SELECT 1 FROM users WHERE id = auth.uid()::uuid AND role = 'admin')
);

-- Calculations Table Policies
CREATE POLICY "Public calculations read" ON calculations FOR SELECT USING (true);
CREATE POLICY "Admins manage calculations" ON calculations FOR ALL USING (
  EXISTS (SELECT 1 FROM users WHERE id = auth.uid()::uuid AND role = 'admin')
);

-- Blog Posts Table Policies
CREATE POLICY "Published posts read" ON blog_posts FOR SELECT USING (published = true);
CREATE POLICY "Admins manage blog_posts" ON blog_posts FOR ALL USING (
  EXISTS (SELECT 1 FROM users WHERE id = auth.uid()::uuid AND role = 'admin')
);

-- Comments Table Policies
CREATE POLICY "Approved comments read" ON comments FOR SELECT USING (approved = true);
CREATE POLICY "Public insert comments" ON comments FOR INSERT WITH CHECK (true);
CREATE POLICY "Admins manage comments" ON comments FOR ALL USING (
  EXISTS (SELECT 1 FROM users WHERE id = auth.uid()::uuid AND role = 'admin')
);

-- Feedback Table Policies
CREATE POLICY "Public submit feedback" ON feedback FOR INSERT WITH CHECK (true);
CREATE POLICY "Admins read feedback" ON feedback FOR SELECT USING (
  EXISTS (SELECT 1 FROM users WHERE id = auth.uid()::uuid AND role = 'admin')
);
```

## 🔐 Auth Migration

### Custom Auth'dan Supabase Auth'a Geçiş

```javascript
// migrate-auth.js
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);

async function migrateUsers() {
  // Fetch users from MySQL
  const mysqlUsers = await fetchMySQLUsers();

  for (const user of mysqlUsers) {
    // Create Supabase Auth user
    const { data: authUser, error } = await supabase.auth.admin.createUser({
      email: user.email || `${user.username}@example.com`,
      password: user.password, // Will need to reset or hash properly
      email_confirm: true,
      user_metadata: {
        username: user.username,
        role: user.role,
      },
    });

    if (error) {
      console.error(`Failed to create auth user for ${user.username}:`, error);
    } else {
      console.log(`Created auth user: ${authUser.user.id}`);
    }
  }
}
```

## 🧪 Test Senaryoları

### 1. Database Connection Test

```javascript
// test-connection.js
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_ANON_KEY);

async function testConnection() {
  const { data, error } = await supabase.from('categories').select('count').single();

  if (error) {
    console.error('Connection failed:', error);
    process.exit(1);
  }

  console.log('✅ Database connection successful');
  console.log(`   Categories count: ${data.count}`);
}
```

### 2. RLS Policy Test

```sql
-- Run in Supabase SQL Editor to test policies
SELECT
  'users' as table_name,
  (SELECT COUNT(*) FROM users) as total_rows,
  (SELECT COUNT(*) FROM users WHERE EXISTS (
    SELECT 1 FROM users WHERE role = 'admin'
  )) as admin_rows;

SELECT
  'calculations' as table_name,
  (SELECT COUNT(*) FROM calculations) as total_rows;
```

## 📋 Migration Checklist

### Ön Hazırlık

- [ ] MySQL veritabanı yedeği alındı
- [ ] Supabase projesi oluşturuldu
- [ ] Environment variables güncellendi
- [ ] Test ortamı hazırlandı

### Schema Migration

- [ ] Tüm tablolar oluşturuldu
- [ ] Foreign key'ler tanımlandı
- [ ] Index'ler oluşturuldu
- [ ] RLS politikaları uygulandı
- [ ] Full-text search index'leri eklendi

### Data Migration

- [ ] Users tablosu migrate edildi
- [ ] Categories tablosu migrate edildi
- [ ] Calculations tablosu migrate edildi
- [ ] Blog posts tablosu migrate edildi
- [ ] Comments tablosu migrate edildi
- [ ] Feedback tablosu migrate edildi
- [ ] Row count doğrulaması yapıldı

### Auth Migration

- [ ] Supabase Auth yapılandırıldı
- [ ] Mevcut kullanıcılar migrate edildi
- [ ] Login/logout testleri geçti
- [ ] Session yönetimi çalışıyor

### Application Update

- [ ] Supabase client kuruldu
- [ ] Database queries güncellendi
- [ ] Authentication kodları güncellendi
- [ ] Real-time subscriptions aktif

### Testing

- [ ] Unit tests geçti
- [ ] Integration tests geçti
- [ ] E2E tests geçti
- [ ] Performance testleri tamamlandı

### Deployment

- [ ] Production ortamına deploy edildi
- [ ] Monitoring aktif
- [ ] Rollback planı hazır

## 🔄 Rollback Plan

### MySQL'e Geri Dönüş

```bash
# 1. Stop Supabase writes
# 2. Restore MySQL from backup
# 3. Update DNS/Load balancer
# 4. Notify team
```

### Dual Write Durdurma

```javascript
// Config değişikliği
const USE_SUPABASE = process.env.NODE_ENV === 'production';

// Conditional database usage
const db = USE_SUPABASE ? supabase : mysqlPool;
```

## 📞 Destek

Sorunlar için:

1. [Supabase Docs](https://supabase.com/docs)
2. [Supabase Discord](https://discord.gg/supabase)
3. [PostgreSQL Docs](https://www.postgresql.org/docs/)
