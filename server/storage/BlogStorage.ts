import crypto from 'crypto';
import { getSupabase } from '../database';
import type { BlogPost, InsertBlogPost } from '@shared/schema';
import type { IBlogStorage } from './types';
import { logger } from '../lib/logger.js';

export class BlogStorage implements IBlogStorage {
  private sanitizeText(text: string | null | undefined): string | null {
    if (!text) return null;
    // Sadece trimming yap, HTML encode etme - içerik zaten güvenli
    return text.trim();
  }

  // HTML içeriği güvenli hale getir (XSS koruması)
  private sanitizeHtmlContent(content: string): string {
    return content
      .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
      .replace(/<iframe\b[^<]*(?:(?!<\/iframe>)<[^<]*)*<\/iframe>/gi, '')
      .replace(/on\w+\s*=\s*["'][^"']*["']/gi, '')
      .replace(/javascript\s*:/gi, '')
      .replace(/<style\b[^<]*(?:(?!<\/style>)<[^<]*)*<\/style>/gi, '')
      .trim();
  }

  async getAllBlogPosts(): Promise<BlogPost[]> {
    const sb = getSupabase();
    const { data, error } = await sb
      .from('blog_posts')
      .select('*')
      .order('created_at', { ascending: false });
    if (error) {
      logger.error('[BlogStorage] Supabase error fetching blog posts', {
        error: error.message,
        code: error.code,
      });
      return [];
    }
    if (!data) return [];
    return data.map((row: Record<string, unknown>) => this.parseBlogPostRow(row)) as BlogPost[];
  }

  async getBlogPostsPaginated(
    offset: number,
    limit: number,
  ): Promise<{ data: BlogPost[]; total: number; page: number; limit: number }> {
    const sb = getSupabase();
    const { data, error, count } = await sb
      .from('blog_posts')
      .select('*', { count: 'exact' })
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1);

    if (error) {
      logger.error('[BlogStorage] Supabase error fetching paginated blog posts', {
        error: error.message,
        code: error.code,
      });
      return { data: [], total: 0, page: Math.floor(offset / limit) + 1, limit };
    }

