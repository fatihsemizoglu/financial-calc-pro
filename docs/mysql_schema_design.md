# FinancialCalcPro MySQL Veritabanı Şema Tasarımı

## Genel Bakış

Bu dokümantasyon, FinancialCalcPro projesinin MySQL veritabanı şema tasarımını detaylı olarak açıklar. Şema, Supabase'den (PostgreSQL) MySQL 8.x'e geçiş için tasarlanmıştır.

## Teknik Özellikler

| Özellik               | Değer              |
| --------------------- | ------------------ |
| Veritabanı Sürümü     | MySQL 8.x          |
| Depolama Motoru       | InnoDB             |
| Karakter Seti         | utf8mb4            |
| Karşılaştırma         | utf8mb4_unicode_ci |
| ID Formatı            | UUID (VARCHAR 36)  |
| Zaman Damgası Formatı | DATETIME           |

## Tablo Yapısı

### 1. Users (Kullanıcılar)

```sql
CREATE TABLE users (
    id VARCHAR(36) PRIMARY KEY,
    username VARCHAR(255) NOT NULL,
    password VARCHAR(255) NOT NULL,
    email VARCHAR(255),
    role VARCHAR(50) DEFAULT 'admin' NOT NULL,
    permissions TEXT,
    is_active BOOLEAN DEFAULT TRUE NOT NULL,
    last_login DATETIME,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP NOT NULL,
    reset_token VARCHAR(255),
    reset_token_expiry DATETIME,
    email_verified BOOLEAN DEFAULT FALSE,
    verification_token VARCHAR(255),
    salt VARCHAR(255),
    password_hash VARCHAR(255),

    INDEX idx_username (username),
    INDEX idx_email (email),
    INDEX idx_role (role),
    INDEX idx_active (is_active)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

**İlişkiler:**

- `calculations.user_id` → `users.id` (One-to-Many)
- `blog_posts.user_id` → `users.id` (One-to-Many)
- `comments.user_id` → `users.id` (One-to-Many)
- `media.uploaded_by` → `users.id` (One-to-Many)

### 2. Categories (Kategoriler)

```sql
CREATE TABLE categories (
    id VARCHAR(36) PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    slug VARCHAR(255) NOT NULL UNIQUE,
    description TEXT,
    icon VARCHAR(255),
    order_index INT DEFAULT 0 NOT NULL,
    is_active BOOLEAN DEFAULT TRUE NOT NULL,
    meta_title VARCHAR(255),
    meta_description TEXT,
    keywords TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP NOT NULL,
    deleted_at DATETIME,

    INDEX idx_slug (slug),
    INDEX idx_active (is_active),
    INDEX idx_order (order_index)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

**İlişkiler:**

- `calculations.category_id` → `categories.id` (One-to-Many)
- `blog_posts.category_id` → `categories.id` (One-to-Many)

### 3. Calculations (Hesaplamalar)

```sql
CREATE TABLE calculations (
    id VARCHAR(36) PRIMARY KEY,
    category_id VARCHAR(36),
    user_id VARCHAR(36),
    title VARCHAR(255) NOT NULL,
    slug VARCHAR(255) NOT NULL UNIQUE,
    description TEXT,
    calculation_type VARCHAR(50) DEFAULT 'standard' NOT NULL,
    formula JSON,
    fields JSON,
    explanation TEXT,
    example_data JSON,
    show_journal_entry BOOLEAN DEFAULT FALSE NOT NULL,
    journal_template TEXT,
    featured BOOLEAN DEFAULT FALSE NOT NULL,
    order_index INT DEFAULT 0 NOT NULL,
    custom_html TEXT,
    meta_title VARCHAR(255),
    meta_description TEXT,
    keywords TEXT,
    badge ENUM('new', 'popular', 'editor_pick'),
    is_active BOOLEAN DEFAULT TRUE NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP NOT NULL,
    deleted_at DATETIME,

    CONSTRAINT fk_calculations_category FOREIGN KEY (category_id)
        REFERENCES categories(id) ON DELETE SET NULL,
    CONSTRAINT fk_calculations_user FOREIGN KEY (user_id)
        REFERENCES users(id) ON DELETE SET NULL,

    INDEX idx_category_id (category_id),
    INDEX idx_user_id (user_id),
    INDEX idx_slug (slug),
    INDEX idx_type (calculation_type),
    INDEX idx_featured (featured),
    INDEX idx_active (is_active),
    INDEX idx_order (order_index),
    INDEX idx_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

### 4. Blog Posts (Blog Yazıları)

```sql
CREATE TABLE blog_posts (
    id VARCHAR(36) PRIMARY KEY,
    user_id VARCHAR(36),
    category_id VARCHAR(36),
    title VARCHAR(255) NOT NULL,
    slug VARCHAR(255) NOT NULL UNIQUE,
    excerpt TEXT,
    content LONGTEXT NOT NULL,
    featured_image VARCHAR(500),
    author VARCHAR(255) DEFAULT 'Admin' NOT NULL,
    tags TEXT,
    seo_title VARCHAR(255),
    seo_description TEXT,
    seo_keywords TEXT,
    meta_title VARCHAR(255),
    meta_description TEXT,
    published BOOLEAN DEFAULT FALSE NOT NULL,
    published_at DATETIME,
    view_count INT DEFAULT 0 NOT NULL,
    keywords TEXT,
    badge ENUM('new', 'popular', 'editor_pick'),
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP NOT NULL,
    deleted_at DATETIME,

    CONSTRAINT fk_blog_user FOREIGN KEY (user_id)
        REFERENCES users(id) ON DELETE SET NULL,
    CONSTRAINT fk_blog_category FOREIGN KEY (category_id)
        REFERENCES categories(id) ON DELETE SET NULL,

    INDEX idx_user_id (user_id),
    INDEX idx_category_id (category_id),
    INDEX idx_slug (slug),
    INDEX idx_published (published),
    INDEX idx_published_at (published_at),
    INDEX idx_created_at (created_at),
    INDEX idx_view_count (view_count)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

### 5. Comments (Yorumlar)

```sql
CREATE TABLE comments (
    id VARCHAR(36) PRIMARY KEY,
    blog_post_id VARCHAR(36) NOT NULL,
    user_id VARCHAR(36),
    author_name VARCHAR(255) NOT NULL,
    author_email VARCHAR(255) NOT NULL,
    content TEXT NOT NULL,
    approved BOOLEAN DEFAULT FALSE NOT NULL,
    parent_id VARCHAR(36),
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP NOT NULL,
    deleted_at DATETIME,

    CONSTRAINT fk_comments_blog_post FOREIGN KEY (blog_post_id)
        REFERENCES blog_posts(id) ON DELETE CASCADE,
    CONSTRAINT fk_comments_user FOREIGN KEY (user_id)
        REFERENCES users(id) ON DELETE SET NULL,
    CONSTRAINT fk_comments_parent FOREIGN KEY (parent_id)
        REFERENCES comments(id) ON DELETE CASCADE,

    INDEX idx_blog_post_id (blog_post_id),
    INDEX idx_user_id (user_id),
    INDEX idx_approved (approved),
    INDEX idx_created_at (created_at),
    INDEX idx_parent_id (parent_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

### 6. Feedback (Geri Bildirim)

```sql
CREATE TABLE feedback (
    id VARCHAR(36) PRIMARY KEY,
    full_name VARCHAR(255) NOT NULL,
    category VARCHAR(50) DEFAULT 'genel' NOT NULL,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL,
    subject VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,
    read BOOLEAN DEFAULT FALSE NOT NULL,
    read_at DATETIME,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP NOT NULL,

    INDEX idx_category (category),
    INDEX idx_read (read),
    INDEX idx_created_at (created_at),
    INDEX idx_email (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

### 7. Media (Medya)

```sql
CREATE TABLE media (
    id VARCHAR(36) PRIMARY KEY,
    filename VARCHAR(255) NOT NULL,
    path VARCHAR(500) NOT NULL,
    url VARCHAR(500) NOT NULL,
    size INT UNSIGNED NOT NULL,
    mimetype VARCHAR(100) NOT NULL,
    alt_text VARCHAR(255),
    caption VARCHAR(255),
    uploaded_by VARCHAR(36),
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP NOT NULL,
    deleted_at DATETIME,

    CONSTRAINT fk_media_user FOREIGN KEY (uploaded_by)
        REFERENCES users(id) ON DELETE SET NULL,

    INDEX idx_mimetype (mimetype),
    INDEX idx_uploaded_by (uploaded_by),
    INDEX idx_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

### 8. Traffic Stats (Trafik İstatistikleri)

```sql
CREATE TABLE traffic_stats (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    date DATE NOT NULL,
    page_views INT UNSIGNED DEFAULT 0 NOT NULL,
    unique_visitors INT UNSIGNED DEFAULT 0 NOT NULL,
    sessions INT UNSIGNED DEFAULT 0 NOT NULL,
    bounce_rate DECIMAL(5,2),
    avg_session_duration INT UNSIGNED,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP NOT NULL,

    UNIQUE KEY uk_date (date),
    INDEX idx_date (date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

### 9. Site Settings (Site Ayarları)

```sql
CREATE TABLE site_settings (
    id VARCHAR(36) PRIMARY KEY DEFAULT 'default',
    site_name VARCHAR(255) DEFAULT 'FinancialCalcPro' NOT NULL,
    site_slogan VARCHAR(255),
    site_description TEXT,
    logo VARCHAR(500),
    favicon VARCHAR(500),
    contact_email VARCHAR(255),
    contact_phone VARCHAR(50),
    contact_address TEXT,
    social_facebook VARCHAR(500),
    social_twitter VARCHAR(500),
    social_linkedin VARCHAR(500),
    social_instagram VARCHAR(500),
    social_youtube VARCHAR(500),
    social_tiktok VARCHAR(500),
    about_text TEXT,
    footer_text TEXT,
    meta_description TEXT,
    theme_settings JSON,
    ui_settings JSON,
    hero_badge_text VARCHAR(100),
    hero_title1 VARCHAR(255),
    hero_title2 VARCHAR(255),
    hero_description TEXT,
    google_analytics_id VARCHAR(50),
    maintenance_mode BOOLEAN DEFAULT FALSE NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP NOT NULL,

    PRIMARY KEY (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

### 10. Search History (Arama Geçmişi)

```sql
CREATE TABLE search_history (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    query VARCHAR(255) NOT NULL,
    results_count INT UNSIGNED DEFAULT 0 NOT NULL,
    search_type VARCHAR(50) DEFAULT 'general' NOT NULL,
    user_ip VARCHAR(45),
    user_session VARCHAR(255),
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP NOT NULL,

    INDEX idx_query (query),
    INDEX idx_search_type (search_type),
    INDEX idx_created_at (created_at),
    INDEX idx_session (user_session)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

### 11. Sessions (Oturumlar)

```sql
CREATE TABLE sessions (
    session_id VARCHAR(128) PRIMARY KEY,
    expires INT UNSIGNED NOT NULL,
    data TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP NOT NULL,

    INDEX idx_expires (expires)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

## Tablo İlişkileri (ER Diagram)

```
┌─────────────┐       ┌─────────────┐       ┌─────────────┐
│   users     │──────▶│ calculations│◀──────│ categories  │
└─────────────┘       └─────────────┘       └─────────────┘
      │                     │                      │
      │                     │                      │
      ▼                     ▼                      ▼
┌─────────────┐       ┌─────────────┐       ┌─────────────┐
│   blog_posts│◀──────│  comments   │       │  blog_posts │
└─────────────┘       └─────────────┘       └─────────────┘
      │                     ▲
      │                     │
      ▼                     │
┌─────────────┐       ┌─────────────┐
│   media     │       │  blog_posts │
└─────────────┘       └─────────────┘
```

## İndeks Stratejisi

### Birincil İndeksler (Primary Keys)

- Tüm tablolarda `id` sütunu birincil anahtar olarak kullanılır
- UUID formatı kullanılarak dağıtık sistemlerde benzersizlik sağlanır

### Yabancı Anahtar İndeksleri (Foreign Key Indexes)

- `calculations.category_id` → Categories(id)
- `calculations.user_id` → Users(id)
- `blog_posts.user_id` → Users(id)
- `blog_posts.category_id` → Categories(id)
- `comments.blog_post_id` → BlogPosts(id)
- `comments.user_id` → Users(id)
- `media.uploaded_by` → Users(id)

### Arama İndeksleri (Search Indexes)

- `categories.slug` → URL dostu kategori adları
- `calculations.slug` → URL dostu hesaplama adları
- `blog_posts.slug` → URL dostu blog yazısı adları
- `blog_posts.published` + `blog_posts.published_at` → Yayınlanmış yazılar
- `calculations.featured` + `calculations.category_id` → Öne çıkan hesaplamalar
- `feedback.category` + `feedback.read` → Geri bildirim filtreleme

### Sıralama İndeksleri (Ordering Indexes)

- `categories.order_index` → Kategori sıralaması
- `calculations.order_index` → Hesaplama sıralaması
- `blog_posts.created_at` → Blog yazısı tarihi
- `traffic_stats.date` → Günlük istatistikler

## Soft Delete (Yumuşak Silme)

Tüm tablolarda (tek satırlık tablolar hariç) `deleted_at` sütunu bulunur:

```sql
deleted_at DATETIME NULL
```

Bu yapı sayesinde:

- Veriler kalıcı olarak silinmez
- Geri kurtarma mümkündür
- Denetim izi korunur
- İlişkisel bütünlük bozulmaz

## Varsayılan Değerler

| Sütun               | Varsayılan Değer   |
| ------------------- | ------------------ |
| `is_active`         | TRUE               |
| `role`              | 'admin'            |
| `order_index`       | 0                  |
| `published`         | FALSE              |
| `featured`          | FALSE              |
| `read`              | FALSE              |
| `calculation_type`  | 'standard'         |
| `author`            | 'Admin'            |
| `site_name`         | 'FinancialCalcPro' |
| `search_type`       | 'general'          |
| `feedback.category` | 'genel'            |

## Drizzle ORM Yapılandırması

### drizzle.config.ts

```typescript
import { defineConfig } from 'drizzle-kit';

if (!process.env.DATABASE_URL) {
  throw new Error('DATABASE_URL, ensure the database is provisioned');
}

export default defineConfig({
  out: './database/migrations',
  schema: './database/drizzle/schema.ts',
  dialect: 'mysql',
  dbCredentials: {
    url: process.env.DATABASE_URL,
  },
  strict: true,
  verbose: true,
});
```

### Environment Variables (.env)

```env
DATABASE_URL=mysql://username:password@host:port/database_name
```

## Migration Çalıştırma

### Manuel Çalıştırma

```bash
mysql -u username -p database_name < database/migrations/001_initial.sql
```

### Drizzle Kit ile

```bash
# Push schema to database
npx drizzle-kit push:mysql

# Generate migrations
npx drizzle-kit generate:mysql

# Run migrations
npx drizzle-kit migrate
```

## Güvenlik Önerileri

1. **Şifre Hashleme**: Kullanıcı şifreleri düz metin olarak değil, bcrypt ile hashlenmiş olarak saklanmalıdır.

2. **SQL Injection**: Drizzle ORM kullanarak parameterized query'ler kullanın.

3. **Erişim Kontrolü**: Admin tablolarına erişim sınırlandırılmalıdır.

4. **Yedekleme**: Düzenli veritabanı yedeklemesi yapılmalıdır.

5. **SSL/TLS**: Veritabanı bağlantıları şifrelenmelidir.

## Performans Optimizasyonları

1. **İndeksleme**: Sık sorgulanan sütunlar için uygun indeksler oluşturuldu.

2. **JOIN Optimizasyonu**: Yabancı anahtar sütunlarında indeksler mevcut.

3. **Pagination**: OFFSET yerine cursor-based pagination kullanımı önerilir.

4. **Caching**: Sık erişilen veriler için Redis veya benzeri caching çözümü kullanılabilir.

## Versiyon Geçmişi

| Versiyon | Tarih      | Açıklama                        |
| -------- | ---------- | ------------------------------- |
| 1.0.0    | 2026-01-27 | İlk sürüm - MySQL şema tasarımı |

## Kaynaklar

- [MySQL 8.x Documentation](https://dev.mysql.com/doc/refman/8.0/en/)
- [Drizzle ORM Documentation](https://orm.drizzle.team/)
- [MySQL UTF8MB4 Character Set](https://mathiasbynens.be/notes/mysql-utf8mb4)
