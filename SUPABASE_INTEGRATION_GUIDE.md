# Supabase Integration Guide

## Overview

This document outlines the complete Supabase integration for both backend and frontend components of the FinancialCalcPro application.

## Backend Integration

### 1. Database Connection

**File**: `server/database.ts`

- Replaced MySQL connection with Supabase client
- Uses Supabase URL and anonymous key for database operations
- Maintains backward compatibility with existing storage patterns

### 2. Storage Layer

**File**: `server/storage/index.ts`

- Updated to use Supabase client (`pool` from `database.ts`)
- All storage operations now use Supabase queries
- Maintains the same API interface for existing code

### 3. Routes and API

**File**: `server/routes.ts`

- All database operations use Supabase client
- Authentication system integrated with Supabase
- Real-time features available through Supabase Realtime

### 4. Authentication

**File**: `server/lib/auth.ts`

- Supabase authentication integration
- Session management through Supabase
- JWT tokens for API authentication

## Frontend Integration

### 1. Supabase Client

**File**: `client/src/lib/supabase.ts`

- Centralized Supabase client configuration
- Database operations organized by entity type
- Authentication helpers
- Real-time subscriptions
- Storage operations

### 2. Authentication Context

**File**: `client/src/contexts/AuthContext.tsx`

- Updated to use Supabase authentication
- Real-time auth state management
- Session persistence

### 3. Query Management

**File**: `client/src/lib/queryClient.ts`

- Enhanced with Supabase query functions
- Optimized caching and invalidation
- Error handling for Supabase operations

**File**: `client/src/lib/supabaseQueries.ts`

- React Query hooks for all entities
- Optimistic updates
- Automatic cache invalidation
- Type-safe queries

## Database Schema

### Tables

1. **users**
   - id (uuid)
   - username (text)
   - password (text) - legacy field
   - password_hash (text)
   - salt (text)
   - email (text)
   - role (text)
   - is_active (boolean)
   - last_login (timestamp)
   - created_at (timestamp)
   - updated_at (timestamp)

2. **categories**
   - id (uuid)
   - name (text)
   - slug (text)
   - description (text)
   - created_at (timestamp)
   - updated_at (timestamp)

3. **calculations**
   - id (uuid)
   - title (text)
   - slug (text)
   - description (text)
   - category_id (uuid)
   - calculation_type (text)
   - formula (jsonb)
   - inputs (jsonb)
   - outputs (jsonb)
   - is_active (boolean)
   - created_at (timestamp)
   - updated_at (timestamp)

4. **blog_posts**
   - id (uuid)
   - title (text)
   - slug (text)
   - content (text)
   - excerpt (text)
   - category_id (uuid)
   - is_published (boolean)
   - published_at (timestamp)
   - created_at (timestamp)
   - updated_at (timestamp)

5. **comments**
   - id (uuid)
   - blog_post_id (uuid)
   - author_name (text)
   - author_email (text)
   - content (text)
   - is_approved (boolean)
   - created_at (timestamp)

6. **feedback**
   - id (uuid)
   - name (text)
   - email (text)
   - message (text)
   - is_read (boolean)
   - created_at (timestamp)

7. **site_settings**
   - id (uuid)
   - site_name (text)
   - site_slogan (text)
   - contact_email (text)
   - contact_phone (text)
   - contact_address (text)
   - about_text (text)
   - footer_text (text)
   - meta_description (text)
   - created_at (timestamp)
   - updated_at (timestamp)

8. **media**
   - id (uuid)
   - filename (text)
   - path (text)
   - url (text)
   - size (integer)
   - mimetype (text)
   - created_at (timestamp)

9. **traffic_stats**
   - id (uuid)
   - path (text)
   - is_unique (boolean)
   - date (date)
   - created_at (timestamp)

## Real-time Features

### Database Changes

```sql
-- Enable real-time for all tables
ALTER PUBLICATION supabase_realtime ADD TABLE users;
ALTER PUBLICATION supabase_realtime ADD TABLE categories;
ALTER PUBLICATION supabase_realtime ADD TABLE calculations;
ALTER PUBLICATION supabase_realtime ADD TABLE blog_posts;
ALTER PUBLICATION supabase_realtime ADD TABLE comments;
ALTER PUBLICATION supabase_realtime ADD TABLE feedback;
ALTER PUBLICATION supabase_realtime ADD TABLE site_settings;
ALTER PUBLICATION supabase_realtime ADD TABLE media;
ALTER PUBLICATION supabase_realtime ADD TABLE traffic_stats;
```

### Frontend Subscriptions

