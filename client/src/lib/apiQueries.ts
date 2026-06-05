import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  db,
  auth,
  type UserData,
  type CategoryData,
  type CalculationData,
  type BlogPostData,
  type CommentData,
  type FeedbackData,
  type MediaData,
  type SiteSettingsData,
} from './api';
import type {
  BlogPost,
  Calculation,
  Category,
  Comment,
  Feedback,
  User,
  Media,
  SiteSettings,
} from '@shared/schema';

// Input data types for mutations
type CreateUserData = Omit<UserData, 'id' | 'created_at'>;
type UpdateUserData = Partial<Omit<UserData, 'id'>>;

type CreateCategoryData = Omit<CategoryData, 'id' | 'created_at'>;
type UpdateCategoryData = Partial<Omit<CategoryData, 'id'>>;

type CreateCalculationData = Omit<CalculationData, 'id' | 'created_at'>;
type UpdateCalculationData = Partial<Omit<CalculationData, 'id'>>;

type CreateBlogPostData = Omit<BlogPostData, 'id' | 'created_at'>;
type UpdateBlogPostData = Partial<Omit<BlogPostData, 'id'>>;

type CreateCommentData = Omit<CommentData, 'id' | 'created_at'>;

type CreateFeedbackData = Omit<FeedbackData, 'id' | 'created_at'>;

type CreateMediaData = Omit<MediaData, 'id' | 'created_at'>;

type UpdateSettingsData = Partial<SiteSettingsData>;

// Auth Queries/Mutations
export const useLogin = () => {
  return useMutation({
    mutationFn: (credentials: { username: string; password: string }) =>
      auth.login(credentials.username, credentials.password),
    onSuccess: () => {},
  });
};

export const useLogout = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => auth.logout(),
    onSuccess: () => {
      queryClient.clear();
    },
  });
};

export const useSession = () => {
  return useQuery({
    queryKey: ['session'],
    queryFn: () => auth.getSession(),
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
};

// User Queries
export const useUsers = () => {
  return useQuery({
    queryKey: ['users'],
    queryFn: () => db.users.getAll(),
  });
};

export const useUser = (id: string) => {
  return useQuery({
    queryKey: ['users', id],
    queryFn: () => db.users.get(id),
    enabled: !!id,
  });
};

export const useUserByUsername = (username: string) => {
  return useQuery({
    queryKey: ['users', 'username', username],
    queryFn: () => db.users.getByUsername(username),
    enabled: !!username,
  });
};

export const useCreateUser = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (userData: CreateUserData) => db.users.create(userData as any),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
    },
  });
};

export const useUpdateUser = (id: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (updates: UpdateUserData) => db.users.update(id, updates),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
      queryClient.invalidateQueries({ queryKey: ['users', id] });
    },
  });
};

export const useDeleteUser = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => db.users.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
    },
  });
};

// Category Queries
export const useCategories = () => {
  return useQuery({
    queryKey: ['categories'],
    queryFn: () => db.categories.getAll(),
  });
};

export const useCategory = (id: string) => {
  return useQuery({
    queryKey: ['categories', id],
    queryFn: () => db.categories.getById(id),
    enabled: !!id,
  });
};

export const useCategoryBySlug = (slug: string) => {
  return useQuery({
    queryKey: ['categories', 'slug', slug],
    queryFn: () => db.categories.getBySlug(slug),
    enabled: !!slug,
  });
};

export const useCreateCategory = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (categoryData: CreateCategoryData) => db.categories.create(categoryData as any),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['categories'] });
    },
  });
};

export const useUpdateCategory = (id: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (updates: UpdateCategoryData) => db.categories.update(id, updates),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['categories'] });
      queryClient.invalidateQueries({ queryKey: ['categories', id] });
    },
  });
};

export const useDeleteCategory = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => db.categories.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['categories'] });
    },
  });
};

// Calculation Queries
export const useCalculations = () => {
  return useQuery({
    queryKey: ['calculations'],
    queryFn: () => db.calculations.getAll(),
  });
};

export const useCalculationsPaginated = (
  page: number = 1,
  limit: number = 12,
  options?: { category?: string; search?: string },
) => {
  return useQuery({
    queryKey: ['calculations', 'paginated', page, limit, options?.category, options?.search],
    queryFn: () => db.calculations.getPaginated(page, limit, options),
    placeholderData: (prev) => prev, // Keep previous data while fetching new page
  });
};

export const useCalculation = (id: string) => {
  return useQuery({
    queryKey: ['calculations', id],
    queryFn: () => db.calculations.getById(id),
    enabled: !!id,
  });
};

export const useCalculationBySlug = (slug: string) => {
  return useQuery({
    queryKey: ['calculations', 'slug', slug],
    queryFn: () => db.calculations.getBySlug(slug),
    enabled: !!slug,
  });
};

export const useCalculationsByCategory = (categoryId: string) => {
  return useQuery({
    queryKey: ['calculations', 'category', categoryId],
    queryFn: () => db.calculations.getByCategory(categoryId),
    enabled: !!categoryId,
  });
};

export const useRecentCalculations = (limit: number = 6) => {
  return useQuery({
    queryKey: ['calculations', 'recent', limit],
    queryFn: () => db.calculations.getRecent(limit),
  });
};

export const useCreateCalculation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (calculationData: CreateCalculationData) =>
      db.calculations.create(calculationData as any),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['calculations'] });
    },
  });
};

export const useUpdateCalculation = (id: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (updates: UpdateCalculationData) => db.calculations.update(id, updates),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['calculations'] });
      queryClient.invalidateQueries({ queryKey: ['calculations', id] });
    },
  });
};