    const page = Math.floor(offset / limit) + 1;
    return {
      data: data
        ? (data.map((row: Record<string, unknown>) => this.parseBlogPostRow(row)) as BlogPost[])
        : [],
      total: count || 0,
      page,
      limit,
    };
  }

  async getBlogPostById(id: string): Promise<BlogPost | undefined> {
    const sb = getSupabase();
    const { data, error } = await sb.from('blog_posts').select('*').eq('id', id).single();
    if (error || !data) return undefined;
    return this.parseBlogPostRow(data) as BlogPost;
  }

  async getBlogPostBySlug(slug: string): Promise<BlogPost | undefined> {
    const sb = getSupabase();
    const { data, error } = await sb.from('blog_posts').select('*').eq('slug', slug).single();
    if (error || !data) return undefined;
    return this.parseBlogPostRow(data) as BlogPost;
  }

  async getRecentBlogPosts(limit: number): Promise<BlogPost[]> {
    const sb = getSupabase();
    const { data, error } = await sb
      .from('blog_posts')
      .select('*')
      .eq('published', true)
      .order('created_at', { ascending: false })
      .limit(limit);

    if (error || !data) return [];
    return data.map((row: Record<string, unknown>) => this.parseBlogPostRow(row)) as BlogPost[];
  }

  async getRelatedBlogPosts(slug: string, limit: number): Promise<BlogPost[]> {
    const sb = getSupabase();
    const { data, error } = await sb
      .from('blog_posts')
      .select('*')
      .neq('slug', slug)
      .eq('published', true)
      .order('created_at', { ascending: false })
      .limit(limit);

    if (error || !data) return [];
    return data.map((row: Record<string, unknown>) => this.parseBlogPostRow(row)) as BlogPost[];
  }

  async createBlogPost(blogPost: InsertBlogPost): Promise<BlogPost> {
    const sb = getSupabase();
    const id = crypto.randomUUID();
    const tags =
      typeof blogPost.tags === 'string' ? blogPost.tags : JSON.stringify(blogPost.tags || []);

    const insertPayload = {
      id,
      title: this.sanitizeText(blogPost.title) || '',
      slug: blogPost.slug,
      excerpt: this.sanitizeText(blogPost.excerpt) || null,
      content: this.sanitizeHtmlContent(blogPost.content || ''),
      featured_image: blogPost.featuredImage || null,
      author: this.sanitizeText(blogPost.author) || 'Admin',
      tags,
      seo_title: this.sanitizeText(blogPost.seoTitle) || null,
      seo_description: this.sanitizeText(blogPost.seoDescription) || null,
      seo_keywords: this.sanitizeText(blogPost.seoKeywords) || null,
      meta_title: this.sanitizeText(blogPost.metaTitle) || null,
      meta_description: this.sanitizeText(blogPost.metaDescription) || null,
      published: blogPost.published !== false,
      keywords: blogPost.keywords || null,
      category: blogPost.category || null,
      category_slug: blogPost.categorySlug || null,
      category_id: blogPost.categoryId || null,
      badge: blogPost.badge || null,
      featured: blogPost.featured || false,
      scheduled_at: blogPost.scheduledAt || null,
      view_count: blogPost.viewCount || 0,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    const { data, error } = await sb.from('blog_posts').insert(insertPayload).select('*').single();

    if (error) {
      logger.error('[BlogStorage] Error creating blog post', { error });
      throw error;
    }

    return this.parseBlogPostRow(data) as BlogPost;
  }

  async updateBlogPost(
    id: string,
    blogPost: Partial<InsertBlogPost>,
  ): Promise<BlogPost | undefined> {
    const sb = getSupabase();
    const updatePayload: Record<string, unknown> = {};

    if (blogPost.title !== undefined) updatePayload.title = this.sanitizeText(blogPost.title);
    if (blogPost.slug !== undefined) updatePayload.slug = blogPost.slug;
    if (blogPost.excerpt !== undefined) updatePayload.excerpt = this.sanitizeText(blogPost.excerpt);
    if (blogPost.content !== undefined)
      updatePayload.content = this.sanitizeHtmlContent(blogPost.content);
    if (blogPost.featuredImage !== undefined) updatePayload.featured_image = blogPost.featuredImage;
    if (blogPost.author !== undefined) updatePayload.author = this.sanitizeText(blogPost.author);
    if (blogPost.tags !== undefined)
      updatePayload.tags =
        typeof blogPost.tags === 'string' ? blogPost.tags : JSON.stringify(blogPost.tags);
    if (blogPost.seoTitle !== undefined)
      updatePayload.seo_title = this.sanitizeText(blogPost.seoTitle);
    if (blogPost.seoDescription !== undefined)
      updatePayload.seo_description = this.sanitizeText(blogPost.seoDescription);
    if (blogPost.seoKeywords !== undefined)
      updatePayload.seo_keywords = this.sanitizeText(blogPost.seoKeywords);
    if (blogPost.metaTitle !== undefined)
      updatePayload.meta_title = this.sanitizeText(blogPost.metaTitle);
    if (blogPost.metaDescription !== undefined)
      updatePayload.meta_description = this.sanitizeText(blogPost.metaDescription);
    if (blogPost.published !== undefined) updatePayload.published = blogPost.published;
    if (blogPost.keywords !== undefined)
      updatePayload.keywords = this.sanitizeText(blogPost.keywords);
    if (blogPost.category !== undefined)
      updatePayload.category = this.sanitizeText(blogPost.category);
    if (blogPost.categorySlug !== undefined) updatePayload.category_slug = blogPost.categorySlug;
    if (blogPost.categoryId !== undefined) updatePayload.category_id = blogPost.categoryId;
    if (blogPost.badge !== undefined) updatePayload.badge = blogPost.badge;
    if (blogPost.featured !== undefined) updatePayload.featured = blogPost.featured;
    if (blogPost.scheduledAt !== undefined) updatePayload.scheduled_at = blogPost.scheduledAt;
    if (blogPost.viewCount !== undefined) updatePayload.view_count = blogPost.viewCount;

    if (Object.keys(updatePayload).length === 0) return this.getBlogPostById(id);

    updatePayload.updated_at = new Date().toISOString();

    const { data, error } = await sb
      .from('blog_posts')
      .update(updatePayload)
      .eq('id', id)
      .select('*')
      .single();
    if (error) throw error;

    return this.parseBlogPostRow(data) as BlogPost;
  }

  async deleteBlogPost(id: string): Promise<boolean> {
    const sb = getSupabase();
    const { error } = await sb
      .from('blog_posts')
      .update({ deleted_at: new Date().toISOString() })
      .eq('id', id);
    if (error) throw error;
    return true;
  }

  parseBlogPostRow(row: Record<string, unknown>): Partial<BlogPost> {
    let tags: string[] | string | null = row['tags'] as string | null;
    try {
      if (typeof row['tags'] === 'string') tags = JSON.parse(row['tags'] as string);
    } catch {
      // ignore parse errors and keep raw tags value
    }

    return {
      id: row['id'] as string,
      title: row['title'] as string,
      slug: row['slug'] as string,
      excerpt: row['excerpt'] as string | null,
      content: row['content'] as string,
      featuredImage: row['featured_image'] as string | null,
      author: row['author'] as string,
      tags: tags as string | null,
      seoTitle: row['seo_title'] as string | null,
      seoDescription: row['seo_description'] as string | null,
      seoKeywords: row['seo_keywords'] as string | null,
      metaTitle: row['meta_title'] as string | null,
      metaDescription: row['meta_description'] as string | null,
      published: !!row['published'],
      createdAt: row['created_at'] ? new Date(row['created_at'] as string) : null,
      updatedAt: row['updated_at'] ? new Date(row['updated_at'] as string) : null,
      keywords: row['keywords'] as string | null,
      category: row['category'] as string | null,
      categorySlug: row['category_slug'] as string | null,
      categoryId: row['category_id'] as string | null,
      badge: row['badge'] as string | null,
      featured: !!row['featured'],
      scheduledAt: row['scheduled_at'] ? new Date(row['scheduled_at'] as string) : null,
      viewCount: row['view_count'] ? Number(row['view_count']) : 0,
    };
  }
}
