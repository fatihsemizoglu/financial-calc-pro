# MySQL to Supabase Migration Guide

This guide provides a comprehensive, step-by-step process for migrating an existing web application from MySQL to Supabase. Supabase is an open-source Firebase alternative that provides a PostgreSQL database, authentication, real-time subscriptions, and more. This migration involves database schema conversion, data export/import, code updates, and handling authentication.

## Prerequisites

- Existing web application using MySQL database
- Backend framework: Node.js (Express, Fastify) or Python (Flask, Django)
- MySQL database access with export privileges
- Supabase account (free tier available)
- Basic knowledge of PostgreSQL syntax
- Backup of current MySQL database

## Step 1: Assess Current MySQL Schema and Data

### 1.1 Analyze Database Structure

```sql
-- Export schema from MySQL
mysqldump -u [username] -p [database_name] --no-data --routines > schema.sql
```

Review the schema.sql file to understand:

- Tables and their relationships
- Data types used
- Indexes and constraints
- Stored procedures and triggers
- Views and functions

### 1.2 Estimate Data Volume

```sql
-- Check table sizes in MySQL
SELECT
    table_name,
    table_rows,
    data_length / 1024 / 1024 AS data_mb,
    index_length / 1024 / 1024 AS index_mb
FROM information_schema.tables
WHERE table_schema = '[database_name]'
ORDER BY data_length DESC;
```

### 1.3 Identify Authentication Tables

Locate user authentication tables and understand the current auth flow.

## Step 2: Set Up Supabase Project

### 2.1 Create Supabase Project

