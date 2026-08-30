// MySQL Backend API Client
// This replaces Supabase with direct API calls to our backend

let API_BASE_URL = import.meta.env.VITE_API_URL;

// In-memory access token store. The server also sets HttpOnly cookies for
// session continuity; avoid localStorage persistence to reduce XSS blast radius.
let inMemoryAccessToken: string | null = null;

const ACCESS_TOKEN_KEY = 'fc_access_token';

function clearLegacyStoredToken() {
  if (typeof window === 'undefined') return;
  try {
    localStorage.removeItem(ACCESS_TOKEN_KEY);
  } catch {
    // Ignore storage errors (e.g. private mode)
  }
}

export function setAccessToken(token: string | null) {
  inMemoryAccessToken = token;
  clearLegacyStoredToken();
}

export function getAccessToken(): string | null {
  return inMemoryAccessToken;
}

// Log environment for debugging
if (typeof window !== 'undefined') {
  const isDev = !import.meta.env.PROD;
  if (isDev || import.meta.env.VITE_API_URL?.includes('localhost')) {
    console.debug('[API Client] Environment:', {
      VITE_API_URL: import.meta.env.VITE_API_URL,
      isProd: import.meta.env.PROD,
      nodeEnv: import.meta.env.NODE_ENV,
    });
  }
}

// Handle development and localhost cases
if (
  import.meta.env.VITE_API_URL === 'http://localhost:5555' ||
  import.meta.env.VITE_API_URL === '/api' ||
  !import.meta.env.VITE_API_URL
) {
  API_BASE_URL = '/api';
} else {
  // For production, check if we're on the same origin to avoid CORS issues
  if (typeof window !== 'undefined') {
    try {
      const apiUrl = new URL(import.meta.env.VITE_API_URL);
      const currentUrl = new URL(window.location.href);
      // If same origin, use relative path from root
      if (apiUrl.origin === currentUrl.origin) {
        API_BASE_URL = apiUrl.pathname;
        // Ensure it starts with /
        if (!API_BASE_URL.startsWith('/')) {
          API_BASE_URL = '/' + API_BASE_URL;
        }
      }
    } catch (e) {
      // If URL parsing fails, use the absolute URL as fallback
      console.warn('[API Client] Failed to parse VITE_API_URL:', e);
    }
  }
}
// Remove any trailing slashes
API_BASE_URL = API_BASE_URL.replace(/\/+$/, '');

// Helper function to handle API responses
async function handleResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: 'Unknown error' }));
    throw new Error(error.error || error.message || 'Request failed');
  }
  return response.json();
}

// Get auth headers
function getAuthHeaders(): HeadersInit {
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
  };

  const token = getAccessToken();
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const csrfToken = getCookie('_csrf');
  if (csrfToken) {
    headers['X-CSRF-Token'] = csrfToken;
  }

  return headers;
}

function getCookie(name: string): string | null {
  if (typeof document === 'undefined') return null;
  const match = document.cookie.match(new RegExp(`(?:^|; )${name}=([^;]*)`));
  return match?.[1] ? decodeURIComponent(match[1]) : null;
}

// Types
export interface UserData {
  id: string;
  username: string;
  email?: string;
  role: string;
  is_active: boolean;
  last_login?: string;
  created_at: string;
}

export interface CategoryData {
  id: string;
  name: string;
  slug: string;
  description?: string;
  icon?: string;
  color?: string;
  parent_id?: string;
  order?: number;
  sort_order?: number;
  is_active?: boolean;
  metaTitle?: string | null;
  metaDescription?: string | null;
  keywords?: string | null;
  createdAt?: string;
  updatedAt?: string;
  created_at?: string;
}

export interface CalculationData {
  id: string;
  categoryId: string;
  title: string;
  slug: string;
  description?: string | null;
  calculationType?: string | null;
  formula?: string;
  fields?: string;
  explanation?: string | null;
  exampleData?: string | null;
  showJournalEntry?: boolean | null;
  journalTemplate?: string | null;
  featured?: boolean | null;
  order?: number | null;
  createdAt?: string | null;
  updatedAt?: string | null;
  customHtml?: string | null;
  pythonCode?: string | null;
  outputTemplate?: string | null;
  metaTitle?: string | null;
  metaDescription?: string | null;
  keywords?: string | null;
  badge?: string | null;
  mainImage?: string | null;
  layoutType?: string | null;
  viewCount?: number;
  category?: string;
  faq?: Array<{ question: string; answer: string }> | null;
}

