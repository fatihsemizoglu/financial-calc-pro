import type {
  User,
  InsertUser,
  Category,
  InsertCategory,
  Calculation,
  InsertCalculation,
  BlogPost,
  InsertBlogPost,
  SiteSettings,
  InsertSiteSettings,
  Comment,
  InsertComment,
  Feedback,
  InsertFeedback,
  Media,
  InsertMedia,
  TrafficStats,
  ActivityLog,
  InsertActivityLog,
} from '@shared/schema';

export interface IUserStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser, salt?: string, passwordHash?: string): Promise<User>;
  updateUserPassword(id: string, salt: string, passwordHash: string): Promise<boolean>;
  getAllUsers(): Promise<User[]>;
  getUserById(id: string): Promise<User | null>;
  updateUser(id: string, data: Partial<InsertUser>): Promise<User | null>;
  deleteUser(id: string): Promise<boolean>;
  updateUserLastLogin(id: string): Promise<void>;
}

export interface ICategoryStorage {
  getAllCategories(): Promise<Category[]>;
  getCategoryById(id: string): Promise<Category | undefined>;
  getCategoryBySlug(slug: string): Promise<Category | undefined>;
  createCategory(category: InsertCategory): Promise<Category>;
  updateCategory(id: string, category: Partial<InsertCategory>): Promise<Category | undefined>;
  deleteCategory(id: string): Promise<boolean>;
}

export interface ICalculationStorage {
  getAllCalculations(): Promise<Calculation[]>;
  getCalculationById(id: string): Promise<Calculation | undefined>;
  getCalculationBySlug(slug: string): Promise<Calculation | undefined>;
  getCalculationsByCategory(categoryId: string): Promise<Calculation[]>;
  getRecentCalculations(limit: number): Promise<Calculation[]>;
  getCalculationsPaginated(
    offset: number,
    limit: number,
    filters?: { editorPicks?: boolean; popular?: boolean },
  ): Promise<{ data: Calculation[]; total: number; page: number; limit: number }>;
  createCalculation(calculation: InsertCalculation): Promise<Calculation>;
  updateCalculation(
    id: string,
    calculation: Partial<InsertCalculation>,
  ): Promise<Calculation | undefined>;
  deleteCalculation(id: string): Promise<boolean>;
}

export interface IBlogStorage {
  getAllBlogPosts(): Promise<BlogPost[]>;
  getBlogPostById(id: string): Promise<BlogPost | undefined>;
  getBlogPostBySlug(slug: string): Promise<BlogPost | undefined>;
  getRecentBlogPosts(limit: number): Promise<BlogPost[]>;
  getRelatedBlogPosts(slug: string, limit: number): Promise<BlogPost[]>;
  getBlogPostsPaginated(
    offset: number,
    limit: number,
  ): Promise<{ data: BlogPost[]; total: number; page: number; limit: number }>;
  createBlogPost(blogPost: InsertBlogPost): Promise<BlogPost>;
  updateBlogPost(id: string, blogPost: Partial<InsertBlogPost>): Promise<BlogPost | undefined>;
  deleteBlogPost(id: string): Promise<boolean>;
}

export interface ISettingsStorage {
  getSiteSettings(): Promise<SiteSettings | undefined>;
  updateSiteSettings(settings: Partial<InsertSiteSettings>): Promise<SiteSettings>;
}

export interface ICommentStorage {
  getAllComments(): Promise<Comment[]>;
  getCommentsByBlogPost(blogPostId: string): Promise<Comment[]>;
  getCommentsByCalculation(calculationId: string): Promise<Comment[]>;
  getCalculationRatingSummary(
    calculationId: string,
  ): Promise<{ average: number | null; count: number }>;
  createComment(comment: InsertComment): Promise<Comment>;
  approveComment(id: string): Promise<Comment | undefined>;
  deleteComment(id: string): Promise<boolean>;
}

export interface IFeedbackStorage {
  getAllFeedback(): Promise<Feedback[]>;
  createFeedback(feedback: InsertFeedback): Promise<Feedback>;
  markFeedbackAsRead(id: string): Promise<Feedback | undefined>;
  deleteFeedback(id: string): Promise<boolean>;
}

export interface IMediaStorage {
  getAllMedia(): Promise<Media[]>;
  createMedia(media: InsertMedia): Promise<Media>;
  deleteMedia(id: string): Promise<boolean>;
}

export interface ITrafficStorage {
  getTrafficStats(days: number): Promise<TrafficStats[]>;
  incrementTrafficStats(pagePath: string, isUnique: boolean): Promise<void>;
}

export interface ISearchStorage {
  search(query: string): Promise<{ calculations: Calculation[]; blogs: BlogPost[] }>;
}

export interface IActivityLogStorage {
  createActivityLog(log: InsertActivityLog): Promise<ActivityLog>;
  getActivityLogs(filters?: {
    userId?: string;
    action?: string;
    entityType?: string;
    entityId?: string;
    limit?: number;
    offset?: number;
    startDate?: string;
    endDate?: string;
  }): Promise<{ logs: ActivityLog[]; total: number }>;
  getActivityLogsByEntity(entityType: string, entityId: string): Promise<ActivityLog[]>;
  getRecentActivityLogs(limit: number): Promise<ActivityLog[]>;
  getActivityLogStats(): Promise<{
    totalActions: number;
    actionsByType: Record<string, number>;
    actionsByEntity: Record<string, number>;
    recentUsers: string[];
  }>;
  deleteOldActivityLogs(days: number): Promise<number>;
}

// Combined interface for backwards compatibility
export interface IStorage
  extends
    IUserStorage,
    ICategoryStorage,
    ICalculationStorage,
    IBlogStorage,
    ISettingsStorage,
    ICommentStorage,
    IFeedbackStorage,
    IMediaStorage,
    ITrafficStorage,
    ISearchStorage,
    IActivityLogStorage {}

// Row type helper for MySQL queries
export type RowData = Record<string, unknown>;
