/**
 * Centralized React Query key factory.
 *
 * Keep query keys in one place so reads and invalidations stay consistent.
 * Path-based keys are preserved for existing components that rely on the
 * default query function in queryClient.ts.
 */
export const queryKeys = {
  auth: {
    session: ['session'] as const,
  },
  users: {
    all: ['users'] as const,
    detail: (id: string) => ['users', id] as const,
    byUsername: (username: string) => ['users', 'username', username] as const,
  },
  categories: {
    all: ['categories'] as const,
    detail: (id: string) => ['categories', id] as const,
    bySlug: (slug: string) => ['categories', 'slug', slug] as const,
  },
  calculations: {
    all: ['calculations'] as const,
    paginated: (page: number, limit: number, options?: { category?: string; search?: string }) =>
      [
        'calculations',
        'paginated',
        page,
        limit,
        options?.category ?? null,
        options?.search ?? null,
      ] as const,
    detail: (id: string) => ['calculations', id] as const,
    bySlug: (slug: string) => ['calculations', 'slug', slug] as const,
    byCategory: (categoryId: string) => ['calculations', 'category', categoryId] as const,
    recent: (limit: number) => ['calculations', 'recent', limit] as const,
  },
  blogPosts: {
    all: ['blogPosts'] as const,
    detail: (id: string) => ['blogPosts', id] as const,
    bySlug: (slug: string) => ['blogPosts', 'slug', slug] as const,
    recent: (limit: number) => ['blogPosts', 'recent', limit] as const,
    related: (slug: string, limit: number) => ['blogPosts', 'related', slug, limit] as const,
  },
  comments: {
    all: ['comments'] as const,
    byBlogPost: (blogPostId: string) => ['comments', 'blogPost', blogPostId] as const,
  },
  feedback: {
    all: ['feedback'] as const,
  },
  settings: {
    all: ['settings'] as const,
  },
  media: {
    all: ['media'] as const,
  },
  traffic: {
    stats: (days: number) => ['traffic', days] as const,
  },
  search: {
    results: (query: string) => ['search', query] as const,
  },
  admin: {
    dashboardStats: ['/api/admin/dashboard-stats'] as const,
    users: ['/api/admin/users'] as const,
    media: ['/api/admin/media'] as const,
    stories: ['/api/stories/admin/all'] as const,
  },
  newsletter: {
    subscribers: ['/api/newsletter/subscribers'] as const,
    campaigns: ['/api/newsletter/campaigns'] as const,
    campaignStats: ['/api/newsletter/campaigns/stats'] as const,
    queueStats: ['/api/newsletter/queue/stats'] as const,
    redisQueueStats: ['/api/newsletter/queue/redis-stats'] as const,
    taxReminders: ['/api/newsletter/tax-reminders'] as const,
    taxCalendar: ['/api/newsletter/tax-calendar'] as const,
  },
  evds: {
    seriesInfo: ['tcmb-evds', 'series-info'] as const,
    data: (params: { series: string; startDate?: string; endDate?: string; frequency?: string }) =>
      ['tcmb-evds', 'data', params] as const,
  },
  team: {
    publicList: ['/api/team'] as const,
    adminList: ['/api/admin/team'] as const,
  },
  api: {
    settings: ['/api/settings'] as const,
    categories: ['/api/categories'] as const,
    calculations: ['/api/calculations'] as const,
    blog: ['/api/blog'] as const,
    comments: ['/api/comments'] as const,
    feedback: ['/api/feedback'] as const,
    stories: ['/api/stories'] as const,
  },
} as const;

export type QueryKeys = typeof queryKeys;