// ===== Kullanıcı verisi (favoriler / geçmiş) =====
export interface UserFavorite {
  id: string;
  calculationId: string;
  createdAt: string;
  calculation: {
    id: string;
    title: string;
    slug: string;
    description?: string | null;
    imageUrl?: string | null;
  } | null;
}

export interface UserHistoryEntry {
  id: string;
  calculationId: string;
  inputs?: Record<string, string | number> | null;
  results?: Record<string, string | number> | null;
  createdAt: string;
  calculation: { id: string; title: string; slug: string } | null;
}

export interface CalculationComment {
  id: string;
  calculationId?: string;
  rating?: number | null;
  authorName: string;
  content: string;
  createdAt: string;
}

export interface BlogPostData {
  id: string;
  title: string;
  slug: string;
  excerpt?: string | null;
  content?: string;
  featuredImage?: string | null;
  category_id?: string;
  tags?: string[] | null;
  published: boolean | null;
  published_at?: string | null;
  author?: string | null;
  viewCount: number;
  created_at?: string;
  createdAt?: string;
  updatedAt?: string | null;
  updated_at?: string | null;
  category?: string | null;
  categorySlug?: string | null;
  badge?: string | null;
  featured?: boolean | null;
}

export interface CommentData {
  id: string;
  blog_post_id: string;
  author_name: string;
  author_email?: string;
  content: string;
  is_approved: boolean;
  parent_id?: string;
  created_at: string;
}

export interface FeedbackData {
  id: string;
  type: 'bug' | 'suggestion' | 'question' | 'other';
  name?: string;
  email?: string;
  message: string;
  is_read: boolean;
  created_at: string;
}

export interface MediaData {
  id: string;
  filename: string;
  url: string;
  type: string;
  size: number;
  uploaded_by?: string;
  created_at: string;
}

export interface SiteSettingsData {
  id: string;
  site_name: string;
  site_description?: string;
  logo_url?: string;
  favicon_url?: string;
  contact_email?: string;
  maintenance_mode: boolean;
  created_at: string;
}

