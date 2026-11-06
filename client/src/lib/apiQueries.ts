import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import type { TeamMember } from '@shared/schema';
import {
  db,
  auth,
  type UserData,
  type CategoryData,
  type CalculationData,
  type BlogPostData,
  type CommentData,
  type FeedbackData,
  type SiteSettingsData,
} from './api';
import { queryKeys } from './queryKeys';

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
    queryKey: queryKeys.auth.session,
    queryFn: () => auth.getSession(),
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
};

// User Queries
export const useUsers = () => {
  return useQuery({
    queryKey: queryKeys.users.all,
    queryFn: () => db.users.getAll(),
  });
};

export const useUser = (id: string) => {
  return useQuery({
    queryKey: queryKeys.users.detail(id),
    queryFn: () => db.users.get(id),
    enabled: !!id,
  });
};

export const useUserByUsername = (username: string) => {
  return useQuery({
    queryKey: queryKeys.users.byUsername(username),
    queryFn: () => db.users.getByUsername(username),
    enabled: !!username,
  });
};

export const useCreateUser = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (userData: CreateUserData) => db.users.create(userData as any),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.users.all });
    },
  });
};

export const useUpdateUser = (id: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (updates: UpdateUserData) => db.users.update(id, updates),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.users.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.users.detail(id) });
    },
  });
};

export const useDeleteUser = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => db.users.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.users.all });
    },
  });
};

// Category Queries
export const useCategories = () => {
  return useQuery({
    queryKey: queryKeys.categories.all,
    queryFn: () => db.categories.getAll(),
  });
};

export const useCategory = (id: string) => {
  return useQuery({
    queryKey: queryKeys.categories.detail(id),
    queryFn: () => db.categories.getById(id),
    enabled: !!id,
  });
};

export const useCategoryBySlug = (slug: string) => {
  return useQuery({
    queryKey: queryKeys.categories.bySlug(slug),
    queryFn: () => db.categories.getBySlug(slug),
    enabled: !!slug,
  });
};

export const useCreateCategory = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (categoryData: CreateCategoryData) => db.categories.create(categoryData as any),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.categories.all });
    },
  });
};

export const useUpdateCategory = (id: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (updates: UpdateCategoryData) => db.categories.update(id, updates),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.categories.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.categories.detail(id) });
    },
  });
};

export const useDeleteCategory = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => db.categories.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.categories.all });
    },
  });
};

// Calculation Queries
export const useCalculations = () => {
  return useQuery({
    queryKey: queryKeys.calculations.all,
    queryFn: () => db.calculations.getAll(),
  });
};

export const useCalculationsPaginated = (
  page: number = 1,
  limit: number = 12,
  options?: { category?: string; search?: string },
) => {
  return useQuery({
    queryKey: queryKeys.calculations.paginated(page, limit, options),
    queryFn: () => db.calculations.getPaginated(page, limit, options),
    placeholderData: (prev) => prev, // Keep previous data while fetching new page
  });
};

export const useCalculation = (id: string) => {
  return useQuery({
    queryKey: queryKeys.calculations.detail(id),
    queryFn: () => db.calculations.getById(id),
    enabled: !!id,
  });
};

export const useCalculationBySlug = (slug: string) => {
  return useQuery({
    queryKey: queryKeys.calculations.bySlug(slug),
    queryFn: () => db.calculations.getBySlug(slug),
    enabled: !!slug,
  });
};

export const useCalculationsByCategory = (categoryId: string) => {
  return useQuery({
    queryKey: queryKeys.calculations.byCategory(categoryId),
    queryFn: () => db.calculations.getByCategory(categoryId),
    enabled: !!categoryId,
  });
};

export const useRecentCalculations = (limit: number = 6) => {
  return useQuery({
    queryKey: queryKeys.calculations.recent(limit),
    queryFn: () => db.calculations.getRecent(limit),
  });
};

export const useCreateCalculation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (calculationData: CreateCalculationData) =>
      db.calculations.create(calculationData as any),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.calculations.all });
    },
  });
};

export const useUpdateCalculation = (id: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (updates: UpdateCalculationData) => db.calculations.update(id, updates),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.calculations.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.calculations.detail(id) });
    },
  });
};

export const useDeleteCalculation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => db.calculations.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.calculations.all });
    },
  });
};

// Blog Post Queries
export const useBlogPosts = () => {
  return useQuery({
    queryKey: queryKeys.blogPosts.all,
    queryFn: () => db.blogPosts.getAll(),
  });
};

export const useBlogPost = (id: string) => {
  return useQuery({
    queryKey: queryKeys.blogPosts.detail(id),
    queryFn: () => db.blogPosts.getById(id),
    enabled: !!id,
  });
};

export const useBlogPostBySlug = (slug: string) => {
  return useQuery({
    queryKey: queryKeys.blogPosts.bySlug(slug),
    queryFn: () => db.blogPosts.getBySlug(slug),
    enabled: !!slug,
  });
};

export const useRecentBlogPosts = (limit: number = 3) => {
  return useQuery({
    queryKey: queryKeys.blogPosts.recent(limit),
    queryFn: () => db.blogPosts.getRecent(limit),
  });
};