```typescript
import { realtime } from '../lib/supabase';

// Subscribe to table changes
const subscription = realtime.subscribe('users', (payload) => {
  console.log('User changed:', payload);
});

// Unsubscribe when done
realtime.unsubscribe(subscription);
```

## Storage Integration

### File Upload

```typescript
import { storage } from '../lib/supabase';

// Upload file
const { data } = await storage.upload('media', 'path/to/file.jpg', file);

// Get public URL
const url = storage.getPublicUrl('media', 'path/to/file.jpg');

// Delete file
await storage.delete('media', 'path/to/file.jpg');
```

## Authentication Flow

### Sign In

```typescript
import { auth } from '../lib/supabase';

// Sign in with email and password
const { data } = await auth.signIn('user@example.com', 'password');

// Check session
const session = await auth.getSession();

// Get current user
const user = await auth.getCurrentUser();
```

### Protected Routes

```typescript
import { useAuth } from '../contexts/AuthContext';

function ProtectedComponent() {
  const { user, isAuthenticated } = useAuth();

  if (!isAuthenticated) {
    return <div>Unauthorized</div>;
  }

  return <div>Welcome {user.username}!</div>;
}
```

## Query Examples

### Basic Queries

```typescript
import { useQuery } from '@tanstack/react-query';
import { db } from '../lib/supabase';

// Get all users
const { data: users } = useQuery({
  queryKey: ['users'],
  queryFn: () => db.users.getAll(),
});

// Get user by ID
const { data: user } = useQuery({
  queryKey: ['users', userId],
  queryFn: () => db.users.get(userId),
  enabled: !!userId,
});
```

### Mutations

```typescript
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { db } from '../lib/supabase';

const queryClient = useQueryClient();

const createUserMutation = useMutation({
  mutationFn: (userData) => db.users.create(userData),
  onSuccess: () => {
    queryClient.invalidateQueries({ queryKey: ['users'] });
  },
});
```

## Performance Optimizations

### Caching Strategy

- 5-minute stale time for most queries
- 30-minute garbage collection
- Automatic cache invalidation on mutations
- Optimistic updates for better UX

### Network Optimization

- Online-only network mode
- Retry logic for network failures
- Efficient query patterns
- Pagination for large datasets

## Security Considerations

### Row Level Security (RLS)

All tables should have RLS policies configured in Supabase:

```sql
-- Enable RLS
ALTER TABLE users ENABLE ROW LEVEL SECURITY;

-- Create policies
CREATE POLICY "Users can view own data" ON users
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Admin can manage all users" ON users
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM users u
      WHERE u.id = auth.uid() AND u.role = 'admin'
    )
  );
```

### Authentication

- Use Supabase authentication for all user operations
- Implement proper session management
- Secure sensitive operations with role-based access

## Migration Strategy

### Phase 1: Backend Integration

- [x] Update database connection
- [x] Migrate storage layer
- [x] Update all routes to use Supabase
- [x] Test authentication flow

### Phase 2: Frontend Integration

- [x] Create Supabase client library
- [x] Update authentication context
- [x] Implement React Query hooks
- [x] Update all components to use new queries

### Phase 3: Advanced Features

- [ ] Configure real-time subscriptions
- [ ] Set up storage buckets
- [ ] Implement RLS policies
- [ ] Add performance monitoring

### Phase 4: Production Deployment

- [ ] Configure Supabase environment
- [ ] Set up CI/CD pipeline
- [ ] Monitor performance and errors
- [ ] Optimize based on usage patterns

## Troubleshooting

### Common Issues

1. **Authentication Errors**
   - Check Supabase URL and keys
   - Verify RLS policies
   - Ensure proper session management

2. **Query Performance**
   - Add appropriate indexes
   - Use pagination for large datasets
   - Optimize query patterns

3. **Real-time Issues**
   - Verify publication settings
   - Check subscription logic
   - Monitor connection status

### Debug Tools

```typescript
// Enable Supabase debug mode
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  global: {
    headers: {
      'X-Debug': 'true',
    },
  },
});
```

## Next Steps

1. **Complete RLS Configuration**: Set up proper row-level security policies
2. **Real-time Implementation**: Add real-time subscriptions for dashboard updates
3. **Storage Setup**: Configure Supabase storage buckets for file uploads
4. **Performance Monitoring**: Implement monitoring and alerting
5. **Production Deployment**: Deploy to production environment with proper configuration

## Dependencies

### Backend

- `@supabase/supabase-js`: Supabase client library
- `dotenv`: Environment variable management

### Frontend

- `@supabase/supabase-js`: Supabase client library
- `@tanstack/react-query`: State management and caching
- `react`: React framework

This integration provides a complete Supabase-powered backend and frontend with modern authentication, real-time features, and optimized performance.