export const useDeleteCalculation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => db.calculations.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['calculations'] });
    },
  });
};

// Blog Post Queries
export const useBlogPosts = () => {
  return useQuery({
    queryKey: ['blogPosts'],
    queryFn: () => db.blogPosts.getAll(),
  });
};

export const useBlogPost = (id: string) => {
  return useQuery({
    queryKey: ['blogPosts', id],
    queryFn: () => db.blogPosts.getById(id),
    enabled: !!id,
  });
};

export const useBlogPostBySlug = (slug: string) => {
  return useQuery({
    queryKey: ['blogPosts', 'slug', slug],
    queryFn: () => db.blogPosts.getBySlug(slug),
    enabled: !!slug,
  });
};

export const useRecentBlogPosts = (limit: number = 3) => {
  return useQuery({
    queryKey: ['blogPosts', 'recent', limit],
    queryFn: () => db.blogPosts.getRecent(limit),
  });
};

export const useRelatedBlogPosts = (slug: string, limit: number = 5) => {
  return useQuery({
    queryKey: ['blogPosts', 'related', slug, limit],
    queryFn: () => db.blogPosts.getRelated(slug, limit),
    enabled: !!slug,
  });
};

export const useCreateBlogPost = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (blogData: CreateBlogPostData) => db.blogPosts.create(blogData as any),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['blogPosts'] });
    },
  });
};

export const useUpdateBlogPost = (id: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (updates: UpdateBlogPostData) => db.blogPosts.update(id, updates),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['blogPosts'] });
      queryClient.invalidateQueries({ queryKey: ['blogPosts', id] });
    },
  });
};

export const useDeleteBlogPost = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => db.blogPosts.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['blogPosts'] });
    },
  });
};

// Comment Queries
export const useComments = () => {
  return useQuery({
    queryKey: ['comments'],
    queryFn: () => db.comments.getAll(),
  });
};

export const useCommentsByBlogPost = (blogPostId: string) => {
  return useQuery({
    queryKey: ['comments', 'blogPost', blogPostId],
    queryFn: () => db.comments.getByBlogPost(blogPostId),
    enabled: !!blogPostId,
  });
};

export const useCreateComment = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (commentData: CreateCommentData) => db.comments.create(commentData as any),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['comments'] });
    },
  });
};

export const useApproveComment = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => db.comments.approve(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['comments'] });
    },
  });
};

export const useDeleteComment = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => db.comments.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['comments'] });
    },
  });
};

// Feedback Queries
export const useFeedback = () => {
  return useQuery({
    queryKey: ['feedback'],
    queryFn: () => db.feedback.getAll(),
  });
};

export const useCreateFeedback = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (feedbackData: CreateFeedbackData) => db.feedback.create(feedbackData as any),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['feedback'] });
    },
  });
};

export const useMarkFeedbackAsRead = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => db.feedback.markAsRead(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['feedback'] });
    },
  });
};

export const useDeleteFeedback = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => db.feedback.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['feedback'] });
    },
  });
};

// Settings Queries
export const useSettings = () => {
  return useQuery({
    queryKey: ['settings'],
    queryFn: () => db.settings.get(),
  });
};

export const useUpdateSettings = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (updates: UpdateSettingsData) => db.settings.update(updates),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['settings'] });
    },
  });
};

// Media Queries
export const useMedia = () => {
  return useQuery({
    queryKey: ['media'],
    queryFn: () => db.media.getAll(),
  });
};

export const useCreateMedia = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (formData: FormData) => db.media.create(formData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['media'] });
    },
  });
};

export const useDeleteMedia = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => db.media.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['media'] });
    },
  });
};

// Traffic Queries
export const useTrafficStats = (days: number = 30) => {
  return useQuery({
    queryKey: ['traffic', days],
    queryFn: () => db.traffic.getStats(days),
  });
};

export const useIncrementTraffic = () => {
  return useMutation({
    mutationFn: (data: { path: string; isUnique?: boolean }) =>
      db.traffic.increment(data.path, data.isUnique),
  });
};

// Search Queries
export const useSearch = (query: string) => {
  return useQuery({
    queryKey: ['search', query],
    queryFn: () => db.search.search(query),
    enabled: !!query && query.length > 2,
  });
};

export default {
  // Auth
  useLogin,
  useLogout,
  useSession,

  // Users
  useUsers,
  useUser,
  useUserByUsername,
  useCreateUser,
  useUpdateUser,
  useDeleteUser,

  // Categories
  useCategories,
  useCategory,
  useCategoryBySlug,
  useCreateCategory,
  useUpdateCategory,
  useDeleteCategory,

  // Calculations
  useCalculations,
  useCalculationsPaginated,
  useCalculation,
  useCalculationBySlug,
  useCalculationsByCategory,
  useRecentCalculations,
  useCreateCalculation,
  useUpdateCalculation,
  useDeleteCalculation,

  // Blog Posts
  useBlogPosts,
  useBlogPost,
  useBlogPostBySlug,
  useRecentBlogPosts,
  useRelatedBlogPosts,
  useCreateBlogPost,
  useUpdateBlogPost,
  useDeleteBlogPost,

  // Comments
  useComments,
  useCommentsByBlogPost,
  useCreateComment,
  useApproveComment,
  useDeleteComment,

  // Feedback
  useFeedback,
  useCreateFeedback,
  useMarkFeedbackAsRead,
  useDeleteFeedback,

  // Settings
  useSettings,
  useUpdateSettings,

  // Media
  useMedia,
  useCreateMedia,
  useDeleteMedia,

  // Traffic
  useTrafficStats,
  useIncrementTraffic,

  // Search
  useSearch,
};
