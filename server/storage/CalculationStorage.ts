import crypto from 'crypto';
import { getSupabase, runRpcWithFallback } from '../database';
import type { Calculation, InsertCalculation } from '@shared/schema';
import type { ICalculationStorage } from './types';
import { logger } from '../lib/logger.js';

export class CalculationStorage implements ICalculationStorage {
  async getAllCalculations(): Promise<Calculation[]> {
    const sb = getSupabase();
    const { data, error } = await sb
      .from('calculations')
      .select('*, categories(name)')
      .is('deleted_at', null)
      .order('created_at', { ascending: false });

    if (error) {
      logger.error('[CalculationStorage] Supabase error fetching calculations', {
        error: error.message,
        code: error.code,
      });
      return [];
    }
    if (!data) return [];
    return data.map((row: Record<string, unknown>) =>
      this.parseCalculationRow(row),
    ) as Calculation[];
  }

  async incrementViewCount(slug: string): Promise<number> {
    return runRpcWithFallback<number>(
      'increment_view_count',
      { calc_slug: slug },
      async () => {
        const sb = getSupabase();
        const { data, error } = await sb
          .from('calculations')
          .select('view_count')
          .eq('slug', slug)
          .single();

        if (error || !data) return 0;

        const currentCount = (data['view_count'] as number) || 0;
        const newCount = currentCount + 1;

        await sb.from('calculations').update({ view_count: newCount }).eq('slug', slug);
        return newCount;
      },
      'CalculationStorage',
      2,
    );
  }

  async getCalculationsPaginated(
    offset: number,
    limit: number,
    filters?: {
      editorPicks?: boolean;
      popular?: boolean;
      category?: string;
      search?: string;
    },
  ): Promise<{ data: Calculation[]; total: number; page: number; limit: number }> {
    const sb = getSupabase();

    let query = sb
      .from('calculations')
      .select('*, categories(name)', { count: 'exact' })
      .is('deleted_at', null)
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1);

    if (filters?.editorPicks) {
      query = query.eq('badge', 'editor_pick');
    } else if (filters?.popular) {
      query = query.eq('badge', 'popular');
    }

    // Filter by category (slug or name match via join)
    if (filters?.category && filters.category !== 'all') {
      // SECURITY: strip PostgREST .or() special characters to prevent filter injection
      const safeCategory = filters.category.replace(/[,.()\\*]/g, ' ').trim();
      if (safeCategory) {
        query = query.or(`category.eq.${safeCategory},category_id.eq.${safeCategory}`);
      }
    }

    // Filter by search term (title or description)
    if (filters?.search) {
      // SECURITY: strip PostgREST .or() special characters to prevent filter injection
      const safeSearch = filters.search
        .replace(/[,.()\\*]/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();
      if (safeSearch) {
        query = query.or(`title.ilike.%${safeSearch}%,description.ilike.%${safeSearch}%`);
      }
    }

    const { data, error, count } = await query;

    if (error) {
      logger.error('[CalculationStorage] Supabase error fetching paginated calculations', {
        error: error.message,
        code: error.code,
      });
      return { data: [], total: 0, page: Math.floor(offset / limit) + 1, limit };
    }

    const page = Math.floor(offset / limit) + 1;
    return {
      data: data
        ? (data.map((row: Record<string, unknown>) =>
            this.parseCalculationRow(row),
          ) as Calculation[])
        : [],
      total: count || 0,
      page,
      limit,
    };
  }

  async getCalculationById(id: string): Promise<Calculation | undefined> {
    const sb = getSupabase();
    const { data, error } = await sb
      .from('calculations')
      .select('*, categories(name)')
      .eq('id', id)
      .single();

    if (error || !data) return undefined;
    return this.parseCalculationRow(data) as Calculation;
  }

  async getCalculationBySlug(slug: string): Promise<Calculation | undefined> {
    const sb = getSupabase();
    const { data, error } = await sb
      .from('calculations')
      .select('*, categories(name)')
      .eq('slug', slug)
      .single();

    if (error || !data) return undefined;
    return this.parseCalculationRow(data) as Calculation;
  }

  async getCalculationsByCategory(categoryId: string): Promise<Calculation[]> {
    const sb = getSupabase();
    const { data, error } = await sb
      .from('calculations')
      .select('*, categories(name)')
      .eq('category_id', categoryId)
      .is('deleted_at', null)
      .order('sort_order', { ascending: true })
      .order('created_at', { ascending: false });

    if (error || !data) return [];
    return data.map((row: Record<string, unknown>) =>
      this.parseCalculationRow(row),
    ) as Calculation[];
  }

  async getRecentCalculations(limit: number): Promise<Calculation[]> {
    const sb = getSupabase();
    const { data, error } = await sb
      .from('calculations')
      .select('*, categories(name)')
      .is('deleted_at', null)
      .order('created_at', { ascending: false })
      .limit(limit);

    if (error) {
      logger.error('[CalculationStorage] Error fetching recent calculations', {
        error: error.message,
      });
      return [];
    }
    if (!data) return [];
    return data.map((row: Record<string, unknown>) =>
      this.parseCalculationRow(row),
    ) as Calculation[];
  }

