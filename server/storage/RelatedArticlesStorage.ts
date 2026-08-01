import crypto from 'crypto';
import { getSupabase } from '../database';
import { logger } from '../lib/logger.js';

export interface RelatedArticle {
  id: string;
  calculatorId: string;
  blogPostId: string;
  sortOrder: number;
  createdAt: Date;
  updatedAt: Date;
  title?: string;
  slug?: string;
  excerpt?: string;
  featuredImage?: string;
  categorySlug?: string;
}

export interface BlogPostForSelection {
  id: string;
  title: string;
  slug: string;
  categorySlug?: string;
  categoryId?: string;
}

export interface IRelatedArticlesStorage {
  getRelatedArticlesByCalculator(calculatorId: string): Promise<RelatedArticle[]>;
  getCalculatorsByBlogPost(blogPostId: string): Promise<RelatedArticle[]>;
  addRelatedArticle(
    calculatorId: string,
    blogPostId: string,
    sortOrder?: number,
  ): Promise<RelatedArticle>;
  updateSortOrder(id: string, sortOrder: number): Promise<void>;
  removeRelatedArticle(id: string): Promise<void>;
  removeAllRelatedArticles(calculatorId: string): Promise<void>;
  setRelatedArticles(calculatorId: string, blogPostIds: string[]): Promise<void>;
  getBlogPostsByCategory(categoryId: string): Promise<BlogPostForSelection[]>;
  getBlogPostsByCategories(categoryIdentifiers: string[]): Promise<BlogPostForSelection[]>;
  getAllPublishedBlogPosts(): Promise<BlogPostForSelection[]>;
}

export class RelatedArticlesStorage implements IRelatedArticlesStorage {
  async getRelatedArticlesByCalculator(calculatorId: string): Promise<RelatedArticle[]> {
    const sb = getSupabase();
    const { data, error } = await sb
      .from('calculator_related_articles')
      .select('*, blog_posts(title, slug, excerpt, featured_image, category_slug)')
      .eq('calculator_id', calculatorId)
      .order('sort_order', { ascending: true });

    if (error || !data) return [];
    return data.map((row: Record<string, unknown>) =>
      this.parseRelatedArticleRow(row),
    ) as RelatedArticle[];
  }

  async getCalculatorsByBlogPost(blogPostId: string): Promise<RelatedArticle[]> {
    const sb = getSupabase();
    const { data, error } = await sb
      .from('calculator_related_articles')
      .select('*, calculations(title, slug)')
      .eq('blog_post_id', blogPostId)
      .order('sort_order', { ascending: true });

    if (error || !data) return [];
    return data.map((row: Record<string, unknown>) =>
      this.parseRelatedArticleRow(row),
    ) as RelatedArticle[];
  }