export const useRelatedBlogPosts = (slug: string, limit: number = 5) => {
  return useQuery({
    queryKey: queryKeys.blogPosts.related(slug, limit),
    queryFn: () => db.blogPosts.getRelated(slug, limit),
    enabled: !!slug,
  });
};

export const useCreateBlogPost = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (blogData: CreateBlogPostData) => db.blogPosts.create(blogData as any),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.blogPosts.all });
    },
  });
};

export const useUpdateBlogPost = (id: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (updates: UpdateBlogPostData) => db.blogPosts.update(id, updates),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.blogPosts.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.blogPosts.detail(id) });
    },
  });
};

export const useDeleteBlogPost = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => db.blogPosts.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.blogPosts.all });
    },
  });
};

// Comment Queries
export const useComments = () => {
  return useQuery({
    queryKey: queryKeys.comments.all,
    queryFn: () => db.comments.getAll(),
  });
};

export const useCommentsByBlogPost = (blogPostId: string) => {
  return useQuery({
    queryKey: queryKeys.comments.byBlogPost(blogPostId),
    queryFn: () => db.comments.getByBlogPost(blogPostId),
    enabled: !!blogPostId,
  });
};

export const useCreateComment = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (commentData: CreateCommentData) => db.comments.create(commentData as any),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.comments.all });
    },
  });
};

export const useApproveComment = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => db.comments.approve(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.comments.all });
    },
  });
};

export const useDeleteComment = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => db.comments.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.comments.all });
    },
  });
};

// Feedback Queries
export const useFeedback = () => {
  return useQuery({
    queryKey: queryKeys.feedback.all,
    queryFn: () => db.feedback.getAll(),
  });
};

export const useCreateFeedback = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (feedbackData: CreateFeedbackData) => db.feedback.create(feedbackData as any),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.feedback.all });
    },
  });
};

export const useMarkFeedbackAsRead = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => db.feedback.markAsRead(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.feedback.all });
    },
  });
};

export const useDeleteFeedback = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => db.feedback.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.feedback.all });
    },
  });
};

// Settings Queries
export const useSettings = () => {
  return useQuery({
    queryKey: queryKeys.settings.all,
    queryFn: () => db.settings.get(),
  });
};

export const useUpdateSettings = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (updates: UpdateSettingsData) => db.settings.update(updates),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.settings.all });
    },
  });
};

// Media Queries
export const useMedia = () => {
  return useQuery({
    queryKey: queryKeys.media.all,
    queryFn: () => db.media.getAll(),
  });
};

export const useCreateMedia = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (formData: FormData) => db.media.create(formData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.media.all });
    },
  });
};

export const useDeleteMedia = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => db.media.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.media.all });
    },
  });
};

// Traffic Queries
export const useTrafficStats = (days: number = 30) => {
  return useQuery({
    queryKey: queryKeys.traffic.stats(days),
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
    queryKey: queryKeys.search.results(query),
    queryFn: () => db.search.search(query),
    enabled: !!query && query.length > 2,
  });
};

// EVDS Queries
export const useEvdsSeriesInfo = () => {
  return useQuery({
    queryKey: queryKeys.evds.seriesInfo,
    queryFn: () => db.evds.getSeriesInfo(),
    staleTime: 24 * 60 * 60 * 1000,
  });
};

export const useEvdsData = (params: {
  series: string;
  startDate?: string;
  endDate?: string;
  frequency?: string;
}) => {
  return useQuery({
    queryKey: queryKeys.evds.data(params),
    queryFn: () => db.evds.getData(params),
    enabled: !!params.series,
    staleTime: 5 * 60 * 1000,
  });
};

// Team Members (Ekibimiz Bölümü)
export const useTeamMembers = () => {
  return useQuery({
    queryKey: queryKeys.team.publicList,
    queryFn: async () => {
      const res = await db.team.list();
      return res.members;
    },
    staleTime: 5 * 60 * 1000,
  });
};

export const useAdminTeamMembers = () => {
  return useQuery({
    queryKey: queryKeys.team.adminList,
    queryFn: async () => {
      const res = await db.team.adminList();
      return res.members;
    },
    staleTime: 30 * 1000,
  });
};

export const useCreateTeamMember = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: Partial<TeamMember>) => db.team.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.team.adminList });
      queryClient.invalidateQueries({ queryKey: queryKeys.team.publicList });
    },
  });
};

export const useUpdateTeamMember = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<TeamMember> }) =>
      db.team.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.team.adminList });
      queryClient.invalidateQueries({ queryKey: queryKeys.team.publicList });
    },
  });
};

export const useDeleteTeamMember = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => db.team.remove(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.team.adminList });
      queryClient.invalidateQueries({ queryKey: queryKeys.team.publicList });
    },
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

  // EVDS
  useEvdsSeriesInfo,
  useEvdsData,

  // Team
  useTeamMembers,
  useAdminTeamMembers,
  useCreateTeamMember,
  useUpdateTeamMember,
  useDeleteTeamMember,
};
