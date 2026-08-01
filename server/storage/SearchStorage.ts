import { getSupabase } from '../database';
import type { Calculation, BlogPost } from '@shared/schema';
import type { ISearchStorage } from './types';
import { CalculationStorage } from './CalculationStorage';
import { BlogStorage } from './BlogStorage';

export class SearchStorage implements ISearchStorage {
  private calculationStorage = new CalculationStorage();
  private blogStorage = new BlogStorage();

  async search(query: string): Promise<{ calculations: Calculation[]; blogs: BlogPost[] }> {
    return await this.likeSearch(query);
  }

  private async likeSearch(
    query: string,
  ): Promise<{ calculations: Calculation[]; blogs: BlogPost[] }> {
    const sb = getSupabase();

    // SECURITY: PostgREST .or() filter string'inde özel karakterler (, . ( ))
    // filtre sözdizimini bozabilir / ek filtre enjekte edebilir.
    // Bu karakterleri kaldırarak injection önlenir.
    const sanitizedQuery = query.replace(/[,.()\\*]/g, ' ').trim();
    if (!sanitizedQuery) {
      return { calculations: [], blogs: [] };
    }
    const searchPattern = `%${sanitizedQuery}%`;

    // Search calculations using ilike for case-insensitive matching
    const { data: calcRows } = await sb
      .from('calculations')
      .select('*, categories(name)')
      .or(
        `title.ilike.${searchPattern},description.ilike.${searchPattern},keywords.ilike.${searchPattern}`,
      )
      .order('created_at', { ascending: false })
      .limit(20);

    // Search blog posts
    const { data: blogRows } = await sb
      .from('blog_posts')
      .select('*')
      .or(
        `title.ilike.${searchPattern},excerpt.ilike.${searchPattern},content.ilike.${searchPattern}`,
      )
      .eq('published', true)
      .order('created_at', { ascending: false })
      .limit(20);

    return {
      calculations: (calcRows || []).map((row: any) =>
        this.calculationStorage.parseCalculationRow(row),
      ) as Calculation[],
      blogs: (blogRows || []).map((row: any) =>
        this.blogStorage.parseBlogPostRow(row),
      ) as BlogPost[],
    };
  }
}