  async addRelatedArticle(
    calculatorId: string,
    blogPostId: string,
    sortOrder: number = 0,
  ): Promise<RelatedArticle> {
    const sb = getSupabase();
    const id = crypto.randomUUID();

    const { error } = await sb.from('calculator_related_articles').insert({
      id,
      calculator_id: calculatorId,
      blog_post_id: blogPostId,
      sort_order: sortOrder,
    });
    if (error) throw error;
    return {
      id,
      calculatorId,
      blogPostId,
      sortOrder,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
  }

  async updateSortOrder(id: string, sortOrder: number): Promise<void> {
    const sb = getSupabase();
    await sb.from('calculator_related_articles').update({ sort_order: sortOrder }).eq('id', id);
  }

  async removeRelatedArticle(id: string): Promise<void> {
    const sb = getSupabase();
    await sb.from('calculator_related_articles').delete().eq('id', id);
  }

  async removeAllRelatedArticles(calculatorId: string): Promise<void> {
    const sb = getSupabase();
    await sb.from('calculator_related_articles').delete().eq('calculator_id', calculatorId);
  }

  async setRelatedArticles(calculatorId: string, blogPostIds: string[]): Promise<void> {
    const sb = getSupabase();
    logger.info(
      '[Set Related Articles] Calculator ID: ' + calculatorId + ' Blog Post IDs: ' + blogPostIds,
    );

    await sb.from('calculator_related_articles').delete().eq('calculator_id', calculatorId);

    if (blogPostIds.length > 0) {
      const inserts = blogPostIds.map((blogPostId, i) => ({
        id: crypto.randomUUID(),
        calculator_id: calculatorId,
        blog_post_id: blogPostId,
        sort_order: i,
      }));
      logger.info('[Set Related Articles] Inserting: ' + inserts.length + ' articles');
      const { error } = await sb.from('calculator_related_articles').insert(inserts);
      if (error) {
        logger.error('[Set Related Articles] Error:', { error });
        throw error;
      }
    }
  }

  async getBlogPostsByCategory(categoryId: string): Promise<BlogPostForSelection[]> {
    const sb = getSupabase();
    // SECURITY: strip PostgREST .or() special characters to prevent filter injection
    const safeCategoryId = categoryId.replace(/[,.()\\*]/g, ' ').trim();
    if (!safeCategoryId) return [];
    const { data, error } = await sb
      .from('blog_posts')
      .select('id, title, slug, category_slug, category_id')
      .eq('published', true)
      .or(`category_id.eq.${safeCategoryId},category_slug.eq.${safeCategoryId}`)
      .order('title', { ascending: true });

    if (error || !data) return [];
    return data as BlogPostForSelection[];
  }

  async getBlogPostsByCategories(categoryIdentifiers: string[]): Promise<BlogPostForSelection[]> {
    // SECURITY: strip PostgREST .or() special characters to prevent filter injection
    const safeIdentifiers = categoryIdentifiers
      .map((id) => id.replace(/[,.()\\*]/g, ' ').trim())
      .filter(Boolean);
    if (safeIdentifiers.length === 0) return [];
    const sb = getSupabase();

    // Filter by category_id, category_slug, AND category (text field)
    const orFilters = safeIdentifiers.flatMap((id) => [
      `category_id.eq.${id}`,
      `category_slug.eq.${id}`,
      `category.eq.${id}`,
    ]);

    const { data, error } = await sb
      .from('blog_posts')
      .select('id, title, slug, category_slug, category_id, category')
      .eq('published', true)
      .or(orFilters.join(','))
      .order('title', { ascending: true });

    if (error || !data) return [];

    // Remove duplicates
    const uniquePosts = Array.from(new Map(data.map((post) => [post.id, post])).values());

    return uniquePosts as BlogPostForSelection[];
  }

  async getAllPublishedBlogPosts(): Promise<BlogPostForSelection[]> {
    const sb = getSupabase();
    const { data, error } = await sb
      .from('blog_posts')
      .select('id, title, slug, category_slug, category_id')
      .eq('published', true)
      .order('title', { ascending: true });

    if (error || !data) return [];
    return data as BlogPostForSelection[];
  }

  parseRelatedArticleRow(row: Record<string, unknown>): Partial<RelatedArticle> {
    const blogPosts = row['blog_posts'] as Record<string, unknown> | undefined;
    const calculations = row['calculations'] as Record<string, unknown> | undefined;
    return {
      id: row['id'] as string,
      calculatorId: row['calculator_id'] as string,
      blogPostId: row['blog_post_id'] as string,
      sortOrder: row['sort_order'] as number,
      title: (blogPosts?.['title'] as string) || (calculations?.['title'] as string),
      slug: (blogPosts?.['slug'] as string) || (calculations?.['slug'] as string),
      excerpt: blogPosts?.['excerpt'] as string | undefined,
      featuredImage: blogPosts?.['featured_image'] as string | undefined,
      categorySlug: blogPosts?.['category_slug'] as string | undefined,
    };
  }
}
