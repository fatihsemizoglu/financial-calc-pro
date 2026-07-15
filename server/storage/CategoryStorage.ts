import crypto from 'crypto';
import { getSupabase } from '../database';
import type { Category, InsertCategory } from '@shared/schema';
import type { ICategoryStorage } from './types';
import { logger } from '../lib/logger.js';

export class CategoryStorage implements ICategoryStorage {
  async getAllCategories(): Promise<Category[]> {
    const sb = getSupabase();
    const { data, error } = await sb
      .from('categories')
      .select('*')
      .order('sort_order', { ascending: true });
    if (error) {
      logger.error('[CategoryStorage] Supabase error fetching categories', {
        error: error.message,
        code: error.code,
      });
      return [];
    }
    if (!data) {
      logger.warn('[CategoryStorage] No categories found in Supabase');
      return [];
    }
    return data.map((row: Record<string, unknown>) => this.parseCategoryRow(row)) as Category[];
  }

  async getCategoryById(id: string): Promise<Category | undefined> {
    const sb = getSupabase();
    const { data, error } = await sb.from('categories').select('*').eq('id', id).single();
    if (error || !data) return undefined;
    return this.parseCategoryRow(data) as Category;
  }

  async getCategoryBySlug(slug: string): Promise<Category | undefined> {
    const sb = getSupabase();
    const { data, error } = await sb.from('categories').select('*').eq('slug', slug).single();
    if (error || !data) return undefined;
    return this.parseCategoryRow(data) as Category;
  }

  async createCategory(category: InsertCategory): Promise<Category> {
    const sb = getSupabase();
    const id = crypto.randomUUID();

    const { error } = await sb.from('categories').insert({
      id,
      name: category.name,
      slug: category.slug,
      description: category.description || null,
      icon: category.icon || null,
      sort_order: category.order || 0,
      meta_title: category.metaTitle || null,
      meta_description: category.metaDescription || null,
      keywords: category.keywords || null,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    });

    if (error) throw error;
    return { id, ...category, createdAt: new Date() } as Category;
  }

  async updateCategory(
    id: string,
    categoryUpdate: Partial<InsertCategory>,
  ): Promise<Category | undefined> {
    const sb = getSupabase();
    const updatePayload: Record<string, unknown> = {};

    if (categoryUpdate.name !== undefined) updatePayload.name = categoryUpdate.name;
    if (categoryUpdate.slug !== undefined) updatePayload.slug = categoryUpdate.slug;
    if (categoryUpdate.description !== undefined)
      updatePayload.description = categoryUpdate.description;
    if (categoryUpdate.icon !== undefined) updatePayload.icon = categoryUpdate.icon;
    if (categoryUpdate.order !== undefined) updatePayload.sort_order = categoryUpdate.order;
    if (categoryUpdate.metaTitle !== undefined) updatePayload.meta_title = categoryUpdate.metaTitle;
    if (categoryUpdate.metaDescription !== undefined)
      updatePayload.meta_description = categoryUpdate.metaDescription;
    if (categoryUpdate.keywords !== undefined) updatePayload.keywords = categoryUpdate.keywords;

    if (Object.keys(updatePayload).length === 0) return this.getCategoryById(id);

    updatePayload.updated_at = new Date().toISOString();

    const { error } = await sb.from('categories').update(updatePayload).eq('id', id);
    if (error) throw error;

    return this.getCategoryById(id);
  }

  async deleteCategory(id: string): Promise<boolean> {
    const sb = getSupabase();
    const { error } = await sb
      .from('categories')
      .update({ deleted_at: new Date().toISOString() })
      .eq('id', id);
    if (error) throw error;
    return true;
  }

  private parseCategoryRow(row: Record<string, unknown>): Partial<Category> {
    return {
      id: row['id'] as string,
      name: row['name'] as string,
      slug: row['slug'] as string,
      description: row['description'] as string | null,
      icon: row['icon'] as string | null,
      order: row['sort_order'] as number,
      createdAt: row['created_at'] ? new Date(row['created_at'] as string) : null,
      metaTitle: row['meta_title'] as string | null,
      metaDescription: row['meta_description'] as string | null,
      keywords: row['keywords'] as string | null,
    };
  }
}
