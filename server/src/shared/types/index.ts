export interface AuthUser {
  id: number;
  email: string;
  username: string;
  role: 'admin' | 'editor' | 'user' | 'viewer';
  provider: 'local' | 'google' | 'github';
  is_active: boolean;
  email_verified: boolean;
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export type Nullable<T> = T | null;
export type Optional<T> = T | undefined;