  async createCalculation(calculation: InsertCalculation): Promise<Calculation> {
    const sb = getSupabase();
    const id = crypto.randomUUID();

    const { error } = await sb.from('calculations').insert({
      id,
      category_id: calculation.categoryId,
      title: calculation.title,
      slug: calculation.slug,
      description: calculation.description || null,
      calculation_type: calculation.calculationType || 'standard',
      formula: calculation.formula,
      fields: calculation.fields ? JSON.stringify(calculation.fields) : null,
      explanation: calculation.explanation || null,
      example_data: calculation.exampleData ? JSON.stringify(calculation.exampleData) : null,
      show_journal_entry: calculation.showJournalEntry || false,
      journal_template: calculation.journalTemplate || null,
      featured: calculation.featured || false,
      sort_order: calculation.order || 0,
      custom_html: calculation.customHtml || null,
      meta_title: calculation.metaTitle || null,
      meta_description: calculation.metaDescription || null,
      keywords: calculation.keywords || null,
      faq: calculation.faq || null,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    });

    if (error) throw error;
    return { id, ...calculation, createdAt: new Date() } as Calculation;
  }

  async updateCalculation(
    id: string,
    calculation: Partial<InsertCalculation>,
  ): Promise<Calculation | undefined> {
    const sb = getSupabase();
    const updatePayload: Record<string, unknown> = {};

    if (calculation.categoryId !== undefined) updatePayload.category_id = calculation.categoryId;
    if (calculation.title !== undefined) updatePayload.title = calculation.title;
    if (calculation.slug !== undefined) updatePayload.slug = calculation.slug;
    if (calculation.description !== undefined) updatePayload.description = calculation.description;
    if (calculation.calculationType !== undefined)
      updatePayload.calculation_type = calculation.calculationType;
    if (calculation.formula !== undefined) updatePayload.formula = calculation.formula;
    if (calculation.fields !== undefined) updatePayload.fields = JSON.stringify(calculation.fields);
    if (calculation.explanation !== undefined) updatePayload.explanation = calculation.explanation;
    if (calculation.exampleData !== undefined)
      updatePayload.example_data = JSON.stringify(calculation.exampleData);
    if (calculation.showJournalEntry !== undefined)
      updatePayload.show_journal_entry = calculation.showJournalEntry;
    if (calculation.journalTemplate !== undefined)
      updatePayload.journal_template = calculation.journalTemplate;
    if (calculation.featured !== undefined) updatePayload.featured = calculation.featured;
    if (calculation.order !== undefined) updatePayload.sort_order = calculation.order;
    if (calculation.customHtml !== undefined) updatePayload.custom_html = calculation.customHtml;
    if (calculation.metaTitle !== undefined) updatePayload.meta_title = calculation.metaTitle;
    if (calculation.metaDescription !== undefined)
      updatePayload.meta_description = calculation.metaDescription;
    if (calculation.keywords !== undefined) updatePayload.keywords = calculation.keywords;
    if (calculation.faq !== undefined) updatePayload.faq = calculation.faq;

    if (Object.keys(updatePayload).length === 0) return this.getCalculationById(id);

    updatePayload.updated_at = new Date().toISOString();

    const { error } = await sb.from('calculations').update(updatePayload).eq('id', id);
    if (error) throw error;

    return this.getCalculationById(id);
  }

  async deleteCalculation(id: string): Promise<boolean> {
    const sb = getSupabase();
    const { error } = await sb
      .from('calculations')
      .update({ deleted_at: new Date().toISOString() })
      .eq('id', id);
    if (error) throw error;
    return true;
  }

  parseCalculationRow(row: Record<string, unknown>): Partial<Calculation> {
    let fields: unknown = row['fields'];
    try {
      if (typeof row['fields'] === 'string') fields = JSON.parse(row['fields'] as string);
    } catch {
      // ignore parse errors and keep raw fields value
    }

    let exampleData: unknown = row['example_data'];
    try {
      if (typeof row['example_data'] === 'string')
        exampleData = JSON.parse(row['example_data'] as string);
    } catch {
      // ignore parse errors and keep raw example_data value
    }

    const categories = row['categories'] as Record<string, unknown> | undefined;

    return {
      id: row['id'] as string,
      categoryId: row['category_id'] as string,
      title: row['title'] as string,
      slug: row['slug'] as string,
      description: row['description'] as string | null,
      calculationType: row['calculation_type'] as string,
      formula: row['formula'] as string,
      fields: fields as Partial<Calculation>['fields'],
      explanation: row['explanation'] as string | null,
      exampleData: exampleData as string | null,
      showJournalEntry: !!row['show_journal_entry'],
      journalTemplate: row['journal_template'] as string | null,
      featured: !!row['featured'],
      order: row['sort_order'] as number,
      createdAt: row['created_at'] ? new Date(row['created_at'] as string) : null,
      updatedAt: row['updated_at'] ? new Date(row['updated_at'] as string) : null,
      customHtml: row['custom_html'] as string | null,
      metaTitle: row['meta_title'] as string | null,
      metaDescription: row['meta_description'] as string | null,
      keywords: row['keywords'] as string | null,
      viewCount: (row['view_count'] as number) || 0,
      faq: (row['faq'] as Calculation['faq']) ?? null,
      category: (categories?.['name'] as string) || undefined,
    };
  }
}