1. Go to [supabase.com](https://supabase.com) and sign in
2. Click "New Project"
3. Choose organization and project name
4. Select region closest to your users
5. Set database password (save this securely)
6. Wait for project initialization (5-10 minutes)

### 2.2 Configure Project Settings

- **Database**: PostgreSQL 15 (latest stable)
- **Authentication**: Enable email/password auth
- **Storage**: Configure if using file uploads
- **Edge Functions**: Set up if needed for serverless functions

### 2.3 Get Connection Details

From Supabase Dashboard > Settings > Database:

- Host
- Port (5432)
- Database name
- Username
- Password (the one you set)

## Step 3: Convert MySQL Schema to PostgreSQL

### 3.1 Data Type Mapping

Common MySQL to PostgreSQL data type conversions:

| MySQL      | PostgreSQL             | Notes                                    |
| ---------- | ---------------------- | ---------------------------------------- |
| TINYINT    | SMALLINT               |                                          |
| INT        | INTEGER                |                                          |
| BIGINT     | BIGINT                 |                                          |
| VARCHAR(n) | VARCHAR(n)             |                                          |
| TEXT       | TEXT                   |                                          |
| DATETIME   | TIMESTAMP              | PostgreSQL uses TIMESTAMP WITH TIME ZONE |
| TIMESTAMP  | TIMESTAMP              |                                          |
| ENUM       | VARCHAR or custom type | PostgreSQL doesn't have ENUM             |
| JSON       | JSONB                  | Use JSONB for better performance         |

### 3.2 Handle Auto-Increment

MySQL: `AUTO_INCREMENT`
PostgreSQL: `SERIAL` or `GENERATED ALWAYS AS IDENTITY`

```sql
-- MySQL
CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255)
);

-- PostgreSQL
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255)
);
-- OR
CREATE TABLE users (
    id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    name VARCHAR(255)
);
```

### 3.3 Convert Indexes

```sql
-- MySQL
CREATE INDEX idx_name ON table_name (column_name);

-- PostgreSQL (same syntax)
CREATE INDEX idx_name ON table_name (column_name);
```

### 3.4 Handle Foreign Keys

PostgreSQL foreign keys are similar but more strict about data types.

### 3.5 Create PostgreSQL Schema

Manually convert your MySQL schema.sql to PostgreSQL syntax. Use tools like:

- pgloader (for automated conversion)
- Manual conversion with find/replace

Example conversion script:

```sql
-- Convert AUTO_INCREMENT to SERIAL
sed 's/AUTO_INCREMENT/SERIAL/g' schema.sql > postgres_schema.sql

-- Convert ENGINE=InnoDB (remove, PostgreSQL doesn't need)
sed '/ENGINE=InnoDB/d' postgres_schema.sql > temp.sql && mv temp.sql postgres_schema.sql

-- Convert backticks to double quotes for identifiers
sed 's/`/"/g' postgres_schema.sql > temp.sql && mv temp.sql postgres_schema.sql
```

## Step 4: Export Data from MySQL

### 4.1 Export to CSV Format

For each table:

```bash
mysql -u [username] -p[password] -e "SELECT * FROM [table_name]" [database_name] > [table_name].csv
```

Or use mysqldump for SQL format:

```bash
mysqldump -u [username] -p[password] --tab=/path/to/export/dir --fields-terminated-by=',' [database_name] [table_name]
```

### 4.2 Handle Special Data Types

- **BLOB/TEXT**: Ensure proper encoding
- **JSON**: MySQL JSON can be exported as text
- **Dates**: Ensure consistent formatting

### 4.3 Export in Batches for Large Tables

For tables with millions of rows:

```bash
# Export in chunks
mysql -u [username] -p[password] -e "
SELECT * FROM large_table
WHERE id BETWEEN 1 AND 100000
INTO OUTFILE '/path/to/export/large_table_1.csv'
FIELDS TERMINATED BY ','
ENCLOSED BY '\"'
LINES TERMINATED BY '\n';
"
```

## Step 5: Import Data into Supabase

### 5.1 Create Tables in Supabase

Execute your converted PostgreSQL schema in Supabase SQL Editor:

1. Go to Supabase Dashboard > SQL Editor
2. Run your postgres_schema.sql
3. Verify tables are created correctly

### 5.2 Import Data Using pgloader

pgloader is excellent for MySQL to PostgreSQL migration:

```bash
# Install pgloader
# On Ubuntu/Debian:
sudo apt-get install pgloader

# On macOS:
brew install pgloader

# Create migration script
cat > mysql_to_supabase.load << EOF
LOAD DATABASE
     FROM mysql://[mysql_user]:[mysql_password]@[mysql_host]/[mysql_db]
     INTO postgresql://postgres:[supabase_password]@[supabase_host]:5432/postgres

 WITH include drop, create tables, create indexes, reset sequences

  SET work_mem to '16MB', maintenance_work_mem to '512 MB';
EOF

# Run migration
pgloader mysql_to_supabase.load
```

### 5.3 Alternative: Manual CSV Import

For each table:

```sql
-- In Supabase SQL Editor
COPY table_name FROM 's3://your-bucket/table_name.csv'
WITH (FORMAT csv, HEADER true, DELIMITER ',');
```

Or upload CSV files to Supabase Storage and import.

### 5.4 Verify Data Integrity

```sql
-- Compare row counts
SELECT 'users' as table_name, COUNT(*) as row_count FROM users
UNION ALL
SELECT 'posts', COUNT(*) FROM posts
-- Add other tables
```

## Step 6: Update Application Code

### 6.1 Install Supabase Client Libraries

#### Node.js

```bash
npm install @supabase/supabase-js
```

#### Python

```bash
pip install supabase
```

### 6.2 Configure Database Connection

#### Node.js Example

```javascript
// lib/supabase.js
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_ANON_KEY;

export const supabase = createClient(supabaseUrl, supabaseKey);

// For server-side operations (admin)
export const supabaseAdmin = createClient(supabaseUrl, process.env.SUPABASE_SERVICE_ROLE_KEY);
```

#### Python Example

```python
# lib/supabase.py
from supabase import create_client, Client

supabase_url = os.getenv("SUPABASE_URL")
supabase_key = os.getenv("SUPABASE_ANON_KEY")

supabase: Client = create_client(supabase_url, supabase_key)
```

### 6.3 Update Database Queries

#### MySQL Query Example

```javascript
// Old MySQL query
const users = await mysql.query('SELECT * FROM users WHERE active = ?', [true]);
```

#### Supabase Query Example

```javascript
// New Supabase query
const { data: users, error } = await supabase.from('users').select('*').eq('active', true);

if (error) throw error;
```

#### Python Example

```python
# Old SQLAlchemy/MySQL
users = session.query(User).filter(User.active == True).all()

# New Supabase
response = supabase.table('users').select('*').eq('active', True).execute()
users = response.data
```

### 6.4 Implement Authentication

#### Replace Custom Auth with Supabase Auth

```javascript
// Sign up
const { data, error } = await supabase.auth.signUp({
  email: 'user@example.com',
  password: 'password',
});

// Sign in
const { data, error } = await supabase.auth.signInWithPassword({
  email: 'user@example.com',
  password: 'password',
});

// Get current user
const {
  data: { user },
} = await supabase.auth.getUser();

// Sign out
await supabase.auth.signOut();
```

#### Python Example

```python
# Sign up
user = supabase.auth.sign_up(email="user@example.com", password="password")

# Sign in
user = supabase.auth.sign_in_with_password(email="user@example.com", password="password")

# Get user
user = supabase.auth.get_user()

# Sign out
supabase.auth.sign_out()
```

### 6.5 Update API Routes

#### Node.js Express Example

```javascript
// Old route with MySQL
app.get('/api/users', async (req, res) => {
  try {
    const [users] = await mysql.query('SELECT * FROM users');
    res.json(users);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// New route with Supabase
app.get('/api/users', async (req, res) => {
  try {
    const { data: users, error } = await supabase.from('users').select('*');

    if (error) throw error;
    res.json(users);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});
```

### 6.6 Handle Real-time Subscriptions (Optional)

```javascript
// Real-time updates
const channel = supabase
  .channel('table_changes')
  .on(
    'postgres_changes',
    {
      event: '*',
      schema: 'public',
      table: 'users',
    },
    (payload) => {
      console.log('Change received!', payload);
    },
  )
  .subscribe();
```

## Step 7: Handle Schema Differences and Challenges

### 7.1 Case Sensitivity

- MySQL table/column names are case-insensitive on Windows, case-sensitive on Linux
- PostgreSQL identifiers are case-sensitive when quoted, case-insensitive when not
- Recommendation: Use lowercase names without quotes for consistency

### 7.2 Data Type Precision

- PostgreSQL NUMERIC type has higher precision than MySQL DECIMAL
- Adjust column sizes if necessary

### 7.3 Full-Text Search

```sql
-- PostgreSQL full-text search
CREATE INDEX idx_content_fts ON posts USING gin(to_tsvector('english', content));

-- Query
SELECT * FROM posts WHERE to_tsvector('english', content) @@ to_tsquery('english', 'search term');
```

### 7.4 JSON Handling

```sql
-- PostgreSQL JSONB operations
SELECT * FROM users WHERE metadata->>'role' = 'admin';
UPDATE users SET metadata = metadata || '{"last_login": "2024-01-01"}';
```

### 7.5 Performance Optimizations

- Use appropriate indexes for PostgreSQL
- Consider partitioning for large tables
- Use connection pooling (pgBouncer in Supabase)

## Step 8: Testing and Validation

### 8.1 Unit Tests

Update database-related tests to use Supabase client.

### 8.2 Integration Tests

- Test authentication flows
- Test CRUD operations
- Test data integrity

### 8.3 Performance Testing

- Compare query performance
- Test concurrent connections
- Monitor Supabase usage metrics

### 8.4 Data Validation

```sql
-- Compare data integrity
SELECT COUNT(*) FROM users; -- Should match MySQL count

-- Spot check random records
SELECT * FROM users ORDER BY RANDOM() LIMIT 5;
```

## Step 9: Deployment and Monitoring

### 9.1 Environment Variables

Update production environment:

```
SUPABASE_URL=your-project-url
SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
```

### 9.2 Update Deployment Scripts

Modify Docker files, CI/CD pipelines to use new environment variables.

### 9.3 Monitoring

- Use Supabase Dashboard for database monitoring
- Set up alerts for performance issues
- Monitor authentication metrics

## Step 10: Rollback Plan

### 10.1 Keep MySQL Database

Maintain MySQL database as backup during transition period.

### 10.2 Dual-Write Strategy

Implement dual-write to both MySQL and Supabase during migration:

```javascript
// Write to both databases temporarily
async function createUser(userData) {
  // Write to MySQL
  await mysql.query('INSERT INTO users SET ?', userData);

  // Write to Supabase
  await supabase.from('users').insert(userData);
}
```

### 10.3 Gradual Migration

Migrate features incrementally rather than all at once.

## Common Challenges and Solutions

### Challenge 1: Large Dataset Migration

**Solution**: Use pgloader with batch processing, or migrate in chunks with downtime windows.

### Challenge 2: Complex Stored Procedures

**Solution**: Rewrite MySQL stored procedures as PostgreSQL functions, or move logic to application code.

### Challenge 3: Authentication Integration

**Solution**: Supabase Auth provides JWT tokens; update middleware to validate Supabase tokens.

### Challenge 4: Real-time Features

**Solution**: Use Supabase real-time subscriptions instead of custom WebSocket implementations.

### Challenge 5: Cost Management

**Solution**: Monitor Supabase usage; optimize queries; consider Supabase Pro plan for higher limits.

## Additional Resources

- [Supabase Documentation](https://supabase.com/docs)
- [PostgreSQL Documentation](https://www.postgresql.org/docs/)
- [pgloader Documentation](https://pgloader.readthedocs.io/)
- [Supabase Migration Guide](https://supabase.com/docs/guides/migrations)
- [MySQL to PostgreSQL Migration Tools](https://wiki.postgresql.org/wiki/Converting_from_other_Databases_to_PostgreSQL)

## Conclusion

Migrating from MySQL to Supabase involves careful planning, data migration, and code updates. The benefits include managed PostgreSQL database, built-in authentication, real-time capabilities, and reduced operational overhead. Test thoroughly and have a rollback plan before going live with the migration.