// Auth API
export const auth = {
  login: async (username: string, password: string) => {
    const response = await fetch(`${API_BASE_URL}/admin/login`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({ username, password }),
      credentials: 'include',
    });
    const data = await handleResponse<any>(response);
    if (data.accessToken) {
      setAccessToken(data.accessToken);
    }
    return data;
  },

  logout: async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/auth/logout`, {
        method: 'POST',
        headers: getAuthHeaders(),
        credentials: 'include',
      });
      return handleResponse(response);
    } finally {
      setAccessToken(null);
    }
  },

  getSession: async () => {
    try {
      // Avoid an expected 401 request (and noisy browser console message)
      // when there is clearly no client-side access token to check.
      if (!getAccessToken()) return null;

      const response = await fetch(`${API_BASE_URL}/auth/me`, {
        headers: getAuthHeaders(),
        credentials: 'include',
      });
      if (!response.ok) return null;
      return handleResponse<UserData>(response);
    } catch {
      return null;
    }
  },

  changePassword: async (currentPassword: string, newPassword: string) => {
    const response = await fetch(`${API_BASE_URL}/auth/change-password`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({ currentPassword, newPassword }),
      credentials: 'include',
    });
    return handleResponse<{ success: boolean }>(response);
  },

  verify2FA: async (tempToken: string, code: string) => {
    const response = await fetch(`${API_BASE_URL}/admin/2fa/verify-login`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({ tempToken, code }),
      credentials: 'include',
    });
    const data = await handleResponse<{
      success: boolean;
      accessToken?: string;
      user: UserData;
    }>(response);
    if (data.accessToken) {
      setAccessToken(data.accessToken);
    }
    return data;
  },

  get2FAStatus: async () => {
    const response = await fetch(`${API_BASE_URL}/admin/2fa/status`, {
      headers: getAuthHeaders(),
      credentials: 'include',
    });
    return handleResponse<{ enabled: boolean; userId: string }>(response);
  },

  setup2FA: async () => {
    const response = await fetch(`${API_BASE_URL}/admin/2fa/setup`, {
      method: 'POST',
      headers: getAuthHeaders(),
      credentials: 'include',
    });
    return handleResponse<{ secret: string; qrCode: string; backupCodes: string[] }>(response);
  },

  enable2FA: async (code: string) => {
    const response = await fetch(`${API_BASE_URL}/admin/2fa/enable`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({ code }),
      credentials: 'include',
    });
    return handleResponse<{ success: boolean; message: string }>(response);
  },

  disable2FA: async (password: string) => {
    const response = await fetch(`${API_BASE_URL}/admin/2fa/disable`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({ password }),
      credentials: 'include',
    });
    return handleResponse<{ success: boolean; message: string }>(response);
  },
};

// Database API
export interface BankOffer {
  id: string;
  bankName: string;
  productType: string;
  displayName?: string | null;
  /** Yıllık faiz/getiri oranı (%) */
  interestRate: number;
  maxTermMonths?: number | null;
  note?: string | null;
  affiliateUrl?: string | null;
  logoUrl?: string | null;
  isActive: boolean;
  sortOrder: number;
}

export interface LegalUpdate {
  id: string;
  title: string;
  description: string;
  category: string;
  effectiveDate: string;
  url?: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt?: string | null;
}

export interface ApiKeyInfo {
  id: string;
  name: string;
  keyPrefix: string;
  isActive: boolean;
  lastUsedAt: string | null;
  notes?: string | null;
  createdAt: string;
}

export interface NotificationPreferences {
  push_enabled?: boolean;
  cat_central_bank?: boolean;
  cat_tax_reminders?: boolean;
  cat_legal_updates?: boolean;
  cat_market_news?: boolean;
  cat_calculation_updates?: boolean;
  cat_blog_posts?: boolean;
  cat_marketing?: boolean;
  quiet_hours_enabled?: boolean;
  quiet_hours_start?: string;
  quiet_hours_end?: string;
  timezone?: string;
}

export const db = {
  // Users
  users: {
    get: async (id: string) => {
      const response = await fetch(`${API_BASE_URL}/users/${id}`, {
        headers: getAuthHeaders(),
      });
      return handleResponse<UserData>(response);
    },

    getByUsername: async (username: string) => {
      const response = await fetch(`${API_BASE_URL}/users/username/${username}`, {
        headers: getAuthHeaders(),
      });
      return handleResponse<UserData>(response);
    },

    getAll: async () => {
      const response = await fetch(`${API_BASE_URL}/users`, {
        headers: getAuthHeaders(),
      });
      return handleResponse<UserData[]>(response);
    },

    create: async (userData: Partial<UserData>) => {
      const response = await fetch(`${API_BASE_URL}/users`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(userData),
      });
      return handleResponse<UserData>(response);
    },

    update: async (id: string, updates: Partial<UserData>) => {
      const response = await fetch(`${API_BASE_URL}/users/${id}`, {
        method: 'PATCH',
        headers: getAuthHeaders(),
        body: JSON.stringify(updates),
      });
      return handleResponse<UserData>(response);
    },

    delete: async (id: string) => {
      const response = await fetch(`${API_BASE_URL}/users/${id}`, {
        method: 'DELETE',
        headers: getAuthHeaders(),
      });
      return handleResponse(response);
    },

    resetPassword: async (id: string, newPassword: string) => {
      const response = await fetch(`${API_BASE_URL}/users/${id}/reset-password`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({ newPassword }),
      });
      return handleResponse<{ success: boolean; user: { id: string; username: string } }>(response);
    },
  },

  // Categories
  categories: {
    getAll: async () => {
      const response = await fetch(`${API_BASE_URL}/categories`);
      return handleResponse<CategoryData[]>(response);
    },

    getById: async (id: string) => {
      const response = await fetch(`${API_BASE_URL}/categories/${id}`);
      return handleResponse<CategoryData>(response);
    },

    getBySlug: async (slug: string) => {
      const response = await fetch(`${API_BASE_URL}/categories/${slug}`);
      return handleResponse<CategoryData>(response);
    },

    create: async (categoryData: Partial<CategoryData>) => {
      const response = await fetch(`${API_BASE_URL}/categories`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(categoryData),
      });
      return handleResponse<CategoryData>(response);
    },

    update: async (id: string, updates: Partial<CategoryData>) => {
      const response = await fetch(`${API_BASE_URL}/categories/${id}`, {
        method: 'PATCH',
        headers: getAuthHeaders(),
        body: JSON.stringify(updates),
      });
      return handleResponse<CategoryData>(response);
    },

    delete: async (id: string) => {
      const response = await fetch(`${API_BASE_URL}/categories/${id}`, {
        method: 'DELETE',
        headers: getAuthHeaders(),
      });
      return handleResponse(response);
    },
  },

  // Calculations
  calculations: {
    getAll: async () => {
      const response = await fetch(`${API_BASE_URL}/calculations?summary=true&limit=100`);
      const result = await handleResponse<
        CalculationData[] | { data: CalculationData[]; total: number; page: number; limit: number }
      >(response);
      return Array.isArray(result) ? result : result.data;
    },

    getPaginated: async (
      page: number = 1,
      limit: number = 12,
      options?: { category?: string; search?: string },
    ) => {
      const params = new URLSearchParams({
        page: String(page),
        limit: String(limit),
        summary: 'true',
      });
      if (options?.category && options.category !== 'all') {
        params.set('category', options.category);
      }
      if (options?.search) {
        params.set('search', options.search);
      }
      const response = await fetch(`${API_BASE_URL}/calculations?${params.toString()}`);
      return handleResponse<{
        data: CalculationData[];
        total: number;
        page: number;
        limit: number;
      }>(response);
    },

    getById: async (id: string) => {
      const response = await fetch(`${API_BASE_URL}/calculations/${id}`);
      return handleResponse<CalculationData>(response);
    },

    getBySlug: async (slug: string) => {
      const response = await fetch(`${API_BASE_URL}/calculations/${slug}`);
      return handleResponse<CalculationData>(response);
    },

    getByCategory: async (categoryId: string) => {
      const response = await fetch(
        `${API_BASE_URL}/calculations/by-category-id/${categoryId}?summary=true`,
      );
      return handleResponse<CalculationData[]>(response);
    },

    getRecent: async (limit: number = 6) => {
      const response = await fetch(
        `${API_BASE_URL}/calculations/recent?summary=true&limit=${limit}`,
      );
      return handleResponse<CalculationData[]>(response);
    },

    create: async (calculationData: Partial<CalculationData>) => {
      const response = await fetch(`${API_BASE_URL}/calculations`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(calculationData),
      });
      return handleResponse<CalculationData>(response);
    },

    update: async (id: string, updates: Partial<CalculationData>) => {
      const response = await fetch(`${API_BASE_URL}/calculations/${id}`, {
        method: 'PATCH',
        headers: getAuthHeaders(),
        body: JSON.stringify(updates),
      });
      return handleResponse<CalculationData>(response);
    },

    delete: async (id: string) => {
      const response = await fetch(`${API_BASE_URL}/calculations/${id}`, {
        method: 'DELETE',
        headers: getAuthHeaders(),
      });
      return handleResponse(response);
    },
  },

  // Blog Posts
  blogPosts: {
    getAll: async () => {
      const response = await fetch(`${API_BASE_URL}/blog`);
      const result = await handleResponse<
        BlogPostData[] | { data: BlogPostData[]; total?: number; page?: number; limit?: number }
      >(response);
      // Express returns a paginated { data: [...] } envelope while the Vercel
      // serverless returns a plain array — normalize to an array (as in
      // calculations.getAll) so both backends satisfy array consumers.
      return Array.isArray(result) ? result : result.data || [];
    },

    getById: async (id: string) => {
      const response = await fetch(`${API_BASE_URL}/blog/${id}`);
      return handleResponse<BlogPostData>(response);
    },

    getBySlug: async (slug: string) => {
      const response = await fetch(`${API_BASE_URL}/blog/${slug}`);
      return handleResponse<BlogPostData>(response);
    },

    getRecent: async (limit: number = 3) => {
      const response = await fetch(`${API_BASE_URL}/blog/recent?limit=${limit}`);
      return handleResponse<BlogPostData[]>(response);
    },

    getRelated: async (slug: string, limit: number = 5) => {
      const response = await fetch(`${API_BASE_URL}/blog/related/${slug}?limit=${limit}`);
      return handleResponse<BlogPostData[]>(response);
    },

    create: async (blogData: Partial<BlogPostData>) => {
      const response = await fetch(`${API_BASE_URL}/blog`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(blogData),
      });
      return handleResponse<BlogPostData>(response);
    },

    update: async (id: string, updates: Partial<BlogPostData>) => {
      const response = await fetch(`${API_BASE_URL}/blog/${id}`, {
        method: 'PATCH',
        headers: getAuthHeaders(),
        body: JSON.stringify(updates),
      });
      return handleResponse<BlogPostData>(response);
    },

    delete: async (id: string) => {
      const response = await fetch(`${API_BASE_URL}/blog/${id}`, {
        method: 'DELETE',
        headers: getAuthHeaders(),
      });
      return handleResponse(response);
    },
  },

  // Comments
  comments: {
    getByCalculation: async (slug: string) => {
      const response = await fetch(`${API_BASE_URL}/comments/calculation/${slug}`);
      return handleResponse<{
        comments: CalculationComment[];
        rating: { average: number | null; count: number };
      }>(response);
    },

    createForCalculation: async (data: {
      calculationId: string;
      rating?: number;
      authorName: string;
      authorEmail: string;
      content: string;
    }) => {
      const response = await fetch(`${API_BASE_URL}/comments`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      return handleResponse<CalculationComment>(response);
    },

    getAll: async () => {
      const response = await fetch(`${API_BASE_URL}/comments`, {
        headers: getAuthHeaders(),
      });
      return handleResponse<CommentData[]>(response);
    },

    getByBlogPost: async (blogPostId: string) => {
      const response = await fetch(`${API_BASE_URL}/comments/${blogPostId}`);
      return handleResponse<CommentData[]>(response);
    },

    create: async (commentData: Partial<CommentData>) => {
      const response = await fetch(`${API_BASE_URL}/comments`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(commentData),
      });
      return handleResponse<CommentData>(response);
    },

    approve: async (id: string) => {
      const response = await fetch(`${API_BASE_URL}/comments/${id}/approve`, {
        method: 'PATCH',
        headers: getAuthHeaders(),
      });
      return handleResponse<CommentData>(response);
    },

    delete: async (id: string) => {
      const response = await fetch(`${API_BASE_URL}/comments/${id}`, {
        method: 'DELETE',
        headers: getAuthHeaders(),
      });
      return handleResponse(response);
    },
  },

  // Feedback
  feedback: {
    getAll: async () => {
      const response = await fetch(`${API_BASE_URL}/feedback`, {
        headers: getAuthHeaders(),
      });
      return handleResponse<FeedbackData[]>(response);
    },

    create: async (feedbackData: Partial<FeedbackData>) => {
      const response = await fetch(`${API_BASE_URL}/feedback`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(feedbackData),
      });
      return handleResponse<FeedbackData>(response);
    },

    markAsRead: async (id: string) => {
      const response = await fetch(`${API_BASE_URL}/feedback/${id}/read`, {
        method: 'PATCH',
        headers: getAuthHeaders(),
      });
      return handleResponse<FeedbackData>(response);
    },

    delete: async (id: string) => {
      const response = await fetch(`${API_BASE_URL}/feedback/${id}`, {
        method: 'DELETE',
        headers: getAuthHeaders(),
      });
      return handleResponse(response);
    },
  },

  // Settings
  settings: {
    get: async () => {
      const response = await fetch(`${API_BASE_URL}/settings`);
      return handleResponse<SiteSettingsData>(response);
    },

    update: async (updates: Partial<SiteSettingsData>) => {
      const response = await fetch(`${API_BASE_URL}/settings`, {
        method: 'PATCH',
        headers: getAuthHeaders(),
        body: JSON.stringify(updates),
      });
      return handleResponse<SiteSettingsData>(response);
    },
  },

  // Media
  media: {
    getAll: async () => {
      const response = await fetch(`${API_BASE_URL}/media`, {
        headers: getAuthHeaders(),
      });
      return handleResponse<MediaData[]>(response);
    },

    create: async (formData: FormData) => {
      const response = await fetch(`${API_BASE_URL}/media`, {
        method: 'POST',
        headers: {
          ...getAuthHeaders(),
        },
        body: formData,
      });
      return handleResponse<MediaData>(response);
    },

    delete: async (id: string) => {
      const response = await fetch(`${API_BASE_URL}/media/${id}`, {
        method: 'DELETE',
        headers: getAuthHeaders(),
      });
      return handleResponse(response);
    },
  },

  // Traffic
  traffic: {
    getStats: async (days: number = 30) => {
      const response = await fetch(`${API_BASE_URL}/traffic?days=${days}`, {
        headers: getAuthHeaders(),
      });
      return handleResponse(response);
    },

    increment: async (path: string, isUnique: boolean = false) => {
      const response = await fetch(`${API_BASE_URL}/traffic/increment`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ path, isUnique }),
      });
      return handleResponse(response);
    },
  },

  // Search
  search: {
    search: async (query: string) => {
      const response = await fetch(`${API_BASE_URL}/search/${encodeURIComponent(query)}`);
      return handleResponse<{ calculations: CalculationData[]; blogs: BlogPostData[] }>(response);
    },
  },

  // TCMB EVDS
  evds: {
    getSeriesInfo: async () => {
      const response = await fetch(`${API_BASE_URL}/tcmb-evds/series-info`);
      return handleResponse<{
        knownSeries: Array<{
          id: string;
          name: string;
          topic: string;
          frequency: string;
          unit: string;
        }>;
      }>(response);
    },

    getData: async (params: {
      series: string;
      startDate?: string;
      endDate?: string;
      frequency?: string;
    }) => {
      const query = new URLSearchParams();
      query.set('series', params.series);
      if (params.startDate) query.set('startDate', params.startDate);
      if (params.endDate) query.set('endDate', params.endDate);
      if (params.frequency) query.set('frequency', params.frequency);
      const response = await fetch(`${API_BASE_URL}/tcmb-evds/data?${query.toString()}`);
      return handleResponse<{
        series: Array<{
          serieId: string;
          serieName: string;
          data: Array<{ date: string; value: number | null }>;
        }>;
        startDate: string;
        endDate: string;
      }>(response);
    },
  },

  // Banka teklifleri (gelir modeli — oran karşılaştırma + affiliate)
  bankOffers: {
    list: async (product?: string) => {
      const url = product
        ? `${API_BASE_URL}/bank-offers?product=${encodeURIComponent(product)}`
        : `${API_BASE_URL}/bank-offers`;
      const response = await fetch(url);
      return handleResponse<{ offers: BankOffer[] }>(response);
    },
    adminListAll: async () => {
      const response = await fetch(`${API_BASE_URL}/admin/bank-offers`, {
        headers: getAuthHeaders(),
        credentials: 'include',
      });
      return handleResponse<{ offers: BankOffer[] }>(response);
    },
    create: async (data: Partial<BankOffer>) => {
      const response = await fetch(`${API_BASE_URL}/admin/bank-offers`, {
        method: 'POST',
        headers: getAuthHeaders(),
        credentials: 'include',
        body: JSON.stringify(data),
      });
      return handleResponse<{ offer: BankOffer }>(response);
    },
    update: async (id: string, data: Partial<BankOffer>) => {
      const response = await fetch(`${API_BASE_URL}/admin/bank-offers/${id}`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        credentials: 'include',
        body: JSON.stringify(data),
      });
      return handleResponse<{ offer: BankOffer }>(response);
    },
    remove: async (id: string) => {
      const response = await fetch(`${API_BASE_URL}/admin/bank-offers/${id}`, {
        method: 'DELETE',
        headers: getAuthHeaders(),
        credentials: 'include',
      });
      return handleResponse<{ ok: boolean }>(response);
    },
  },

  // Yasal güncellemeler (LegalUpdateBanner kaynağı — DB tabanlı)
  legalUpdates: {
    latest: async (limit = 5, category?: string) => {
      const params = new URLSearchParams({ limit: String(limit) });
      if (category) params.set('category', category);
      const response = await fetch(`${API_BASE_URL}/legal-updates/latest?${params.toString()}`);
      return handleResponse<{ data: LegalUpdate[] }>(response);
    },
    adminListAll: async () => {
      const response = await fetch(`${API_BASE_URL}/admin/legal-updates`, {
        headers: getAuthHeaders(),
        credentials: 'include',
      });
      return handleResponse<{ updates: LegalUpdate[] }>(response);
    },
    create: async (data: Partial<LegalUpdate>) => {
      const response = await fetch(`${API_BASE_URL}/admin/legal-updates`, {
        method: 'POST',
        headers: getAuthHeaders(),
        credentials: 'include',
        body: JSON.stringify(data),
      });
      return handleResponse<{ update: LegalUpdate }>(response);
    },
    update: async (id: string, data: Partial<LegalUpdate>) => {
      const response = await fetch(`${API_BASE_URL}/admin/legal-updates/${id}`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        credentials: 'include',
        body: JSON.stringify(data),
      });
      return handleResponse<{ update: LegalUpdate }>(response);
    },
    remove: async (id: string) => {
      const response = await fetch(`${API_BASE_URL}/admin/legal-updates/${id}`, {
        method: 'DELETE',
        headers: getAuthHeaders(),
        credentials: 'include',
      });
      return handleResponse<{ ok: boolean }>(response);
    },
  },

  // API anahtarları (Kamuya Açık API yönetimi)
  apiKeys: {
    list: async () => {
      const response = await fetch(`${API_BASE_URL}/admin/api-keys`, {
        headers: getAuthHeaders(),
        credentials: 'include',
      });
      return handleResponse<{ keys: ApiKeyInfo[] }>(response);
    },
    create: async (data: { name: string; notes?: string }) => {
      const response = await fetch(`${API_BASE_URL}/admin/api-keys`, {
        method: 'POST',
        headers: getAuthHeaders(),
        credentials: 'include',
        body: JSON.stringify(data),
      });
      return handleResponse<{ key: string; apiKey: ApiKeyInfo }>(response);
    },
    update: async (id: string, data: Partial<Pick<ApiKeyInfo, 'name' | 'isActive' | 'notes'>>) => {
      const response = await fetch(`${API_BASE_URL}/admin/api-keys/${id}`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        credentials: 'include',
        body: JSON.stringify(data),
      });
      return handleResponse<{ apiKey: ApiKeyInfo }>(response);
    },
    remove: async (id: string) => {
      const response = await fetch(`${API_BASE_URL}/admin/api-keys/${id}`, {
        method: 'DELETE',
        headers: getAuthHeaders(),
        credentials: 'include',
      });
      return handleResponse<{ ok: boolean }>(response);
    },
  },

  // Notifications (push)
  notifications: {
    getHealth: async () => {
      const response = await fetch(`${API_BASE_URL}/notifications/health`);
      return handleResponse<{ pushEnabled: boolean; vapidConfigured: boolean }>(response);
    },

    getVapidPublicKey: async () => {
      const response = await fetch(`${API_BASE_URL}/notifications/vapid-public-key`);
      return handleResponse<{ publicKey: string }>(response);
    },

    subscribe: async (data: {
      endpoint: string;
      p256dh: string;
      auth: string;
      userAgent?: string;
      deviceLabel?: string;
    }) => {
      const response = await fetch(`${API_BASE_URL}/notifications/subscribe`, {
        method: 'POST',
        headers: getAuthHeaders(),
        credentials: 'include',
        body: JSON.stringify(data),
      });
      return handleResponse<{ success: boolean; subscriptionId: string }>(response);
    },

    unsubscribe: async (endpoint: string) => {
      const response = await fetch(
        `${API_BASE_URL}/notifications/subscribe?endpoint=${encodeURIComponent(endpoint)}`,
        {
          method: 'DELETE',
          headers: getAuthHeaders(),
          credentials: 'include',
        },
      );
      return handleResponse<{ success: boolean }>(response);
    },

    getPreferences: async () => {
      const response = await fetch(`${API_BASE_URL}/notifications/preferences`, {
        headers: getAuthHeaders(),
        credentials: 'include',
      });
      return handleResponse<NotificationPreferences>(response);
    },

    savePreferences: async (
      prefs: Partial<NotificationPreferences>,
    ): Promise<NotificationPreferences> => {
      const response = await fetch(`${API_BASE_URL}/notifications/preferences`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        credentials: 'include',
        body: JSON.stringify(prefs),
      });
      return handleResponse<NotificationPreferences>(response);
    },
  },
  // Programmatik SEO landing sayfaları (/hesapla/:slug)
  seoLandings: {
    getBySlug: async (slug: string) => {
      const response = await fetch(`${API_BASE_URL}/seo-landings/${slug}`);
      return handleResponse<{
        landing: {
          id: string;
          slug: string;
          title: string;
          metaTitle: string | null;
          metaDescription: string | null;
          intro: string | null;
          calculationId: string;
          defaultInputs: Record<string, string>;
          faq: Array<{ question: string; answer: string }> | null;
          updatedAt: string;
          calculation: {
            id: string;
            slug: string;
            title: string;
            fields: string;
            formula: string;
            calculationType: string;
          };
        };
      }>(response);
    },
    list: async () => {
      const response = await fetch(`${API_BASE_URL}/seo-landings`);
      return handleResponse<{
        landings: Array<{
          slug: string;
          title: string;
          metaDescription: string | null;
          updatedAt: string;
        }>;
      }>(response);
    },
  },

  // Kullanıcı verisi — favoriler + hesap geçmişi
  userData: {
    favorites: {
      list: async () => {
        const response = await fetch(`${API_BASE_URL}/user/favorites`, {
          headers: getAuthHeaders(),
          credentials: 'include',
        });
        return handleResponse<{ favorites: UserFavorite[] }>(response);
      },
      toggle: async (calculationId: string) => {
        const response = await fetch(`${API_BASE_URL}/user/favorites/toggle`, {
          method: 'POST',
          headers: getAuthHeaders(),
          credentials: 'include',
          body: JSON.stringify({ calculationId }),
        });
        return handleResponse<{ favorited: boolean; id?: string }>(response);
      },
    },
    history: {
      list: async (calculationId?: string, limit: number = 20) => {
        const params = new URLSearchParams();
        if (calculationId) params.set('calculationId', calculationId);
        params.set('limit', String(limit));
        const response = await fetch(`${API_BASE_URL}/user/history?${params.toString()}`, {
          headers: getAuthHeaders(),
          credentials: 'include',
        });
        return handleResponse<{ history: UserHistoryEntry[] }>(response);
      },
      save: async (data: {
        calculationId: string;
        inputs?: Record<string, string | number>;
        results?: Record<string, string | number>;
      }) => {
        const response = await fetch(`${API_BASE_URL}/user/history`, {
          method: 'POST',
          headers: getAuthHeaders(),
          credentials: 'include',
          body: JSON.stringify(data),
        });
        return handleResponse<{ id: string; createdAt: string }>(response);
      },
      remove: async (id: string) => {
        const response = await fetch(`${API_BASE_URL}/user/history/${id}`, {
          method: 'DELETE',
          headers: getAuthHeaders(),
          credentials: 'include',
        });
        return handleResponse<{ ok: boolean }>(response);
      },
      clear: async () => {
        const response = await fetch(`${API_BASE_URL}/user/history`, {
          method: 'DELETE',
          headers: getAuthHeaders(),
          credentials: 'include',
        });
        return handleResponse<{ ok: boolean }>(response);
      },
    },
  },
};

// Helper to check if API is configured
export const isApiConfigured = (): boolean => {
  return true; // API is always available if the server is running
};
